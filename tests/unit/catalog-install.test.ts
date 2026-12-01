import test from "node:test"
import assert from "node:assert/strict"
import {
  buildProductInput,
  installCatalog,
  type CatalogStore,
} from "../../lib/catalog/install.ts"

const product = {
  name: "Coca-Cola 300ml PET",
  category: "Drinks",
  unit: "pcs",
  price: 5,
  cost: null,
  sku: "GH-PROV-0001",
  barcode: null,
  imageFile: "images/a.webp",
}

type Row = Record<string, unknown> & { id?: string; sku?: string }

function makeStore(existing: Row[] = []): {
  store: CatalogStore
  rows: () => Record<string, Row[]>
} {
  const data: Record<string, Row[]> = {
    products: [...existing],
    categories: [],
    orders: [],
    customers: [],
    stockMoves: [],
    financeEntries: [],
  }
  const settings = { catalogVersions: {} as Record<string, string> }
  let toasts: string[] = []
  let seq = 0
  const store: CatalogStore = {
    getState: () => ({ settings, products: data.products, categories: data.categories }),
    setState: (patch) => {
      if (patch.toasts) toasts = patch.toasts.map(String)
    },
    upsertCategory: (c) => {
      const row = { id: `c_${++seq}`, name: c.name }
      data.categories.push(row)
      return row
    },
    upsertProduct: (p) => {
      const row = { ...p, id: `p_${++seq}` } as Row
      data.products.push(row)
      return row
    },
    updateSettings: (patch) => {
      Object.assign(settings, patch)
    },
    toast: (msg) => {
      toasts.push(msg)
    },
  }
  return { store, rows: () => data }
}

function fakeFetch(): typeof fetch {
  return (async () => ({
    ok: true,
    status: 200,
    json: async () => [product],
    blob: async () => new Blob(["image"], { type: "image/webp" }),
  })) as unknown as typeof fetch
}

const deps = (store: CatalogStore) => ({
  store,
  fetch: fakeFetch(),
  processImage: async () => new Blob(["processed"], { type: "image/webp" }),
  saveImage: async () => "idb:abc",
})

test("buildProductInput creates only safe product fields", () => {
  const out = buildProductInput(product as never, "cat-1", "idb:abc")
  assert.equal(out.sku, "GH-PROV-0001")
  assert.equal(out.price, 5)
  assert.equal(out.stock, 0)
  assert.equal(out.cost, 0)
  assert.equal(out.barcode, "")
  assert.equal(out.categoryId, "cat-1")
  assert.equal(out.imageUrl, "idb:abc")
  assert.equal("orders" in out, false)
})

test("installCatalog creates products and categories only", async () => {
  const { store, rows } = makeStore()
  const result = await installCatalog("retail-provision", deps(store))
  assert.equal(result.created, 1)
  assert.equal(result.failed.length, 0)
  assert.equal(rows().products.length, 1)
  assert.equal(rows().products[0].sku, "GH-PROV-0001")
  assert.equal(rows().products[0].imageUrl, "idb:abc")
  assert.equal(rows().categories.length, 1)
  assert.equal(rows().orders.length, 0)
  assert.equal(rows().customers.length, 0)
  assert.equal(rows().stockMoves.length, 0)
  assert.equal(rows().financeEntries.length, 0)
})

test("installCatalog is idempotent by sku", async () => {
  const { store, rows } = makeStore()
  const first = await installCatalog("retail-provision", deps(store))
  const second = await installCatalog("retail-provision", deps(store))
  assert.equal(first.created, 1)
  assert.equal(second.created, 0)
  assert.equal(rows().products.length, 1)
})

test("installCatalog never overwrites an existing product", async () => {
  const { store, rows } = makeStore([
    {
      id: "p_existing",
      name: "My edited name",
      sku: "GH-PROV-0001",
      price: 99,
      imageUrl: "idb:mine",
    },
  ])
  const result = await installCatalog("retail-provision", deps(store))
  assert.equal(result.created, 0)
  assert.equal(result.skipped, 1)
  assert.equal(rows().products[0].name, "My edited name")
  assert.equal(rows().products[0].price, 99)
  assert.equal(rows().products[0].imageUrl, "idb:mine")
})

test("pharmacy installs actual shipped products and images, never review-queue records", async () => {
  const { readFile } = await import("node:fs/promises")
  const { join } = await import("node:path")
  const root = join(process.cwd(), "public", "catalog", "v1", "pharmacy")
  const shipped = JSON.parse(await readFile(join(root, "products.json"), "utf8")) as Row[]
  const { store, rows } = makeStore()
  const requested: string[] = []
  const options = deps(store)
  options.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input)
    requested.push(url)
    assert.ok(url.startsWith("/catalog/v1/pharmacy/"))
    const relative = url.slice("/catalog/v1/pharmacy/".length)
    assert.ok(relative === "products.json" || shipped.some((p) => p.imageFile === relative))
    const bytes = await readFile(join(root, relative))
    const contentType = relative.endsWith(".json") ? "application/json"
      : relative.endsWith(".png") ? "image/png"
      : relative.endsWith(".jpg") ? "image/jpeg" : "image/webp"
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": contentType } })
  }) as typeof fetch
  const result = await installCatalog("pharmacy", options)
  assert.equal(result.created, shipped.length)
  assert.deepEqual(result.failed, [])
  assert.equal(requested.length, shipped.length + 1)
  assert.deepEqual(rows().products.map((p) => p.sku), shipped.map((p) => p.sku))
  for (const row of rows().products) {
    assert.equal(row.stock, 0)
    assert.equal(row.cost, 0)
    assert.equal(row.imageUrl, "idb:abc")
  }
  assert.equal(rows().stockMoves.length, 0)
  assert.equal(store.getState().settings.catalogVersions?.pharmacy, "v1")
})

test("already-installed pharmacy shops are not silently migrated or overwritten", async () => {
  const existing = { id: "mine", sku: "GH-PHA-0006", price: 99, stock: 14, imageUrl: "idb:mine" }
  const { store, rows } = makeStore([existing])
  store.updateSettings({ catalogVersions: { pharmacy: "v1" } })
  const options = deps(store)
  options.fetch = (async () => {
    assert.fail("an installed pharmacy must short-circuit before fetching")
  }) as typeof fetch
  assert.deepEqual(await installCatalog("pharmacy", options), { created: 0, skipped: 0, failed: [] })
  assert.deepEqual(rows().products, [existing])
})
