# Template catalogs replace demo data — design

Date: 2026-12-01
Status: Approved for implementation (phase 1)

## Context

The current "demo data" is a one-click replacement of the user's whole local store
(mobile: `lib/demo.ts` `enableDemo()` / `exitDemo()` swapping the `nova-pos-v1`
persist blob behind a `nova-pos-demo-v1` flag) and a cloud "Demo — …" org on desktop
(`apps/desktop/src/lib/api/demo.ts`, `apps/desktop/src/lib/auth/org.tsx`). Both
seed fabricated sales, customers, payments and money figures, ship generic stock
photos unrelated to the named products, and disappear or restore on exit. This is
unsafe as a starting point: users cannot treat it as their own data.

The new behaviour treats a template as a real online catalog that is downloaded
into the user's own database with matching product images, creating ordinary
editable/deletable rows exactly as if each product had been entered by hand.

Business types in scope: `retail`, `pharmacy`, `restaurant`, `salon`. `personal`
is excluded entirely (it is personal finance, not a shop). Retail has two
catalogues selected by a new subtype.

## Goals

1. Add a versioned online catalog of Ghanaian products with accurate GHS prices,
   stable SKUs and matching images, split into five catalogues:
   `retail-provision`, `retail-wholesale`, `pharmacy`, `restaurant`, `salon`.
2. "Load starter template" installs a catalogue into the user's own data through
   the same `upsertCategory` / `upsertProduct` actions used for manual creation.
3. Installed data is ordinary local/cloud data: editable, deletable, persistent,
   synced like any user-created row. It never disappears on its own and there is
   no restore-on-exit swap.
4. Install only products and categories. No orders, customers, payments, sales,
   finance entries, stock moves, appointments, packages or other fake activity.
5. Retail shop subtype (`provision` = pieces, `wholesale` = bulk/mineral drinks)
   determines which retail catalogue is installed.
6. Every catalogued product has a quality image that matches the exact product,
   stored in the image database so it travels with the row.

## Non-goals

- No `personal` finance catalogue.
- No fabricated barcodes. Phase 1 leaves `barcode` empty; barcode verification is
  a later phase. SKUs are stable catalogue identifiers (`GH-PROV-0001`, etc.).
- No fake cost/margin data: `cost = 0`, `stock = 0` on installed products.
- No changes to per-type features or terminology beyond the retail subtype field.
- No rewriting of the sync engine or image pipeline internals.

## Catalog format

Published under `public/catalog/v1/<catalogId>/` in both the root app and
`apps/desktop/`:

```
public/catalog/v1/
  catalogs.json                       # ids, labels, version, image count
  retail-provision/products.json
  retail-provision/images/<sku>.<ext>
  retail-wholesale/products.json
  retail-wholesale/images/<sku>.<ext>
  pharmacy/products.json
  pharmacy/images/<sku>.<ext>
  restaurant/products.json
  restaurant/images/<sku>.<ext>
  salon/products.json
  salon/images/<sku>.<ext>
```

`products.json` is an array of records:

```json
{
  "name": "Coca-Cola 300ml PET",
  "brand": "Coca-Cola",
  "category": "Drinks",
  "unit": "pcs",
  "price": 5.0,
  "cost": null,
  "sku": "GH-PROV-0001",
  "barcode": null,
  "imageFile": "images/GH-PROV-0001.webp",
  "description": "...",
  "size": "300ml",
  "source": "https://...",
  "confidence": "verified|likely|unknown"
}
```

`source` / `confidence` / `brand` / `size` are provenance metadata used by
`SOURCES.md` and the loader; they are not stored on the product row. The catalog
base URL is a single constant so the source can be re-hosted without a rebuild;
bundled assets are the offline fallback.

## Loader

A shared loader (`lib/catalog/install.ts`, mirrored for desktop under
`apps/desktop/src/lib/api/catalog.ts`):

1. Fetch `catalogs.json`, then the chosen `products.json`.
2. Derive categories from the `category` field; create missing ones with
   `upsertCategory`.
3. For each product, download its image, run it through `processImageFile` and
   `saveImageBlob` to get an `idb:` ref (mobile/local) or upload it through
   `uploadProductImage` (desktop cloud).
4. Create the product with `upsertProduct({ ... name, sku, barcode: "", price,
   cost: 0, stock: 0, imageUrl: ref, categoryId, unit, description })`.
5. Skip any SKU already present; never overwrite an existing row or image.
6. Record the installed id in `Settings.catalogVersions: Record<string, string>`
   (catalog id → version) so a catalogue is not installed twice.
7. Report `{ created, skipped, failed }` to the caller.

Idempotency is by `sku`. No demo flag, no store backup/swap, no reload-driven
restore. Errors on individual products are collected and reported; a failed image
does not stop the rest of the install.

## Demo data removal

- Mobile: remove `enableDemo` / `exitDemo` store swapping and the `nova-pos-demo-*`
  keys from `lib/businesses.ts` `MANAGED_KEYS`; replace the "Load demo data" /
  "Exit demo mode" UI in `app/more-screen.tsx` with "Load starter template".
  Existing demo-mode users get a one-time exit path that restores their backup.
- Desktop: remove `DEMO-` prefixed product/category/order seeding and the fake
  `ORDER_SPECS` from `apps/desktop/src/lib/api/demo.ts`; templates install into
  the user's real org. The demo-org shadowing path is retired for templates.
- The landing-page sample catalogue (`components/landing/landing-data.ts`) is
  UI-only and stays out of scope.

## Retail subtype

`Settings.retailSubtype?: "provision" | "wholesale"` on mobile and desktop,
persisted and synced through the existing settings path. It is shown only when
`businessType === "retail"` and is used solely to pick the template catalogue.
Feature flags and terminology are unchanged.

## Data integrity rules

- Installed rows contain products/categories only; no other entity types.
- Prices are numbers in GHS; no fabricated costs, stock, sales or payments.
- Every product gets a matching image stored in the image DB (`idb:` locally;
  `product-images` bucket in cloud) so it persists and syncs with the row.
- Deleting a product or wiping the account is the only removal path; no hidden
  re-seed, no prune of catalogued images.
- Restaurant images from Wikimedia Commons carry attribution recorded in the
  catalogue's `SOURCES.md`.

## Verification

- Unit tests: manifest/schema validation, `retailSubtype` mapping, install
  idempotency (re-install creates nothing), no-transaction assertion, image-ref
  creation, and that existing user edits are never overwritten.
- `tsc --noEmit`, `eslint`, `next build --webpack` for root app and desktop app.
- Manual smoke: load each of the five templates, confirm products + images show,
  edit and delete a product, reload the app, confirm persistence.

## Phase 2

Source and attach verifiable GTIN barcodes where they exist; never fabricate.
