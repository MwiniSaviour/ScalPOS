import type { CatalogProduct } from "./types.ts"

export function validateCatalog(rows: CatalogProduct[]): {
  ok: boolean
  errors: string[]
} {
  const errors: string[] = []
  const seen = new Set<string>()
  for (const p of rows) {
    if (!p.sku || seen.has(p.sku)) errors.push(`duplicate or empty sku: ${p.sku}`)
    seen.add(p.sku)
    if (!p.name?.trim()) errors.push(`empty name: ${p.sku}`)
    if (!p.category?.trim()) errors.push(`empty category: ${p.sku}`)
    if (typeof p.price !== "number" || !Number.isFinite(p.price) || p.price < 0)
      errors.push(`bad price: ${p.sku}`)
    if (!p.imageFile) errors.push(`missing image: ${p.sku}`)
    if (p.barcode && !/^\d{8,14}$/.test(p.barcode))
      errors.push(`invalid barcode: ${p.sku}`)
  }
  return { ok: errors.length === 0, errors }
}
