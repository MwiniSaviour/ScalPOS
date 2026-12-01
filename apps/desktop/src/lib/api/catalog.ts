import {
  createCategory,
  createProduct,
  fetchCategories,
  fetchProducts,
} from "./data"
import { uploadProductImage } from "./image"
import { getOrgId } from "../auth/org"
import { type CatalogId, type CatalogProduct } from "@pos/catalog/types"
import { validateCatalog } from "@pos/catalog/validate"
import { processImageFile, saveImageBlob } from "@pos/image-store"

const BASE = process.env.NEXT_PUBLIC_CATALOG_URL ?? "/catalog/v1"
const OFFLINE = process.env.NEXT_PUBLIC_OFFLINE_DESKTOP === "1"

export type DesktopInstallResult = {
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

export function installCatalogDesktop(
  id: CatalogId,
  onProgress?: (p: Progress) => void,
): Promise<DesktopInstallResult> {
  return installCatalogsDesktop([id], onProgress)
}

export async function installCatalogsDesktop(
  ids: CatalogId[],
  onProgress?: (p: Progress) => void,
): Promise<DesktopInstallResult> {
  const lists = await Promise.all(
    ids.map(async (id) => {
      const res = await fetch(`${BASE}/${id}/products.json`)
      if (!res.ok) throw new Error(`catalogue ${id} unavailable (${res.status})`)
      const rows = (await res.json()) as CatalogProduct[]
      const check = validateCatalog(rows)
      if (!check.ok) throw new Error(check.errors.join("; "))
      return { id, rows }
    }),
  )

  const products = await fetchProducts()
  const categories = await fetchCategories()
  const seenSkus = new Set(products.map((p) => p.sku).filter(Boolean))
  const byName = new Map<string, string>()
  for (const c of categories) byName.set(c.name.trim().toLowerCase(), c.id)

  const total = lists.reduce((n, l) => n + l.rows.length, 0)
  let loaded = 0
  const report = () =>
    onProgress?.({
      loaded,
      total,
      percent: total === 0 ? 100 : Math.round((loaded / total) * 100),
    })
  report()

  let created = 0
  let skipped = 0
  const failed: string[] = []

  for (const { id, rows } of lists) {
    for (const p of rows) {
      if (seenSkus.has(p.sku)) {
        skipped++
        loaded++
        report()
        continue
      }
      try {
        const key = p.category.trim().toLowerCase()
        let categoryId = byName.get(key)
        if (!categoryId) {
          const category = await createCategory({
            name: p.category,
            color: "#5850ec",
          })
          categoryId = category.id
          byName.set(key, categoryId)
        }

        const imageRes = await fetch(`${BASE}/${id}/${p.imageFile}`)
        if (!imageRes.ok)
          throw new Error(`image ${p.imageFile} failed (${imageRes.status})`)
        const blob = await imageRes.blob()
        const file = new File([blob], p.sku, { type: blob.type || "image/webp" })
        const imageRef = OFFLINE
          ? await saveImageBlob(await processImageFile(file))
          : await uploadProductImage(file, getOrgId())

        await createProduct({
          name: p.name,
          sku: p.sku,
          barcode: p.barcode ?? "",
          price: p.price,
          cost_price: 0,
          stock: 0,
          low_stock_at: 5,
          unit: p.unit || "pcs",
          category_id: categoryId,
          image: imageRef,
          description: p.description ?? "",
          active: true,
          ...(p.prescriptionOnly ? { prescription_only: true } : {}),
          ...(p.kind ? { kind: p.kind, duration_min: p.durationMin ?? 0 } : {}),
        })
        seenSkus.add(p.sku)
        created++
      } catch (error) {
        failed.push(
          `${p.sku}: ${error instanceof Error ? error.message : String(error)}`,
        )
      }
      loaded++
      report()
    }
  }

  return { created, skipped, failed, total }
}
