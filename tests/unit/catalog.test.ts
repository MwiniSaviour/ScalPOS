import test from "node:test"
import assert from "node:assert/strict"
import { validateCatalog, type CatalogProduct } from "../../lib/catalog/validate.ts"
import { catalogUrl, CATALOG_IDS, type CatalogId } from "../../lib/catalog/types.ts"

const base = (over: Partial<CatalogProduct> = {}): CatalogProduct => ({
  name: "Coca-Cola 300ml PET",
  category: "Drinks",
  unit: "pcs",
  price: 5,
  cost: null,
  sku: "GH-PROV-0001",
  barcode: null,
  imageFile: "images/GH-PROV-0001.webp",
  ...over,
})

test("catalog validates a verified product with a blank barcode", () => {
  assert.deepEqual(validateCatalog([base()]), { ok: true, errors: [] })
})

test("catalog rejects a product without an image", () => {
  const result = validateCatalog([base({ imageFile: null })])
  assert.equal(result.ok, false)
  assert.match(result.errors[0], /image/)
})

test("catalog rejects duplicate skus", () => {
  const result = validateCatalog([base(), base()])
  assert.equal(result.ok, false)
  assert.match(result.errors.join(" "), /duplicate/)
})

test("catalog rejects a malformed barcode", () => {
  const result = validateCatalog([base({ barcode: "FAKE-BARCODE" })])
  assert.equal(result.ok, false)
  assert.match(result.errors.join(" "), /barcode/)
})

test("every catalog id builds a stable url", () => {
  for (const id of CATALOG_IDS as readonly CatalogId[]) {
    assert.equal(
      catalogUrl(id, "products.json"),
      `/catalog/v1/${id}/products.json`,
    )
  }
})

test("all shipped catalogs validate and every product has an image", async () => {
  const fs = await import("node:fs/promises")
  const path = await import("node:path")
  const root = path.join(process.cwd(), "public", "catalog", "v1")
  for (const id of CATALOG_IDS) {
    const raw = await fs.readFile(path.join(root, id, "products.json"), "utf8")
    const rows = JSON.parse(raw) as CatalogProduct[]
    const result = validateCatalog(rows)
    assert.equal(result.ok, true, `${id}: ${result.errors.join("; ")}`)
    for (const p of rows) {
      const image = path.join(root, id, p.imageFile!)
      assert.equal(
        (await fs.stat(image)).size > 0,
        true,
        `${id}/${p.imageFile} missing or empty`,
      )
    }
  }
})
