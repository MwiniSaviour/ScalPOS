# Wholesale mineral / drinks pack images

Gathered and visually reviewed **1 December 2026** in response to the request for **30 pack images, not individual bottles**. “Mineral” is treated as Ghana wholesale drinks: water, soft drinks, malt, juice and energy drinks.

## Deliverables

Under `public/catalog/v1/retail-wholesale/packs/`:

- `index.html`: searchable offline gallery with category filters, sources, review caveats and downloads.
- `contact-sheet.jpg`: all 30 images in one review sheet.
- `images/`: exactly 30 distinct 600 × 600 WebP images.
- `wholesale-packs-30.zip`: images, gallery, contact sheet, manifest, CSV and README.
- `manifest.json`: product identity, selling-unit count/volume, source region and URLs, price observations, original/processed hashes and image-quality decisions.
- `pack-review.csv`: supplier worksheet. Confirmed Ghana pack, price and barcode fields deliberately blank.

The collection includes **Bel Malt’s 12-bottle wrapped pack**, Bel Cola, Bel Squeeze, Bel Tamarinda, Slemfit, Verna, Voltic, Tampico, Welch’s, Bel Aqua, Malta Guinness, Kalyppo, Bigoo, Coca-Cola, Sprite, Fanta, Rush, Supermalt, Malta Goya, Big Boss, Ribena, 5 Star Kiddy, Ceres and Schweppes. Different volumes/formats are distinct assets, not different crops of a single bottle.

## Catalogue changes are intentionally limited

Only these existing wholesale rows receive replacement photographs:

| SKU | Selling unit | Replacement |
|---|---|---|
| GH-WHO-0102 | Voltic 15 × 500ml | Actual wrapped Voltic pack |
| GH-WHO-0011 | Malta Guinness cans 24 × 330ml | Actual 24-can tray |

Their prices, SKUs, costs, source-price evidence and selling units are unchanged. Corresponding descriptions, first-pass gallery/CSV and image provenance are updated consistently. **No new products are installed by this follow-up.** The other 28 assets are clearly marked supplier review.

## Quality controls and unresolved details

- Every selected image shows a multipack, tray, carrier or outer carton, rather than an isolated single unit. Singles returned under pack-titled listings were rejected.
- No AI-generated packaging, duplicated-single-bottle compositions, label editing or watermark removal was performed. Retailer product art depicting packs is retained as sourced; it is not proof that every pictured unit was physically photographed together.
- Counts/volumes rely on source labels or titles when the complete pack cannot be counted/read. Hidden units were not counted as visual proof. Supplier confirmation is still needed.
- Bel Malt bottles are **not** substituted for existing Bel-Malt 330ml cans. Bottle volume is left unknown.
- The Kalyppo candidate is **200ml**, not the existing **250ml** SKU; the source says Multifruit but the carton colours need a flavour check.
- The Slemfit and Bel Aqua sources reuse images across volume listings. Neither is approved for automatic replacement.
- Verna 500ml’s promotional pack says **12 + 3 free**, not 16. This and Verna 750ml are different packs.
- The Goya image is **six 7 fl oz bottles**, not the earlier held 40-bottle outer carton.
- Ceres Apple is **6 × 200ml**, not 1L. The Ceres Orange result was excluded from the final set because its pictured count was unclear.
- Schweppes’ page title says **24 × 330ml**, but its stated total suggests **24 × 320ml**; explicitly held pending physical-label confirmation.
- Sprite PET visibly says **Zero Sugar, 12 × 300ml**, despite the generic source title “Sprite Small”. It is not substituted for Original Sprite.
- The Tampico 500ml source cuts off bottle tops/edges. It is included as a pack candidate, flagged for better photography before catalogue use.
- Several images are foreign-market references or older retailer files. **Latest Ghana packaging, local availability and redistribution rights are not certified.** No popularity/sales-ranking study was performed.
- Cached image-search previews were used where full-resolution assets were inaccessible. Their native dimensions are retained in the manifest. Resizing to 600px does not restore detail.
- Price observations are explicitly denominated (GHS/USD/GBP/BDT); foreign prices were not converted. Missing Ghana quotes, costs and barcodes were not invented. Older exact-selling-unit Ghana quotes are reference observations, not proof that a foreign image is the local pack.

## Verification

**30 targeted tests passed** across catalogue, pharmacy, drinks and wholesale-pack asset suites. These validate counts, distinct hashes, exact existing SKU matches, source evidence, review-only variants and deliverables. Pillow audit passed for all image dimensions/decoding, source/output hashes and ZIP members. `tsc --noEmit`, `eslint app components lib` and `git diff --check` passed. Required snapshot-reader grep was reviewed; existing readers return primitives or memoized structured values.

No live shop, stock, Android build or catalogue installation marker is changed. Existing installed v1 catalogues do not automatically refresh. No runtime UI/store code changed.
