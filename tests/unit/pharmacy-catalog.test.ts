import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { createHash } from "node:crypto"
import { join } from "node:path"
import { validateCatalog } from "../../lib/catalog/validate.ts"
import type { CatalogProduct } from "../../lib/catalog/types.ts"

const root = join(process.cwd(), "public/catalog/v1/pharmacy")
const load = async (file: string) => JSON.parse(await readFile(join(root, file), "utf8"))
const products = await load("products.json") as CatalogProduct[]
const bySku = new Map(products.map((p) => [p.sku, p]))
const product = (n: number) => {
  const p = bySku.get(`GH-PHA-${String(n).padStart(4, "0")}`)
  assert.ok(p, `missing pharmacy SKU ${n}`)
  return p
}

test("pharmacy expansion preserves legacy SKU identities and required additions", () => {
  for (let n = 1; n <= 35; n++) product(n)
  for (let n = 101; n <= 121; n++) product(n)
  assert.equal(validateCatalog(products).ok, true)
  assert.equal(product(101).category, "Cold & Cough")
  assert.match(product(101).name, /Coldrilif/)
  assert.match(product(102).name, /Lufart DS 80\/480mg/)
  assert.match(product(105).name, /Gebedol/)
  assert.match(product(106).name, /Gebedol Xtra/)
  assert.equal(product(113).brand, "Luex")
})

test("pharmacy selling-unit prices do not imply outer-box quantities", () => {
  for (const [n, price, size, unit] of [
    [4, 8.55, "2 tablets / sachet", "pack"],
    [6, 21.47, "1 tablet", "pcs"],
    [7, 1.60, "1 tablet", "pcs"],
    [11, 15.62, "1 sachet", "pack"],
    [13, 6.81, "1 lozenge", "pcs"],
    [113, 2.70, "1 capsule", "pcs"],
    [116, 4.01, "1 tablet", "pcs"],
  ] as const) {
    const p = product(n)
    assert.equal(p.price, price, p.sku)
    assert.equal(p.size, size, p.sku)
    assert.equal(p.unit, unit, p.sku)
    assert.match(p.description!, /outer/, p.sku)
  }
  assert.equal(product(22).price, 13)
  assert.match(product(22).size!, /confirm tablet count/)
  assert.match(product(107).size!, /21 capsules/)
  assert.match(product(117).name, /SR 20mg/)
})

test("new systemic antibiotics, antimalarials and chronic-disease medicines retain Rx flags", () => {
  for (const n of [102, 103, 104, 107, 108, 109, 110, 115, 116, 117, 119, 121]) {
    assert.equal(product(n).prescriptionOnly, true, product(n).sku)
  }
  // No GTINs or cost estimates were invented during this curation.
  for (const p of products) {
    assert.equal(p.barcode, null, p.sku)
    assert.equal(p.cost, null, p.sku)
  }
})

type Evidence = {
  sku: string
  imageFile: string
  sha256: string
  imageSourcePage: string
  priceSource: string
  priceStatus: string
  priceObservedAt: string | null
  packagingRevisionDate: string | null
  rightsStatus: string
}

test("every pharmacy image has traceable, hash-matched evidence without latest-pack claims", async () => {
  const evidence = (await load("provenance.json")).products as Evidence[]
  assert.equal(evidence.length, products.length)
  assert.equal(new Set(evidence.map((p) => p.sku)).size, evidence.length)
  for (const e of evidence) {
    const p = bySku.get(e.sku)
    assert.ok(p, e.sku)
    assert.equal(e.imageFile, p.imageFile)
    const bytes = await readFile(join(root, e.imageFile))
    assert.equal(createHash("sha256").update(bytes).digest("hex"), e.sha256, e.sku)
    assert.match(e.imageSourcePage, /^https:\/\//)
    assert.equal(e.priceSource, p.source)
    assert.equal(e.packagingRevisionDate, null)
    assert.equal(e.rightsStatus, "permission-not-verified")
    if (e.priceStatus === "observed-retailer") assert.ok(e.priceObservedAt)
    else {
      assert.equal(e.priceStatus, "legacy-not-rechecked")
      assert.equal(e.priceObservedAt, null)
    }
  }
})

type Staged = {
  sku: string
  price: null
  barcode: null
  imageFile: string | null
  imageSha256?: string
  blockers: string[]
  reviewStatus: string
}

test("unresolved products, including mandatory Shinepharm, are staged and cannot install", async () => {
  const queue = await load("review-queue.json") as Staged[]
  assert.equal(new Set(queue.map((p) => p.sku)).size, queue.length)
  for (const p of queue) {
    assert.equal(bySku.has(p.sku), false, p.sku)
    assert.equal(p.price, null, p.sku)
    assert.equal(p.barcode, null, p.sku)
    assert.ok(p.blockers.length > 0, p.sku)
    assert.equal(validateCatalog([p] as unknown as CatalogProduct[]).ok, false, p.sku)
    if (p.imageFile) {
      assert.match(p.imageFile, /^review-images\//)
      const bytes = await readFile(join(root, p.imageFile))
      assert.equal(createHash("sha256").update(bytes).digest("hex"), p.imageSha256, p.sku)
    }
  }
  assert.ok(queue.find((p) => p.sku === "GH-PHA-0201")?.imageFile)
  assert.equal(queue.find((p) => p.sku === "GH-PHA-0238")?.reviewStatus, "regulatory-hold")
})

test("coverage maps every tracked request to a real product or explicit review record", async () => {
  const queue = await load("review-queue.json") as Staged[]
  const known = new Set([...bySku.keys(), ...queue.map((p) => p.sku)])
  const { requests } = await load("coverage.json") as {
    requests: { requestNumber: number; skus: string[]; status: string; duplicateOf: number | null }[]
  }
  assert.deepEqual(requests.map((r) => r.requestNumber), Array.from({ length: 97 }, (_, n) => n + 1))
  for (const r of requests) {
    assert.ok(r.skus.length > 0)
    for (const sku of r.skus) assert.ok(known.has(sku), `unknown coverage SKU ${sku}`)
    if (r.status === "added" || r.status === "existing" || r.status === "alternative") {
      assert.ok(r.skus.some((sku) => bySku.has(sku)), `request ${r.requestNumber}`)
    }
    if (r.duplicateOf !== null) {
      const original = requests.find((other) => other.requestNumber === r.duplicateOf)
      assert.ok(original)
      assert.ok(r.skus.some((sku) => original.skus.includes(sku)))
    }
  }
})

test("second-pass promotions preserve review SKUs and exact priced selling units", async () => {
  const queue = await load("review-queue.json") as Staged[]
  for (const [n, price, size] of [
    [206, 97.59, "12 tablets"],
    [212, 35, "56 tablets"],
    [215, 12.40, "24 tablets (2 x 12)"],
    [244, 739, "90 softgels"],
    [245, 154, "50 tablets"],
    [246, 100, "100 tablets"],
    [247, 360, "120 tablets (8 x 15)"],
    [252, 222, "30 tablets"],
    [253, 20, "28 tablets"],
    [254, 43, "28 tablets"],
    [255, 160, "20 tablets"],
    [261, 34.95, "20g"],
  ] as const) {
    const p = product(n)
    assert.equal(p.price, price, p.sku)
    assert.equal(p.size, size, p.sku)
    assert.equal(p.unit, "pack", p.sku)
    assert.ok(!queue.some((entry) => entry.sku === p.sku), p.sku)
  }
  assert.match(product(215).description!, /Paracetamol 500mg \+ caffeine 30mg/)
  assert.match(product(212).description!, /not a dispersible/)
  assert.match(product(252).description!, /immediate-release/)
  assert.match(product(244).description!, /PER TWO-SOFTGEL SERVING, not per softgel/)
  const evidence = (await load("provenance.json")).products as { sku: string; availabilityAtObservation?: string }[]
  assert.equal(evidence.find((e) => e.sku === product(244).sku)?.availabilityAtObservation, "sold-out")
  for (const n of [206, 212, 246, 247, 252, 253, 254, 255]) {
    assert.equal(product(n).prescriptionOnly, true, product(n).sku)
  }
})

test("queue preserves price observations without treating mismatched images or quotes as stock", async () => {
  const queue = await load("review-queue.json") as (Staged & {
    priceObservations: { price: number; currency: string; quotedUnit: string; source: string; observedAt: string; note: string }[]
    rejectedImages?: { reason: string }[]
  })[]
  for (const p of queue) {
    for (const o of p.priceObservations) {
      assert.ok(Number.isFinite(o.price) && o.price > 0, p.sku)
      assert.equal(o.currency, "GHS")
      assert.ok(o.quotedUnit.length > 0)
      assert.match(o.source, /^https:\/\//)
      assert.equal(o.observedAt, "2026-12-01")
    }
  }
  const zinc = queue.find((p) => p.sku === "GH-PHA-0241")!
  assert.ok(zinc.rejectedImages?.some((i) => /Cimetidine/.test(i.reason)))
  assert.equal(zinc.price, null)
  const iron = queue.find((p) => p.sku === "GH-PHA-0242")!
  assert.ok(iron.blockers.some((b) => /28 tablets/.test(b)))
  assert.ok(iron.priceObservations.some((o) => o.price === 13.70 && /30 tablets/.test(o.quotedUnit)))
  const pedialyte = queue.find((p) => p.sku === "GH-PHA-0273")!
  assert.ok(pedialyte.priceObservations.some((o) => o.price === 460 && /reserve\/import/.test(o.note)))
})

test("supplier worksheet contains only unresolved SKUs and labels reference observations", async () => {
  const queue = await load("review-queue.json") as Staged[]
  const csv = await readFile(join(root, "supplier-review.csv"), "utf8")
  assert.match(csv.split(/\r?\n/)[0], /reference_observations_not_quotes/)
  for (const p of queue) {
    assert.ok(csv.includes(p.sku), p.sku)
    assert.ok(csv.includes(`NOT FOR IMPORT: ${p.reviewStatus}`))
  }
  // Blocker notes may mention an installed alternative; only the first column identifies a row.
  for (const p of products) assert.ok(!csv.includes(`\n${p.sku},`), p.sku)
})
