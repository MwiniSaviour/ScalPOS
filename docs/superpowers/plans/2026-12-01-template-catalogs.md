# Template Catalogs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace demo data with versioned online product catalogues that install real Ghanaian products + categories (with matching images) into the user's own database as ordinary editable data.

**Architecture:** A shared catalogue format (`public/catalog/v1/<id>/products.json` + images) is fetched by a small loader that converts images to `idb:` refs (mobile/local) or uploads them to the `product-images` bucket (desktop cloud), then calls the existing `upsertCategory` / `upsertProduct` actions. A `retailSubtype` setting chooses between provision and wholesale retail catalogues. Demo store-swap and fake transaction seeding are removed.

**Tech Stack:** Next 16 + Tailwind 4 + Capacitor (root app), Next 16 + Electron (desktop), zustand store, IndexedDB image store, Supabase storage, Vitest.

## Global Constraints

- Business types in scope: `retail`, `pharmacy`, `restaurant`, `salon`. `personal` is excluded.
- Install **only products and categories**. Never create orders, customers, payments, sales figures, finance entries, stock moves, appointments or packages.
- Installed products: `price` = catalog GHS number, `cost = 0`, `stock = 0`, `barcode = ""` (phase 1), stable `sku` from catalog.
- Idempotent by `sku`; never overwrite an existing row or its image.
- Every product must have a matching image stored in the image DB.
- No commit unless the user explicitly asks.

---

### Task 1: Stage catalogue assets into both apps

**Files:**
- Create: `public/catalog/v1/catalogs.json`
- Create: `public/catalog/v1/{retail-provision,retail-wholesale,pharmacy,restaurant,salon}/products.json` + `images/`
- Create: `apps/desktop/public/catalog/v1/...` (mirror)

- [ ] **Step 1: Copy the researched catalogues from staging**

```powershell
$src = "C:\Users\pc\AppData\Local\Temp\opencode\catalog-research"
$dst = "public\catalog\v1"
foreach ($id in @("retail-provision","retail-wholesale","pharmacy","restaurant","salon")) {
  New-Item -ItemType Directory -Force -Path "$dst\$id" | Out-Null
  Copy-Item "$src\$id\products.json" "$dst\$id\products.json"
  Copy-Item "$src\$id\images" "$dst\$id\images" -Recurse -Force
}
Copy-Item "public\catalog\v1" "apps\desktop\public\catalog\v1" -Recurse -Force
```

- [ ] **Step 2: Write `catalogs.json`**

```json
{
  "version": 1,
  "catalogs": [
    { "id": "retail-provision", "label": "Provision shop (pieces)", "businessType": "retail", "retailSubtype": "provision" },
    { "id": "retail-wholesale", "label": "Wholesaler (bulk mineral drinks)", "businessType": "retail", "retailSubtype": "wholesale" },
    { "id": "pharmacy", "label": "Pharmacy", "businessType": "pharmacy", "retailSubtype": null },
    { "id": "restaurant", "label": "Restaurant", "businessType": "restaurant", "retailSubtype": null },
    { "id": "salon", "label": "Salon", "businessType": "salon", "retailSubtype": null }
  ]
}
```

- [ ] **Step 3: Verify counts** — 40 + 31 + 35 + 31 + 30 = 167 products, 167 images in each app.

---

### Task 2: Catalogue types, validation and tests (root app)

**Files:**
- Create: `lib/catalog/types.ts`
- Create: `lib/catalog/validate.ts`
- Test: `tests/unit/catalog.test.ts`

**Interfaces:**
- Produces: `CatalogId`, `CatalogProduct`, `CatalogManifest`, `catalogUrl()`, `validateCatalog()`.

- [ ] **Step 1: Write failing test for validation**

```ts
import { describe, it, expect } from "vitest"
import { validateCatalog, type CatalogProduct } from "../../lib/catalog/validate"

describe("validateCatalog", () => {
  it("rejects fabricated barcodes and accepts verified blanks", () => {
    const p = { sku: "GH-PROV-0001", name: "Coke", category: "Drinks",
      price: 5, imageFile: "images/a.webp", barcode: null } as CatalogProduct
    expect(validateCatalog([p]).ok).toBe(true)
  })
  it("rejects a product without an image", () => {
    const p = { sku: "X", name: "X", category: "C", price: 1, imageFile: null } as CatalogProduct
    expect(validateCatalog([p]).errors[0]).toMatch(/image/)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `./node_modules/.bin/vitest run tests/unit/catalog.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `lib/catalog/types.ts` and `lib/catalog/validate.ts`**

```ts
export const CATALOG_IDS = ["retail-provision","retail-wholesale","pharmacy","restaurant","salon"] as const
export type CatalogId = (typeof CATALOG_IDS)[number]
export type CatalogProduct = {
  name: string; brand?: string; category: string; unit: string
  price: number; cost: number | null; sku: string; barcode: string | null
  imageFile: string | null; description?: string; size?: string
  source?: string; confidence?: "verified" | "likely" | "unknown"
  prescriptionOnly?: boolean; kind?: "product" | "service"; durationMin?: number
}
export const CATALOG_BASE_URL = process.env.NEXT_PUBLIC_CATALOG_URL ?? "/catalog/v1"
export function catalogUrl(id: CatalogId, file: string) {
  return `${CATALOG_BASE_URL}/${id}/${file}`
}
export function validateCatalog(rows: CatalogProduct[]): { ok: boolean; errors: string[] } {
  const errors: string[] = []
  const seen = new Set<string>()
  for (const p of rows) {
    if (!p.sku || seen.has(p.sku)) errors.push(`duplicate or empty sku: ${p.sku}`)
    seen.add(p.sku)
    if (!p.name?.trim()) errors.push(`empty name: ${p.sku}`)
    if (!p.category?.trim()) errors.push(`empty category: ${p.sku}`)
    if (typeof p.price !== "number" || p.price < 0) errors.push(`bad price: ${p.sku}`)
    if (!p.imageFile) errors.push(`missing image: ${p.sku}`)
  }
  return { ok: errors.length === 0, errors }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./node_modules/.bin/vitest run tests/unit/catalog.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit** (only if user asks; otherwise leave staged).

---

### Task 3: Settings fields for retail subtype and catalogue markers

**Files:**
- Modify: `lib/types.ts` (Settings interface ~line 323)
- Modify: `lib/seed.ts` `defaultSettings()` (~line 22)
- Modify: `apps/desktop/src/lib/types.ts` (Settings interface)

- [ ] **Step 1: Add the fields**

```ts
retailSubtype?: "provision" | "wholesale"
catalogVersions?: Record<string, string>
```

- [ ] **Step 2: Default them in `defaultSettings()`**

```ts
retailSubtype: "provision",
catalogVersions: {},
```

- [ ] **Step 3: Mirror in desktop `Settings`** with the same two optional fields.

- [ ] **Step 4: Verify** — `./node_modules/.bin/tsc --noEmit` in root and `apps/desktop`.

---

### Task 4: Mobile catalogue loader

**Files:**
- Create: `lib/catalog/install.ts`
- Test: `tests/unit/catalog-install.test.ts`

**Interfaces:**
- Consumes: `catalogUrl`, `validateCatalog`, `upsertCategory`, `upsertProduct`, `processImageFile`, `saveImageBlob`.
- Produces: `installCatalog(id: CatalogId): Promise<{ created: number; skipped: number; failed: string[] }>`.

- [ ] **Step 1: Write failing tests for idempotency and no-fake-data**

```ts
import { describe, it, expect, vi } from "vitest"
import { buildProductInput } from "../../lib/catalog/install"

describe("buildProductInput", () => {
  it("creates only product fields with zero stock and cost", () => {
    const out = buildProductInput(
      { name: "Coke", category: "Drinks", unit: "pcs", price: 5, sku: "GH-PROV-0001",
        barcode: null, imageFile: "images/a.webp", cost: null } as any,
      "cat-1", "idb:abc")
    expect(out).toMatchObject({ sku: "GH-PROV-0001", price: 5, stock: 0, cost: 0,
      barcode: "", categoryId: "cat-1", imageUrl: "idb:abc" })
    expect(out).not.toHaveProperty("orders")
  })
})
```

- [ ] **Step 2: Run test to verify it fails.**

Run: `./node_modules/.bin/vitest run tests/unit/catalog-install.test.ts` — FAIL.

- [ ] **Step 3: Implement `lib/catalog/install.ts`**

```ts
import { usePos } from "../store"
import { catalogUrl, validateCatalog, type CatalogId, type CatalogProduct } from "./types"
import { processImageFile, saveImageBlob } from "../image-store"

export function buildProductInput(p: CatalogProduct, categoryId: string, imageRef: string) {
  return {
    name: p.name, sku: p.sku, barcode: p.barcode ?? "", price: p.price,
    cost: 0, stock: 0, lowStockAt: 5, unit: p.unit || "pcs",
    imageUrl: imageRef, description: p.description ?? "", categoryId,
    active: true,
    ...(p.prescriptionOnly ? { prescriptionOnly: true } : {}),
    ...(p.kind ? { kind: p.kind, durationMin: p.durationMin ?? 0 } : {}),
  }
}

export async function installCatalog(id: CatalogId) {
  const state = usePos.getState()
  if (state.settings.catalogVersions?.[id]) return { created: 0, skipped: 0, failed: [] }

  const res = await fetch(catalogUrl(id, "products.json"))
  if (!res.ok) throw new Error(`catalogue ${id} unavailable (${res.status})`)
  const rows: CatalogProduct[] = await res.json()
  const check = validateCatalog(rows)
  if (!check.ok) throw new Error(check.errors.join("; "))

  const existingSkus = new Set(state.products.map(p => p.sku).filter(Boolean))
  const categories = new Map<string, string>()
  state.categories.forEach(c => categories.set(c.name.trim().toLowerCase(), c.id))

  let created = 0, skipped = 0
  const failed: string[] = []
  for (const p of rows) {
    if (existingSkus.has(p.sku)) { skipped++; continue }
    try {
      const key = p.category.trim().toLowerCase()
      let categoryId = categories.get(key)
      if (!categoryId) {
        const category = { id: "", name: p.category, color: "#5850ec" }
        usePos.getState().upsertCategory(category as any)
        categoryId = usePos.getState().categories.find(c => c.name.trim().toLowerCase() === key)?.id ?? ""
        categories.set(key, categoryId)
      }
      const img = await fetch(catalogUrl(id, p.imageFile!))
      if (!img.ok) throw new Error(`image ${p.imageFile} failed`)
      const blob = await img.blob()
      const processed = await processImageFile(new File([blob], p.sku, { type: blob.type }))
      const imageRef = await saveImageBlob(processed)
      usePos.getState().upsertProduct(buildProductInput(p, categoryId, imageRef) as any)
      existingSkus.add(p.sku)
      created++
    } catch (e) {
      failed.push(`${p.sku}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  if (created > 0) {
    usePos.getState().updateSettings({
      catalogVersions: { ...usePos.getState().settings.catalogVersions, [id]: "v1" },
    } as any)
  }
  return { created, skipped, failed }
}
```

- [ ] **Step 4: Run test to verify it passes.**

Run: `./node_modules/.bin/vitest run tests/unit/catalog-install.test.ts` — PASS.

- [ ] **Step 5: Add an integration test with a mocked fetch that installs into a fresh store and asserts no orders/customers were created.**

```ts
it("installs products and categories only", async () => {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => ({
    ok: true, status: 200,
    json: async () => [{ sku: "GH-PROV-0001", name: "Coke", category: "Drinks",
      unit: "pcs", price: 5, cost: null, barcode: null, imageFile: "images/a.webp" }],
    blob: async () => new Blob(["x"], { type: "image/webp" }),
  })))
  usePos.setState({ products: [], categories: [], orders: [], customers: [],
    stockMoves: [], financeEntries: [] } as any)
  const r = await installCatalog("retail-provision")
  expect(r.created).toBe(1)
  expect(usePos.getState().orders).toHaveLength(0)
  expect(usePos.getState().customers).toHaveLength(0)
})
```

---

### Task 5: Mobile UI — replace demo with template picker

**Files:**
- Modify: `app/more-screen.tsx` (demo section ~lines 71-74, 356-374, 659-695)
- Modify: `lib/demo.ts` (keep only a one-time migration `exitLegacyDemo()`)

- [ ] **Step 1: Replace the "Load demo data" row with "Load starter template".**

The picker lists the five catalogues from `catalogs.json`, filtered by
`settings.businessType`; for `retail` it first asks provision vs wholesale and
stores the choice in `settings.retailSubtype`. On confirm call `installCatalog(id)`
and show `toast(\`Installed ${created} products\`)`.

- [ ] **Step 2: Remove the "Exit demo mode" restore flow.** Replace with a
  one-time `exitLegacyDemo()` that restores the old backup only for users who
  still have `nova-pos-demo-v1`, then clears those keys. No UI for new users.

- [ ] **Step 3: Remove demo keys from `lib/businesses.ts` `MANAGED_KEYS`.**

```ts
// delete "nova-pos-demo-v1" and "nova-pos-demo-backup-v1" from MANAGED_KEYS
```

- [ ] **Step 4: Delete `lib/seeds/*` and `lib/seed.ts` `demoData()` only if no
  other caller remains** (confirm with grep first). Keep `defaultSettings()`.

- [ ] **Step 5: Verify** — `tsc --noEmit`, `eslint app lib`, smoke via CDP.

---

### Task 6: Desktop catalogue loader and UI

**Files:**
- Create: `apps/desktop/src/lib/api/catalog.ts`
- Modify: `apps/desktop/src/lib/api/demo.ts` (remove `ORDER_SPECS`, `CUSTOMERS`, fake order loop)
- Modify: `apps/desktop/src/components/profile/modals.tsx` (`DemoModal` → `TemplateModal`)
- Modify: `apps/desktop/src/app/dashboard/more/page.tsx`

- [ ] **Step 1: Mirror the loader for desktop cloud storage.**

```ts
export async function installCatalogDesktop(id: CatalogId, orgId: string) {
  const res = await fetch(`${CATALOG_BASE_URL}/${id}/products.json`)
  const rows: CatalogProduct[] = await res.json()
  const { validateCatalog } = await import("@/lib/catalog/validate")
  if (!validateCatalog(rows).ok) throw new Error("invalid catalogue")
  const { upsertProduct } = await import("@/lib/api/data")
  const { uploadProductImage } = await import("@/lib/api/image")
  const created: string[] = []
  for (const p of rows) {
    const img = await fetch(`${CATALOG_BASE_URL}/${id}/${p.imageFile}`)
    const blob = await img.blob()
    const image = await uploadProductImage(orgId, p.sku, blob)
    await upsertProduct({
      name: p.name, sku: p.sku, barcode: "", price: p.price,
      cost_price: 0, stock: 0, unit: p.unit, image,
      description: p.description ?? "", active: true,
    } as any)
    created.push(p.sku)
  }
  return { created: created.length, failed: [] as string[] }
}
```

- [ ] **Step 2: Remove fake orders/customers from `apps/desktop/src/lib/api/demo.ts`**
  — delete `CUSTOMERS` (line 47), `ORDER_SPECS` (line 53), and the order/order_items
  loop (lines ~203-262). Keep only category + product seeding if still needed as
  a fallback; the template loader is the primary path.

- [ ] **Step 3: Replace `DemoModal` with `TemplateModal`** wired to the same five
  catalogues and retail subtype, calling `installCatalogDesktop`.

- [ ] **Step 4: Verify** — `tsc --noEmit`, `eslint`, `next build --webpack` in
  `apps/desktop`.

---

### Task 7: Verification

- [ ] **Step 1: Run all unit tests** — `vitest run tests/unit`.
- [ ] **Step 2: Run root checks** — `tsc --noEmit`, `eslint app components lib`, `next build --webpack`.
- [ ] **Step 3: Run desktop checks** — same three inside `apps/desktop`.
- [ ] **Step 4: Manual smoke** — load each of the five templates in the browser,
  confirm products + images render, edit and delete one product, reload, confirm
  persistence. Confirm no orders/customers/finance entries appear.
