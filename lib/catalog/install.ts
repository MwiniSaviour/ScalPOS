import {
  catalogUrl,
  type CatalogId,
  type CatalogProduct,
} from "./types.ts"
import { validateCatalog } from "./validate.ts"

export type InstallResult = {
  created: number
  skipped: number
  failed: string[]
  total: number
}

export type Progress = {
  loaded: number
  total: number
  percent: number
}

export type CatalogState = {
  settings: { catalogVersions?: Record<string, string> }
  products: Array<{ sku?: string }>
  categories: Array<{ id: string; name: string }>
}

export type CatalogStore = {
  getState: () => CatalogState
  setState: (patch: { toasts?: unknown[] }) => void
  upsertCategory: (c: { name: string; color?: string }) => { id: string }
  upsertProduct: (p: Record<string, unknown>) => unknown
  updateSettings: (patch: Record<string, unknown>) => void
  toast: (msg: string, kind?: "ok" | "warn" | "error") => void
}

export type InstallOptions = {
  store?: CatalogStore
  fetch?: typeof fetch
  processImage?: (file: File) => Promise<Blob>
  saveImage?: (blob: Blob) => Promise<string>
  onProgress?: (progress: Progress) => void
}

export type PosStoreLike = {
  getState: () => CatalogState & {
    upsertCategory: CatalogStore["upsertCategory"]
    upsertProduct: CatalogStore["upsertProduct"]
    updateSettings: CatalogStore["updateSettings"]
    toast: CatalogStore["toast"]
  }
  setState: CatalogStore["setState"]
}

export function posCatalogStore(pos: PosStoreLike): CatalogStore {
  return {
    getState: () => pos.getState(),
    setState: (patch) => pos.setState(patch),
    upsertCategory: (category) => pos.getState().upsertCategory(category),
    upsertProduct: (product) => pos.getState().upsertProduct(product),
    updateSettings: (patch) => pos.getState().updateSettings(patch),
    toast: (message, kind) => pos.getState().toast(message, kind),
  }
}

async function defaultStore(): Promise<CatalogStore> {
  const { usePos } = await import("../store.ts")
  return posCatalogStore(usePos as unknown as PosStoreLike)
}

async function defaultProcessImage(file: File): Promise<Blob> {
  const { processImageFile } = await import("../image-store.ts")
  return processImageFile(file)
}

async function defaultSaveImage(blob: Blob): Promise<string> {
  const { saveImageBlob } = await import("../image-store.ts")
  return saveImageBlob(blob)
}

export function buildProductInput(
  p: CatalogProduct,
  categoryId: string,
  imageRef: string,
) {
  return {
    name: p.name,
    sku: p.sku,
    barcode: p.barcode ?? "",
    price: p.price,
    cost: 0,
    stock: 0,
    lowStockAt: 5,
    unit: p.unit || "pcs",
    imageUrl: imageRef,
    description: p.description ?? "",
    categoryId,
    active: true,
    ...(p.prescriptionOnly ? { prescriptionOnly: true } : {}),
    ...(p.kind ? { kind: p.kind, durationMin: p.durationMin ?? 0 } : {}),
  }
}

export function installCatalog(
  id: CatalogId,
  options: InstallOptions = {},
): Promise<InstallResult> {
  return installCatalogs([id], options)
}

export async function installCatalogs(
  ids: CatalogId[],
  options: InstallOptions = {},
): Promise<InstallResult> {
  const store = options.store ?? (await defaultStore())
  const doFetch = options.fetch ?? fetch
  const doProcess = options.processImage ?? defaultProcessImage
  const doSave = options.saveImage ?? defaultSaveImage

  const pending = ids.filter(
    (id) => !store.getState().settings.catalogVersions?.[id],
  )
  if (pending.length === 0) {
    options.onProgress?.({ loaded: 0, total: 0, percent: 100 })
    return { created: 0, skipped: 0, failed: [], total: 0 }
  }

  const lists = await Promise.all(
    pending.map(async (id) => {
      const res = await doFetch(catalogUrl(id, "products.json"))
      if (!res.ok)
        throw new Error(`catalogue ${id} unavailable (${res.status})`)
      const rows = (await res.json()) as CatalogProduct[]
      const check = validateCatalog(rows)
      if (!check.ok) throw new Error(check.errors.join("; "))
      return { id, rows }
    }),
  )

  const total = lists.reduce((n, l) => n + l.rows.length, 0)
  let loaded = 0
  const report = () =>
    options.onProgress?.({
      loaded,
      total,
      percent: total === 0 ? 100 : Math.round((loaded / total) * 100),
    })
  report()

  const state = store.getState()
  const seenSkus = new Set(state.products.map((p) => p.sku).filter(Boolean))
  const categories = new Map<string, string>()
  for (const c of state.categories) {
    categories.set(c.name.trim().toLowerCase(), c.id)
  }

  let created = 0
  let skipped = 0
  const failed: string[] = []

  for (const { id, rows } of lists) {
    let catalogCreated = 0
    for (const p of rows) {
      if (seenSkus.has(p.sku)) {
        skipped++
        loaded++
        report()
        continue
      }
      try {
        const key = p.category.trim().toLowerCase()
        let categoryId = categories.get(key)
        if (!categoryId) {
          categoryId = store.upsertCategory({
            name: p.category,
            color: "#5850ec",
          }).id
          categories.set(key, categoryId)
        }

        const imgRes = await doFetch(catalogUrl(id, p.imageFile!))
        if (!imgRes.ok)
          throw new Error(`image ${p.imageFile} failed (${imgRes.status})`)
        const blob = await imgRes.blob()
        const file = new File([blob], p.sku, {
          type: blob.type || "image/webp",
        })
        const processed = await doProcess(file)
        const imageRef = await doSave(processed)

        store.upsertProduct(buildProductInput(p, categoryId, imageRef))
        seenSkus.add(p.sku)
        created++
        catalogCreated++
      } catch (error) {
        failed.push(
          `${p.sku}: ${error instanceof Error ? error.message : String(error)}`,
        )
      }
      loaded++
      report()
    }
    if (catalogCreated > 0) {
      const current = store.getState()
      store.updateSettings({
        catalogVersions: {
          ...current.settings.catalogVersions,
          [id]: "v1",
        },
      })
    }
  }

  store.setState({ toasts: [] })
  if (created > 0) {
    store.toast(`Installed ${created} products`, "ok")
  } else {
    store.toast("No new products were installed", "warn")
  }

  return { created, skipped, failed, total }
}
