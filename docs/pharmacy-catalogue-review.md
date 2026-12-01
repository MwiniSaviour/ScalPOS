# Ghana pharmacy starter catalogue — curation review

Review date: **1 December 2026**. Status: **partial expansion; not the complete requested Ghana pharmacy range**.

## What is delivered

Under `public/catalog/v1/pharmacy/`:

| File / folder | Purpose |
| --- | --- |
| `products.json` | 68 installer-compatible product records: 35 retained identities plus 33 additions (12 promoted in the second pass). Each has a category, internal SKU, selling unit, GHS reference price and local image. |
| `images/` | 68 product images. The 33 additions are 600 × 600 WebP files, with product proportions preserved. |
| `provenance.json` | Per-product source pages, image hashes, original dimensions, price-review status and known image caveats. |
| `review-queue.json` | 61 unresolved **variant records**, kept out of the installer. Prices and barcodes are deliberately null; each record states its blockers. Includes mandatory Shinepharm. |
| `review-images/` | 11 staged reference images for unresolved products. These are **not approved installable products** or proof of Ghana availability. |
| `coverage.json` | 97 tracked request entries, including repeated requests, alternatives and tentative items. Links each entry to installed or staged SKUs; duplicates do not create duplicate stock. |
| `supplier-review.csv` | Supplier/pharmacist review worksheet for the unresolved variants. **Not a POS import file.** Blank import-price cells are intentional. A separate reference-observations column records researched prices, units and source caveats without approving them for sale. |

Categories reuse the existing `Stomach & Digestion` and `Skin & First Aid` names instead of creating synonymous categories; new specialist groups cover antimalarials, antibiotics, diabetes, blood pressure and maternal/child products.

Internal SKUs are not manufacturer barcodes. All unverified barcodes and costs remain null. No GTIN was inferred from a retailer product ID, filename or an unreadable barcode photograph. Legacy SKUs `GH-PHA-0001`–`0035` are preserved; first-pass additions use `0101`–`0121`; second-pass promotions retain their allocated `0201`–`0273` identities and are removed from the review queue. Remaining staged variants keep their original IDs. Do not recycle allocated SKUs.

## Mandatory products

| Product | Result |
| --- | --- |
| Coldrilif | Added as `GH-PHA-0101`, **Cold & Cough**, GH₵7.20 / 10 capsules. It is not an antimalarial. |
| Lufart DS | Added as `GH-PHA-0102`, 80/480mg, GH₵28.30 / 6 tablets. Not the separate 20/120mg 24-tablet product. |
| Artemether + lumefantrine Shinepharm | **Incomplete.** `GH-PHA-0201` in the review queue, with reference image and manufacturer product code AMC12005-03 (80/480mg, 6 tablets). A Ghana retail price/local packaging revision was not established, so no fabricated price or zero-price sellable product was added. Manufacturer reference: https://www.medipharm.cn/ShowRoom/showproduct.php?id=37 |
| Gebedol | Added as `GH-PHA-0105`, GH₵3.00 / strip. Supplier must confirm tablets per strip; photo shows outer packaging. |
| Gebedol Xtra | Added as `GH-PHA-0106`, GH₵7.50 / strip of 10. Photo shows the outer 10 × 10 pack. Conflicting retailer ingredient descriptions were not copied. |

## Added products and reference prices

Prices are **observed retailer reference prices**, not wholesale costs, guaranteed current quotes or claims of availability. Check exact pack, tax treatment and supplier quotation before selling. Full source links are in each product's `source` and its provenance record.

| SKU suffix | Product | Selling unit | GHS |
| --- | --- | --- | ---: |
| 0101 | Coldrilif | 10 capsules | 7.20 |
| 0102 | Lufart DS 80/480mg | 6 tablets | 28.30 |
| 0103 | Novartis Coartem 80/480mg | 6 tablets | 113.14 |
| 0104 | Lonart DS 80/480mg | 6 tablets | 38.00 |
| 0105 | Gebedol | 1 strip; count to confirm | 3.00 |
| 0106 | Gebedol Xtra | Strip of 10 tablets | 7.50 |
| 0107 | Exeter Amoxicillin 500mg | 21 capsules, **not 20** | 41.66 |
| 0108 | OA&J O-Cip Ciprofloxacin 500mg | 10 tablets | 9.79 |
| 0109 | Accord Azithromycin 500mg | 3 tablets | 175.00 |
| 0110 | Doxycycline 100mg | 50 capsules | 423.00 |
| 0111 | Actifed Multi-Action | 12 tablets | 165.00 |
| 0112 | Hovid Colodium Loperamide 2mg | 1 strip; count to confirm | 9.13 |
| 0113 | Luex Acidom Omeprazole 20mg | **1 capsule** | 2.70 |
| 0114 | Care Calamine Lotion | 100ml bottle | 137.00 |
| 0115 | Losar-Denk Losartan 50mg | 28 tablets | 64.42 |
| 0116 | Amlo-Denk Amlodipine 5mg | **1 tablet** | 4.01 |
| 0117 | Tobinco Nifin-20 R Nifedipine SR 20mg | 100 tablets | 39.28 |
| 0118 | Calpol Infant Sugar-Free Suspension | 100ml bottle | 106.25 |
| 0119 | Ernest Chemists Glibenil Glibenclamide 5mg | 100 tablets | 13.70 |
| 0120 | Savlon Antiseptic Liquid | 75ml bottle | 29.05 |
| 0121 | Luex Lexsporin Antibiotic Ointment | 20g tube | 67.50 |

Azithromycin, doxycycline and calamine were listed as sold out by the source retailer: prices are list-price observations, not stock confirmation. Glibenil's 100-tablet count is read from the reference image; the retailer has brand/pack options, so confirm the quotation applies to the received Ernest Chemists box. SR nifedipine is explicitly labelled and must not be silently treated as immediate release. Lexsporin is an antibiotic ointment alternative, **not Neosporin branding**. Calpol Infant is not Calpol SixPlus.

## Second-pass additions and review findings

These **12 additional products** were promoted from the review queue after matching a Ghana reference price to a reviewed pack. Original queue SKUs were retained; no duplicate products or live-shop migration were introduced.

| SKU suffix | Product | Selling unit | GHS |
| --- | --- | --- | ---: |
| 0206 | Malarone Adult 250/100mg | 12 tablets | 97.59 |
| 0212 | Bristol Aspirin 75mg gastro-resistant | 56 tablets | 35.00 |
| 0215 | Entrance Entramol Plus 500mg/30mg | 24 tablets (2 × 12) | 12.40 |
| 0244 | 21st Century Calcium + D3 | 90 **softgels**, not tablets | 739.00 |
| 0245 | Valupak Multi Vitamin & Iron | 50 tablets | 154.00 |
| 0246 | Hovid Diabetmin Metformin 500mg | 100 tablets | 100.00 |
| 0247 | Metformin-Denk 850mg | 120 tablets (8 × 15) | 360.00 |
| 0252 | Merck Glucophage 1000mg immediate-release | 30 tablets | 222.00 |
| 0253 | Teva Amlodipine 10mg | 28 tablets | 20.00 |
| 0254 | Crescent Atenolol 50mg | 28 tablets | 43.00 |
| 0255 | Esidrex Hydrochlorothiazide 25mg | 20 tablets | 160.00 |
| 0261 | Luex Mycolex Miconazole 2% | 20g tube | 34.95 |

Calcium and Valupak were **sold out** at the selected Ghana price source. Calcium's 1200mg calcium + 10mcg D3 values are **per two-softgel serving**, not per softgel. Beybee's GH₵56 Valupak listing did not state count, so the selected 50-tablet price is GH₵154 from Caplet's explicit 50-tablet listing; the cheaper ambiguous-unit quote is retained separately in provenance. An indexed older GH₵100 Valupak price was not substituted for the live listing. Aspirin's retailer text incorrectly also says “dilutes in water”; this was not copied to an enteric-coated product. Glucophage's retailer title typo “1000G” was corrected to the label-confirmed **1000mg**, without confusing it with XR/SR.

### Remaining evidence is now actionable, but not sellable

The queue contains **24 price observations across 17 unresolved variants**, including source URLs, dates, selling units and caveats. Examples:

- Artenate-60 artesunate injection: GH₵17; exact clean current kit photo and professional/diluent review still needed.
- Tobufen 400mg: GH₵0.42 **per tablet**; tablet outer-carton photo is tabletop, while another result is suspension. Neither was promoted as clean tablet art.
- Enamycin erythromycin 250mg/100 tablets: GH₵100; retailer uses a placeholder, not a product photograph.
- Zoxon ceftriaxone 1g: GH₵32/single vial; staged photo is only 177px wide and kit/route details need confirmation.
- Brown & Burk flucloxacillin 500mg/28 capsules: GH₵145; exact Ghana photo is tabletop, and a clean search result was another manufacturer.
- Hydrolyte ORS: GH₵58.72/25-sachet box with **Lemon selected**. Clean Plain image was not paired with that flavour's price. Older lemon art also differs from the live composition; obtain current same-flavour label. AlphaDelta's GH₵2.50 **per sachet** is a generic all-types quote with no product photo, not evidence for one named variant.
- Exeter ferrous sulphate 200mg/30 tablets: GH₵13.70; clean search result actually says **28**, while the exact 30-tablet retailer photo has a logo. No silent count substitution.
- Folic acid 5mg: GH₵20/UK 28-tablet pack at AlphaDelta, but no brand/photo; GH₵21.09/assorted UK pack at Prime has unconfirmed count; Ecl 500-tablet pack is a distinct variant. Do not price a Crescent 28 pack using the Ecl quote.
- Western magnesium trisilicate mixture 200ml: GH₵10; downloaded Care/Kent images are other brands.
- Zintab 20mg: GH₵2/strip is explicit at AlphaDelta, while GH₵20 at Country Medical has an unclear count. Stock image contradicts itself (“Cimetidine 20mg” on the front, zinc elsewhere) and was rejected. Elemental zinc/form/count require genuine supplier-pack confirmation.
- Bell's hydrogen peroxide **6%**/200ml: GH₵21.25; downloaded Care **3%** art was not substituted.
- Lavina hydrocortisone 1%/15g: GH₵11, out of stock; pink patterned photo does not visibly establish 1%/Lavina and is not clean final art.
- Acid-Free C-1000/30 tablets: GH₵514.90, sold out; staged exact-count image has an off-product official-store logo. A separate 50-count search result was rejected.
- Pedialyte variety 24 powder packets: GH₵460, **reserve/import**, estimated delivery 15–22 December 2026; not confirmed immediate Ghana stock.
- Zentel tablet: GH₵26, but title/body conflict (tablet versus suspension) and strength/count are missing; not applied to a 400mg single-tablet reference.

Shinepharm remains mandatory and unresolved: a second Ghana search still yielded manufacturer/export USD FOB offers with large minimum orders, not a Ghana retail price. No currency conversion or competing-brand price was fabricated.

Coverage now tracks 23 added, 11 existing, 5 alternatives, 4 partial, 4 duplicate, 47 needs-review, 2 outside medicine-first scope and 1 regulatory hold. These are **97 reconstructed tracking entries**, not an independently audited line numbering of the original request or proof of market-share coverage. The 61 queue variants include optional/out-of-scope and safety-hold items, not 61 approved products awaiting automatic import.

## Existing-data corrections

Retailer product titles frequently name an outer box while the displayed price is for an individual tablet, lozenge or strip. Corrected the selling-unit names/descriptions, not by multiplying a guessed pack price:

- `0004`: Advil GH₵8.55 per **2-tablet sachet**, not the 50-sachet outer box.
- `0006`: Benadryl cetirizine 10mg GH₵21.47 **per tablet**, not the 7-tablet outer box.
- `0007`: Teva loratadine GH₵1.60 **per tablet**, not a 30-tablet pack.
- `0011`: Beechams GH₵15.62 **per sachet**, not the 5-sachet outer box.
- `0013`: Strepsils GH₵6.81 **per lozenge**, not the box of 24.
- `0022`: Alka-Seltzer GH₵13.00 **per strip**; tablets per strip remain unverified.
- `0002`: clarified Panadol Actifast 10-tablet pack; `0023` Gaviscon's 24-tablet pack price rechecked.
- `0027`: Funbact A flagged conservatively for pharmacist review; unverified ingredient claims removed.
- `0113`: image review identified the **Luex** brand mark on Acidom; no OA&J attribution retained.

**42 of 68 prices** are marked `observed-retailer` (33 additions and 9 existing entries). The remaining **26 legacy prices were not rechecked** and are clearly labelled `legacy-not-rechecked` in provenance. No claim is made that all 68 prices are up to date.

## Image QA and limitations

Downloaded candidate images were visually reviewed, followed by a final review of the 68 selected product images and 11 staged reference images. Local files were decoded to check they are valid, not just non-empty downloads. The new assets were EXIF-oriented, composited onto white, proportionally resized and padded to 600 × 600; product artwork was not generated or repainted. A 600px canvas does not imply a 600px original: original dimensions are recorded in provenance.

Rejected candidates included unrelated products, camera placeholders, the wrong strengths/counts, Entramol suppositories presented as Entramol Plus, Gebediclo presented as Gebedol, unrelated Shinepharm brands, generic US prescription bottles and unrelated ORS scenes. Specifically:

- Lufart 20/120mg candidate showed a **10 × 24-tablet outer carton**, retailer watermark and expiry 07/2025. It was not installed as a current 24-tablet patient pack.
- A Metformin-Denk candidate showed a 2015 expiry. It was not used as a current-pack reference.
- Amlo-Denk 50-tablet photo was rejected for the 30-tablet source listing; selected image shows 30, while the configured price is **per tablet**.
- Actifed's retailer-watermarked candidate was replaced by a clean 12-tablet UK reference image. Price is from the Ghana retailer; local packaging revision remains unverified.
- Adult/child formulations and 5/10mg, 250/500mg, 200/400mg variants were not silently conflated.

There are still quality limitations: legacy photos include tabletop backgrounds, and some added photos (notably amoxicillin, doxycycline and losartan) have limited sharpness or are regional references. They are retained as identifiable references, not certified newest Ghana pack art. Several photos show outer boxes for per-unit prices; the product name/description must be read alongside the photo.

**No image is certified as the latest manufacturer packaging.** Every `packagingRevisionDate` is null. Download dates and web upload timestamps are not packaging revision dates. Image reuse permission is also unverified (`permission-not-verified`); obtain supplier/manufacturer-authorised images before public commercial redistribution. Product/reference photography does not establish authenticity, Ghana FDA registration or current local availability.

## Unfinished coverage and safety holds

The review queue is substantial: this pass does **not** establish coverage of most medicines sold in Ghana or a sales-based popularity ranking. Priority gaps include plain/generic pain medicines, ORS, iron/folate, several antibiotics, enalapril, additional topical products and the mandatory Shinepharm price. Metformin 500mg and 850mg are now added; immediate-release Glucophage 1000mg is an explicit branded metformin alternative. Low-cost generic 1000mg and Glucophage 500mg/850mg remain separate pending variants. Use `coverage.json` to inspect each tracked request and `supplier-review.csv` to obtain exact supplier quotes.

- Repeated ORS and aspirin requests share allocated SKUs; aspirin 75mg is now installed, but ORS is not marked complete. Verify WHO low-osmolarity formulation and reconstitution volume from the actual sachet. A Dannex outer-box price cannot be assigned to one sachet.
- Artesunate and artemether injections are distinct products. Injection selection includes concentration, vial/ampoule count and diluent kit, with professional administration review.
- Tramadol requires controlled/prescription procurement and dispensing review. Insulin requires exact type/concentration/device and cold-chain validation; there is no interchangeable generic “insulin” SKU.
- Ranitidine is on **regulatory hold**, not ordinary stock. Current Ghana authorisation/recall status must be checked; no Ghana-specific withdrawal assertion is made.
- Misoprostol, vitamin K injection and polio vaccine need explicit professional/local-regulatory review. Vitamin A capsules are not a polio-vaccine alias.
- Tentative baby powder/talc and medicated soap are recorded as outside the medicine-first scope, not silently treated as medicines.
- Nezeril/oxymetazoline is not a xylometazoline synonym. Saridon/Cafol ambiguity is not resolved by merging brand identities. Existing adult zinc picolinate is not paediatric zinc sulphate for diarrhoea.

Prescription flags on systemic antibiotics, antimalarials and chronic-disease additions are conservative. A `false` flag is **not** a legal OTC classification. A licensed local pharmacist must verify all classifications, ingredients, strengths, storage and approved suppliers. The starter is inventory reference data, not treatment or dosing guidance.

## Installation behaviour — important for existing shops

No installer, catalogue version or shop data migration was changed. The existing installer reads **only `products.json`**; the review queue and staged images are never installed.

- Fresh eligible pharmacy starter installs receive the expanded list, with existing defaults: stock 0, cost 0, active true and low-stock threshold 5. A null source cost is currently converted to 0 by the installer; it is not a verified procurement cost.
- Shops already marked with `settings.catalogVersions.pharmacy` **do not receive this expansion automatically**. Existing v1 install markers short-circuit the installer.
- Existing products and prices are not overwritten. These catalogue selling-unit corrections therefore do not silently rewrite live stock counts, prices or transaction history.
- Do not clear install markers or wipe a live shop to apply this update. An additive, version-aware update workflow with explicit selling-unit reconciliation would be a separate change; until then, existing shops should review/add the desired records manually using their normal inventory workflow.

## Verification

Run from the repository root:

```sh
node --test tests/unit/catalog*.test.ts tests/unit/pharmacy-catalog.test.ts
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/eslint app components lib
git diff --check
```

Final result: **21 tests passed**, TypeScript and ESLint passed, and `git diff --check` passed. All 79 local pharmacy images decoded successfully; all 44 newly curated WebP assets (33 installed + 11 staged) are 600 × 600. Node emitted the repository's existing module-type warning; no test failed.

Regression checks cover product validation, all catalogue image paths, a mocked install of the actual 68-product pharmacy payload, installer idempotency/non-overwrite behaviour, existing-shop short-circuiting, legacy pharmacy SKUs, selling units, conservative Rx flags, image/provenance hashes, the isolated null-price queue, all coverage links, second-pass SKU promotion, exact pack units, per-serving versus per-softgel quantities, sold-out references, rejected contradictory zinc artwork, structured price observations and the supplier worksheet. Image processing/storage are mocked in the installer test; no browser or physical-device install was exercised. No production build or Capacitor sync was run for this data-only change. These checks do not replace physical-pack, pricing, regulatory or licensing review.
