export const CATALOG_IDS = [
  "retail-provision",
  "retail-drinks",
  "retail-home-electronics",
  "retail-building-materials",
  "retail-phone-accessories",
  "pharmacy",
  "restaurant",
  "salon",
] as const

export type CatalogId = (typeof CATALOG_IDS)[number]

export const RETAIL_SUBTYPES = [
  "provision",
  "drinks",
  "home-electronics",
  "building-materials",
  "phone-accessories",
] as const

export type RetailSubtype = (typeof RETAIL_SUBTYPES)[number]

export type CatalogProduct = {
  name: string
  brand?: string
  category: string
  unit: string
  price: number
  cost: number | null
  sku: string
  barcode: string | null
  imageFile: string | null
  description?: string
  size?: string
  source?: string
  confidence?: "verified" | "likely" | "unknown"
  prescriptionOnly?: boolean
  kind?: "product" | "service"
  durationMin?: number
}

export type CatalogEntry = {
  id: CatalogId
  label: string
  businessType: string
  retailSubtype: RetailSubtype | null
}

export type CatalogManifest = {
  version: number
  catalogs: CatalogEntry[]
}

export const CATALOG_BASE_URL =
  process.env.NEXT_PUBLIC_CATALOG_URL ?? "/catalog/v1"

export function catalogUrl(id: CatalogId, file: string): string {
  return `${CATALOG_BASE_URL}/${id}/${file}`
}
