# Ghana mineral / drinks catalogue — first review pass

**Pack-image follow-up:** [30 wholesale pack images](wholesale-pack-images.md) are now available under `public/catalog/v1/retail-wholesale/packs/`. Voltic 15 × 500ml and Malta Guinness 24 × 330ml cans now use actual multipack images instead of representative singles. The remaining 28 gathered assets are supplier-review references, not new installed products. The first-pass history below records earlier decisions; its representative-single limitation no longer applies to those two images.

Reviewed **1 December 2026**. This is a quality-controlled starter pass, **not a complete Ghana drinks inventory or certification of latest packaging**.

## Result

| Item | Count |
|---|---:|
| Reviewed drink selling units in the starter catalogues | **32** |
| Single bottles, cans or juice cartons (`retail-provision`) | 18 |
| Multipacks / cases (`retail-wholesale`) | 14 |
| New drink selling units added | **14** |
| Existing drink rows retained / corrected | 18 |
| Problematic existing rows removed from fresh installation and held for review | **11** |
| Total held records, including additional candidates | **21** |
| Images staged for those held records | 21 |
| Unrelated retail / wholesale goods preserved unchanged | **42** |

The two full starter catalogues now contain 47 provision products and 27 wholesale products, including those 42 unrelated goods. The 32 drink rows use 32 local 600 × 600 WebP files; several selling units deliberately share the same representative product design. This is **not 32 unique photographs**.

## Open these files

All review files are under `public/catalog/v1/drinks-review/`:

- **`index.html`** — visual gallery of the 32 reviewed catalogue rows, with exact selling units, prices, availability observations and source links.
- **`held.html`** — visual gallery of the 21 held candidates, including explicit reasons. Rejected watermarks / wrong variants are visible here for audit, not approved for reuse.
- **`products.csv`** — spreadsheet of the 32 reviewed rows.
- **`supplier-review.csv`** — fill-in worksheet for the 21 unresolved records. Confirmed prices, selling units, supplier SKUs and barcodes are deliberately blank.
- **`provenance.json`** — price sources, observation dates, pack counts, supplier SKUs where published, original image URLs, source dimensions, processing notes and SHA-256 hashes.
- **`review-queue.json`** — full hold reasons, legacy product snapshots and non-importable price observations.
- **`review-images/`** — the 21 candidate images corresponding to the held records.

Installable images remain beside their catalogues:

- `public/catalog/v1/retail-provision/images/`
- `public/catalog/v1/retail-wholesale/images/`

Those directories also contain older, now-unreferenced assets. **Use `products.json` / the reviewed gallery to identify current catalogue images**, not a raw directory listing. No new catalogue ID or installer logic was introduced.

## New selling units

These are direct online Ghana asking-price observations, not computed wholesale-to-single conversions, supplier costs or guaranteed shop prices.

| SKU | Product / complete selling unit | GHS | Source availability observed |
|---|---|---:|---|
| GH-PROV-0101 | Voltic 500ml bottle | 2.53 | Back soon |
| GH-PROV-0102 | Voltic 750ml bottle | 3.25 | Back soon |
| GH-PROV-0103 | Voltic 1.5L bottle | 6.34 | Back soon |
| GH-PROV-0104 | Beta Malt 330ml PET bottle | 10.56 | Back soon |
| GH-PROV-0105 | Bel-Malt Original 330ml can | 10.56 | Back soon |
| GH-PROV-0106 | Rush 350ml PET bottle | 5.41 | Back soon |
| GH-PROV-0107 | Storm 500ml PET bottle | 9.22 | Back soon |
| GH-PROV-0108 | Ceres Apple 1L carton | 39.99 | Back soon |
| GH-WHO-0101 | Bel Aqua 15 × 500ml | 35 | Out of stock |
| GH-WHO-0102 | Voltic 15 × 500ml | 32 | Out of stock |
| GH-WHO-0103 | Voltic 12 × 1.5L | 118 | Out of stock |
| GH-WHO-0104 | Kalyppo **Multifruit** 24 × 250ml | 250 | Available |
| GH-WHO-0105 | Rush 12 × 350ml PET | 58 | Out of stock |
| GH-WHO-0106 | Club Lager 24 × 330ml glass bottles | 480 | Available |

Source URLs for every row are in the CSV and provenance file. Main source families: [Konzoom](https://konzoom.shop/), [Amora Ghana](https://www.amoragh.com/), and exact Jiji Ghana listings for retained bulk soft drinks / malt.

### Pricing cautions

- Existing Coca-Cola and Fanta 300ml single prices changed from GHS5 to **GHS6.96**, reflecting the fetched Konzoom listings, not a claim that Ghana's recommended retail price changed. Shops should choose their own actual selling prices.
- Beta Malt 12 × 330ml uses Amora's **GHS120** quote. GhFruit separately lists **GHS95** for that unit; both observations are preserved, not averaged. Source: `https://ghfruit.com/product/beta-malt-330ml-pack-of-12/`.
- Kalyppo Multifruit's **GHS250 / 24 × 250ml** is a high online quote. Confirm locally; do not substitute another flavour, 200ml cartons or Frutimix while keeping this price.
- Rush's Amora pack page says “can” in generic prose, but its product image and other sources show PET bottles. The conflict is explicitly retained in the product description and provenance; confirm the supplied container.
- Club's pack listing includes bottles. Confirm returnable-bottle / deposit terms before using the quote.
- Marketplace prices are seller asking prices, not official distributor tariffs. “Available” only reports what the source displayed; no supplier was contacted.
- Out-of-stock observations remain useful as starter references but do **not** imply availability or opening stock. Every shop must confirm its own prices and stock.

## Existing-data corrections

- Replaced the **Bullet 250ml** row's erroneous **330ml photo** with a can visibly marked 250ml.
- Removed the **Guinness Smooth** row from fresh installation. Even the source page's photo actually shows **Foreign Extra Stout**. A separate Smooth candidate is staged; the old “can” unit also contradicted the page's “bottle” text. It was not silently rebranded or repriced as Extra Stout.
- Replaced watermarked Coke / Sprite / Malta / Beta bulk images with clean product art. For multipacks, descriptions explicitly state that a single bottle/can is representative and the price covers the **entire named pack**.
- Replaced the busy Malta 24-pack photograph with representative can art, without turning its pack price into a single-can price.
- Corrected the Ceres Orange selling container from bottle to **carton**.
- Replaced Club's old overlaid retailer photograph with a clean bottle image.
- Organised reviewed rows under **Water, Soft Drinks, Malt Drinks, Juices, Energy Drinks, Beer & Stout**.
- Kept stable SKU identities for retained rows. No unresolved barcode was invented; all drink barcodes and costs remain null. Public supplier SKUs are recorded separately from ScalPOS SKUs and are **not GTINs**.

## Held existing SKUs — not installed on a fresh catalogue

| SKU | Reason |
|---|---|
| GH-WHO-0003 | Busy Coke 500ml seller photo; alternative filename / volume conflict |
| GH-WHO-0006 | Sprite Zero 300ml: no clean exact-variant replacement |
| GH-WHO-0007 | Sprite “5L” listing conflicts with apparent pictured bottle size |
| GH-WHO-0008 | Fanta “5L” listing conflicts with apparent pictured bottle size |
| GH-WHO-0013 | Alvaro row claims 24 × 330ml pear, image shows 12; alternative listing says 300ml |
| GH-WHO-0014 | Supermalt row pictured **Sodermalt**, a different brand |
| GH-WHO-0015 | Goya: pictured 10-bottle packs do not establish claimed 40 × 7oz outer case |
| GH-WHO-0016 | Generic sachet-water row with brand-specific image; actual brand/count/current quote unresolved |
| GH-WHO-0017 | Perla 500ml: needs clean exact bottle / 24-pack image |
| GH-WHO-0018 | Slim Fit / Slemfit spelling and 12-vs-16 pack variants need confirmation |
| GH-PROV-0007 | Guinness Smooth / Foreign Extra Stout mismatch |

These records and original values remain in `review-queue.json`; their SKUs were not reassigned. Existing live shops are not edited or wiped.

## Additional candidates held

Verna 500ml pack, Awake 500ml pack, Special Ice 500ml pack, Red Bull Regular 250ml, Don Simon Multifrutas 1L, Kalyppo Orange 250ml, Kalyppo Cocopine 250ml, Tampico Citrus Punch 300ml, Fanta Orange 1.5L and Sprite Original 1.5L.

Examples of rejected evidence:

- Red Bull's indexed “250ml” result visibly reads **473ml / 16 fl oz**.
- A Fanta “1.5L” search result actually shows a **300ml glass bottle**.
- A Sprite 1.5L result is foreign-market promotional packaging with a **free 250ml** claim.
- Awake / Special Ice candidate photos have retailer watermarks. They were **not erased** to make the images appear clean.
- Special Ice's GHS1.99 page claims a 16-pack; that likely unit conflict was not imported as an implausibly cheap case. A separate Amora quote is GHS25 / 16 × 500ml, but clean matching art is still needed.
- Several Konzoom juice URLs redirect to the home page. Search-index prices were not treated as fetched current quotes.
- Tampico's Palace page lists GHS6.99 (GHS5.99 for members), but the fetched name truncates the size to “300M”. A numeric image filename was **not assumed to be a barcode**.

## Image-quality process and limits

Downloaded candidates and existing drink images were reviewed in contact sheets, then the final 32 outputs were reviewed again after processing. The accepted set has no visible seller watermarks; mismatched brands / volumes and busy rejected photos are held separately. Processing was limited to white-margin trimming, resizing and white padding to 600 × 600 WebP. **No AI-generated packaging, label edits or watermark removal.**

Some downloads are cached image-search previews because direct full-resolution asset downloads were unavailable in this environment. Provenance records the source dimensions and retrieval method; enlarging them to 600px does not create detail. Some older packaging remains visible on current retailer pages, notably Malta Guinness PET's promotional label. **A current listing does not prove the manufacturer currently ships that design.** A physical-stock / manufacturer pack check is still required to certify latest packaging.

Publicly displayed retailer imagery is not evidence of permission to redistribute it. Reuse rights remain unverified. This starter pass targets familiar Ghana drink brands, but no sales ranking or nationwide coverage study was performed. Other brands, flavours, container sizes and returnable crates remain to be researched.

## Verification

- **26 targeted tests passed** across catalogue validation / installer, pharmacy and drinks suites.
- TypeScript: `tsc --noEmit` passed.
- ESLint: `eslint app components lib` passed.
- `git diff --check` passed.
- Automated audit: every reviewed output decodes as 600 × 600 WebP; image hashes and queue paths match; both CSV row counts match their evidence files.
- Golden-data tests verify all **29 unrelated provision rows and 13 unrelated wholesale rows** remain unchanged.
- Required external-store snapshot-reader grep reviewed: existing readers return primitives or memoized structured values. No UI / store code changed.

No browser runtime, Android build or full production build was run for this data-only update. Catalogue manifest version and installation markers are unchanged, so an already-installed v1 catalogue is not automatically refreshed. No live inventory, opening stock, costs or shop-specific selling prices were overwritten.
