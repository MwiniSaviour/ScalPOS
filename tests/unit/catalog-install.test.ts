import test from "node:test"
import assert from "node:assert/strict"
import {
  buildProductInput,
  installCatalog,
  installCatalogs,
  type CatalogStore,
  type PosStoreLike,
  type Progress,
  posCatalogStore,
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

test("installCatalogs reports progress up to 100 percent", async () => {
  const { store } = makeStore()
  const progress: Progress[] = []
  const result = await installCatalogs(["retail-provision"], {
    ...deps(store),
    onProgress: (p) => progress.push(p),
  })
  assert.equal(result.total, 1)
  assert.equal(progress.length > 0, true)
  assert.equal(progress.at(-1)?.percent, 100)
  assert.equal(progress.at(-1)?.loaded, 1)
})

test("installCatalogs dedupes skus across selected catalogues", async () => {
  const { store, rows } = makeStore()
  const result = await installCatalogs(
    ["retail-provision", "retail-drinks"],
    deps(store),
  )
  assert.equal(result.total, 2)
  assert.equal(result.created, 1)
  assert.equal(result.skipped, 1)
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

test("catalog adapter reads actions from the live Zustand state", () => {
  const calls: string[] = []
  const state = {
    settings: {},
    products: [],
    categories: [],
    upsertCategory: () => {
      calls.push("category")
      return { id: "cat" }
    },
    upsertProduct: () => {
      calls.push("product")
      return undefined
    },
    updateSettings: () => {
      calls.push("settings")
    },
    toast: () => {
      calls.push("toast")
    },
  }
  const pos = {
    getState: () => state,
    setState: () => {
      calls.push("setState")
    },
  } as unknown as PosStoreLike
  const store = posCatalogStore(pos)

  store.toast("Installed 1 product", "ok")
  store.upsertCategory({ name: "Rice" })
  store.upsertProduct({ name: "Rice", price: 10 })
  store.updateSettings({ catalogVersions: { retail: "v1" } })
  store.setState({ toasts: [] })

  assert.deepEqual(calls, ["toast", "category", "product", "settings", "setState"])
})

test("catalog adapter toast survives a state replacement", () => {
  let toasted = ""
  const first = {
    settings: {},
    products: [],
    categories: [],
    upsertCategory: () => ({ id: "a" }),
    upsertProduct: () => undefined,
    updateSettings: () => undefined,
    toast: () => {
      toasted = "first"
    },
  }
  const second = {
    ...first,
    toast: () => {
      toasted = "second"
    },
  }
  let state = first
  const store = posCatalogStore({
    getState: () => state,
    setState: () => undefined,
  })
  store.toast("before")
  state = second
  store.toast("after")
  assert.equal(toasted, "second")
})
