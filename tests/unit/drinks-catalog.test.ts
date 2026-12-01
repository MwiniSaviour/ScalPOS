import test from "node:test"
import assert from "node:assert/strict"
import { readFile, stat } from "node:fs/promises"
import { createHash } from "node:crypto"
import { join } from "node:path"
import { validateCatalog } from "../../lib/catalog/validate.ts"
import type { CatalogProduct } from "../../lib/catalog/types.ts"

const root = join(process.cwd(), "public/catalog/v1")
const reviewRoot = join(root, "drinks-review")
const load = async (path: string) => JSON.parse(await readFile(path, "utf8"))
const retail = await load(join(root, "retail-provision/products.json")) as CatalogProduct[]
const bulk = await load(join(root, "retail-wholesale/products.json")) as CatalogProduct[]
const provenance = await load(join(reviewRoot, "provenance.json"))
const queue = await load(join(reviewRoot, "review-queue.json"))
const hash = (bytes: string | Buffer) => createHash("sha256").update(bytes).digest("hex")
const all = new Map([...retail, ...bulk].map(p => [p.sku, p]))

test("drinks catalogues validate without altering unrelated retail goods", () => {
  assert.equal(validateCatalog(retail).ok, true)
  assert.equal(validateCatalog(bulk).ok, true)
  // Hashes computed from HEAD's original non-drink rows, not from curated output.
  for (const [rows, min, expected] of [
    [retail, 12, "6a7bc16fb9d7f64847e29e756d3da7ac7dc3eb51f43218c759fcde4bd96d2537"],
    [bulk, 19, "f5ca4ee63ca2262c33c6be1beaead3b0dfac80c9fc65a37b7bd3025ef85bcb01"],
  ] as const) {
    const unrelated = rows.filter(p => Number(p.sku.slice(-4)) >= min && Number(p.sku.slice(-4)) < 100)
    assert.equal(hash(JSON.stringify(unrelated)), expected)
  }
})

test("every reviewed drink has traceable exact-unit pricing and matching local image hash", async () => {
  assert.equal(provenance.products.length, 32)
  assert.equal(new Set(provenance.products.map((r: { sku: string }) => r.sku)).size, 32)
  for (const r of provenance.products) {
    const p = all.get(r.sku)
    assert.ok(p, r.sku)
    assert.equal(p.price, r.priceObservation.price, r.sku)
    assert.equal(p.size, r.priceObservation.quotedUnit, r.sku)
    assert.equal(p.source, r.priceObservation.source, r.sku)
    assert.equal(r.priceObservation.currency, "GHS")
    assert.equal(r.priceObservation.observedAt, "2026-12-01")
    assert.equal(p.barcode, null)
    assert.equal(p.cost, null)
    assert.equal(p.imageFile, r.image.file)
    assert.deepEqual(r.image.outputDimensions, [600, 600])
    const bytes = await readFile(join(root, r.catalogId, r.image.file))
    assert.equal(hash(bytes), r.image.sha256, r.sku)
    assert.equal(bytes.subarray(0, 4).toString(), "RIFF", r.sku)
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP", r.sku)
    assert.match(r.image.sourceImageUrl, /^https:\/\//)
    assert.match(r.image.rights, /not established/)
    if (r.packCount > 1) {
      assert.match(p.description!, /complete \d+-unit pack/)
      if (r.image.depiction === "representative single unit") {
        assert.match(p.description!, /representative unit/)
      }
    }
  }
})

test("bad legacy variants are held, never silently reassigned to another volume or brand", async () => {
  assert.equal(queue.items.length, 21)
  const ids = new Set<string>()
  for (const q of queue.items) {
    assert.equal(ids.has(q.id), false, q.id)
    ids.add(q.id)
    assert.equal(q.status, "hold")
    assert.equal(all.has(q.id), false, q.id)
    assert.ok(q.reason.length > 20)
    const bytes = await readFile(join(reviewRoot, q.candidateImage))
    assert.equal(hash(bytes), q.candidateImageSha256, q.id)
  }
  for (const sku of ["GH-WHO-0007", "GH-WHO-0008", "GH-WHO-0013", "GH-WHO-0014", "GH-PROV-0007"]) {
    assert.equal(ids.has(sku), true, sku)
  }
  assert.match(queue.items.find((q: { id: string }) => q.id === "DRINK-RED-BULL").reason, /473ml/)
  assert.match(queue.items.find((q: { id: string }) => q.id === "GH-PROV-0007").reason, /Foreign Extra/)
})

test("single and pack prices, juice containers and corrected Bullet size stay distinct", () => {
  const row = (sku: string) => {
    const p = all.get(sku)
    assert.ok(p, sku)
    return p
  }
  assert.equal(row("GH-PROV-0009").unit, "carton")
  assert.equal(row("GH-PROV-0010").price, 12.61)
  assert.equal(row("GH-PROV-0010").size, "250ml")
  assert.equal(row("GH-PROV-0101").price, 2.53)
  assert.equal(row("GH-WHO-0102").price, 32)
  assert.equal(row("GH-WHO-0102").size, "15 x 500ml")
  assert.equal(row("GH-PROV-0104").price, 10.56)
  assert.equal(row("GH-WHO-0012").price, 120)
  assert.equal(row("GH-WHO-0012").size, "12 x 330ml")
  assert.equal(row("GH-WHO-0104").size, "24 x 250ml")
  assert.equal(row("GH-WHO-0104").price, 250)
})

test("human review gallery and CSV worksheets ship alongside evidence", async () => {
  for (const file of ["index.html", "held.html", "products.csv", "supplier-review.csv"]) {
    assert.ok((await stat(join(reviewRoot, file))).size > 0)
  }
  const csv = await readFile(join(reviewRoot, "supplier-review.csv"), "utf8")
  assert.match(csv, /observed_prices_not_for_import/)
  assert.match(csv, /confirmed_selling_unit,confirmed_price_ghs,supplier_sku,barcode/)
})
