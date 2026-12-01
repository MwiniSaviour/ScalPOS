import test from "node:test"
import assert from "node:assert/strict"
import { readFile, readdir, stat } from "node:fs/promises"
import { createHash } from "node:crypto"
import { join } from "node:path"

const catalogRoot = join(process.cwd(), "public/catalog/v1")
const root = join(catalogRoot, "retail-wholesale/packs")
const load = async (file: string) => JSON.parse(await readFile(file, "utf8"))
const manifest = await load(join(root, "manifest.json"))
const hash = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex")

test("wholesale collection ships exactly 30 distinct local pack images with evidence", async () => {
  assert.equal(manifest.items.length, 30)
  assert.equal((await readdir(join(root, "images"))).length, 30)
  const ids = new Set<string>()
  const hashes = new Set<string>()
  for (const item of manifest.items) {
    assert.equal(ids.has(item.id), false)
    ids.add(item.id)
    assert.ok(item.packCount > 1)
    assert.equal(item.barcode, null)
    assert.match(item.sourcePage, /^https:\/\//)
    assert.ok(item.notes.length > 20)
    assert.match(item.image.sourceSha256, /^[a-f0-9]{64}$/)
    assert.deepEqual(item.image.outputDimensions, [600, 600])
    assert.match(item.image.file, /^images\/[\w-]+\.webp$/)
    const bytes = await readFile(join(root, item.image.file))
    assert.equal(hash(bytes), item.image.sha256)
    assert.equal(bytes.subarray(0, 4).toString(), "RIFF")
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP")
    assert.equal(hashes.has(item.image.sha256), false, item.name)
    hashes.add(item.image.sha256)
  }
})

test("only the two exact existing selling units get replacement images", async () => {
  const matched = manifest.items.filter((r: { status: string }) => r.status === "matched-existing")
  assert.deepEqual(matched.map((r: { catalogSku: string }) => r.catalogSku).sort(), ["GH-WHO-0011", "GH-WHO-0102"])
  assert.equal(manifest.items.filter((r: { status: string }) => r.status === "supplier-review").length, 28)
  const products = await load(join(catalogRoot, "retail-wholesale/products.json"))
  const provenance = await load(join(catalogRoot, "drinks-review/provenance.json"))
  for (const item of matched) {
    const product = products.find((p: { sku: string }) => p.sku === item.catalogSku)
    const evidence = provenance.products.find((p: { sku: string }) => p.sku === item.catalogSku)
    assert.ok(product)
    assert.equal(hash(await readFile(join(catalogRoot, "retail-wholesale", product.imageFile))), item.image.sha256)
    assert.equal(evidence.image.sha256, item.image.sha256)
    assert.equal(evidence.image.depiction, "outer pack")
    assert.doesNotMatch(product.description, /outer pack is not pictured/)
  }
})

test("lookalike volumes and containers remain separate rather than silently installed", () => {
  const byId = (id: string) => manifest.items.find((r: { id: string }) => r.id === id)
  assert.equal(byId("GH-PACK-0001").packCount, 12) // Bel Malt bottles, not 330ml cans.
  assert.equal(byId("GH-PACK-0001").volumePerUnit, null)
  assert.equal(byId("GH-PACK-0014").volumePerUnit, "200ml") // Not existing Kalyppo 250ml.
  assert.equal(byId("GH-PACK-0024").packCount, 6) // Not a 40-bottle Goya case.
  assert.equal(byId("GH-PACK-0024").volumePerUnit, "7 fl oz")
  assert.equal(byId("GH-PACK-0028").volumePerUnit, "200ml") // Not a 1L Ceres carton.
  assert.match(byId("GH-PACK-0029").notes, /320ml/)
  assert.match(byId("GH-PACK-0030").name, /Zero Sugar/)
  for (const id of ["GH-PACK-0001", "GH-PACK-0012", "GH-PACK-0014", "GH-PACK-0024", "GH-PACK-0029", "GH-PACK-0030"]) {
    assert.equal(byId(id).status, "supplier-review")
    assert.equal(byId(id).catalogSku, undefined)
  }
})

test("offline gallery, supplier worksheet, contact sheet and bundle are present", async () => {
  for (const file of ["index.html", "pack-review.csv", "contact-sheet.jpg", "README.md", "wholesale-packs-30.zip"]) {
    assert.ok((await stat(join(root, file))).size > 0)
  }
  const html = await readFile(join(root, "index.html"), "utf8")
  assert.equal((html.match(/<article /g) ?? []).length, 30)
  assert.doesNotMatch(html, /<img[^>]*src="https?:/)
  const csv = await readFile(join(root, "pack-review.csv"), "utf8")
  assert.match(csv, /confirmed_ghana_pack,confirmed_price_ghs,barcode/)
  assert.equal(csv.trim().split(/\r?\n/).length, 31)
})
