# Feelsoft website prototype

Static bilingual wholesale catalogue. Run `npm start` and open `http://127.0.0.1:4177`. Run `npm test` for business and DOM integration checks. Runtime has no external JavaScript dependencies; images and fonts are served locally.

Local project folder: `C:\1\Bekerja\Wearology\feelsoft-site`. Run commands from this folder. Deployment archives are kept separately in `C:\1\Bekerja\Wearology\feelsoft-uploads`.

The main landing-page image is `dist/assets/hero.webp`. Replace this file to change the hero, then run `npm run sync:catalog` and refresh locally or republish the public site. The current supplied image is square (1254 × 1254) and contains PNG data; the local server detects its content type despite the `.webp` filename.

Jempol product photos are the eight user-supplied `dist/assets/jempol-*.jpg` files. `splitPhotos` and `splitPatterns` in `dist/core.js` map the files to variants and numbered pattern choices. Photos update with the selection; selected pattern numbers are retained in the WhatsApp draft. Keep the filenames to replace a photo, then run `npm run sync:catalog` and refresh the browser. Run `npm run sync:catalog` after changing mappings or adding pattern choices. The supplied files contain PNG data despite their `.jpg` names; the local server detects this and serves the correct image content type.

MK Casual, MK Mesh and MK Mini use six `dist/assets/mk-casual-*.jpg`, four `dist/assets/mk-mesh-*.jpg` and four `dist/assets/mk-mini-*.jpg` photos. Mini filenames are `mk-mini-putih.jpg`, `mk-mini-hitam.jpg`, `mk-mini-navy.jpg` and `mk-mini-abu-muda.jpg`. Each product in `dist/core.js` has an `image` path. The detail photo follows colour or mix selection, including links that preselect a colour. Homepage cards use Casual Black, Mesh Navy and Mini Black. Keep these filenames when replacing photos; run `npm run sync:catalog`, then refresh the local page or republish for the public site.

## Edit content

School socks have their own `dist/sekolah.html` detail page and custom pricing (`null` in `core.js`), based on specifications and order quantity. Prices display as "Harga custom" / "Custom pricing" in the catalogue, estimator, CSV and WhatsApp draft, with a request-a-quote action. No fixed school prices, sizes or colours have been confirmed. The school collection, detail page and price list use the supplied `dist/assets/kaus-kaki-sekolah.jpg` photo. Replace this file to update the image, keeping its filename. Run `npm run sync:catalog` after replacing a photo, then refresh locally or publish the updated files.

- `dist/index.html`: Indonesian content and page structure.
- `dist/content.js`: English content and runtime messages.
- `dist/core.js`: WhatsApp, products, IDR prices, conversion rate and order logic. Never substitute `0` for an unknown price; use `null`.
- `dist/catalog.js`: collection metadata, colour labels and indicative swatches.
- `dist/product.js` and `dist/catalog.css`: product detail interactions and responsive catalogue layouts.
- `scripts/sync-mk-catalog.mjs`: run `npm run sync:catalog` after catalogue changes; generates compact home cards, six detail pages, a separate price list and order options.
- `templates/pricelist-section.html`: source for the complete price table and estimator.
- `dist/styles.css`: responsive styling.
- `dist/references.html`: five researched reference websites and pending business data.
- `dist/assets/`: illustrative AI product imagery, supplied Feelsoft logo prepared with a transparent exterior, and Manrope font under OFL.

Confirmed: WhatsApp +62 821-7000-2960; Penjaringan, North Jakarta; children's socks IDR 26,000 per dozen; domestic and worldwide delivery. SKM split-toe prices per dozen: plain cream/black S 41,000, M 42,000, L 44,000 IDR; sole style (Telapak) S 42,000, M 43,000, L 44,000 IDR; patterned S 43,000, M 44,000, L 46,000 IDR. Lengths: S 26-28 cm, M 34-36 cm, L 40 cm. Variant and size selections are carried through the table, estimator, CSV and WhatsApp draft. All quantities use dozens. The form prepares a WhatsApp draft and does not send or finalize orders automatically.

USD values are indicative conversions using Bank Indonesia JISDOR 18,278 IDR/USD dated 2026-11-20. Update `config` with an approved rate or replace with approved export prices before public launch. There is no live exchange-rate API. The customer-visible rate disclosure and reference page must be updated alongside the config.

The supplied Feelsoft logo is installed. The exterior white background was removed with the built-in imagegen tool while preserving the brand artwork. Casual, Mesh, Mini, Jempol, school and kids collections use supplied images. The kids collection image was replaced on 1 Dec 2026 at `dist/assets/kids.webp`; the file contains a 1254 x 1254 PNG, and its reference includes a cache revision. Both supplied price lists, SKM and Algojaya, are implemented. Obtain actual product photographs, material and size details, availability, and order terms from Tria. Do not reuse other manufacturers' claims, images, testimonials or certifications. The thirteen customer pages are indexable on https://feelsoftmanufacturing.com/. The internal research page `references.html` remains `noindex`; Sites access is public.

Algojaya prices per dozen: all six MK Casual options (Mix Cokelat, Mix, Hitam, Navy, Abu Tua, Abu Muda) are IDR 25,500. MK Mesh Navy, Hitam and Abu Muda are IDR 26,000; Putih is IDR 26,500. MK Mini Putih is IDR 26,500; Hitam, Navy and Abu Muda are IDR 26,000. MK sizes were not supplied and are not inferred from the split-toe range. English WhatsApp drafts include the original Indonesian catalogue name to keep orders identifiable. The downloadable price list contains 30 priced entries: 14 MK, 15 SKM size/variant combinations, and 1 kids' entry.

The landing page shows one card per collection. Casual, Mesh and Mini detail pages offer their own colour choices; Jempol offers five colour/style choices (plain cream, plain black, cream with black soles, white with black soles, and patterned) and sizes S/M/L with supplied lengths. The full 30-entry price list, estimator and CSV export are on `pricelist.html`. Selection, quantity, language and WhatsApp order details stay synchronized; colour samples remain indicative, and product availability is confirmed with the team.

Visual browser QA was unavailable in the execution environment. Automated DOM tests are not a substitute for checking responsive layout in a real browser.

The initial prototype used generated product images, and the supplied logo was prepared using the built-in imagegen tool; the original prompts remain in `asset-prompts.json`. Current collection images have since been replaced with the supplied assets.

## Search visibility

`scripts/sync-seo.mjs` maintains the canonical production URLs, unique Indonesian/English titles and descriptions, Open Graph metadata, structured data, `robots.txt`, and `sitemap.xml`. It runs at the end of `npm run sync:catalog`; `node scripts/sync-seo.mjs` updates SEO alone. The sitemap includes thirteen customer pages: the homepage, six collection detail pages, the price list, About, the collection guide, ordering and shipping, FAQ, and Contact. Variant and language query URLs share their base page canonical; there are no separate statically rendered English pages yet.

For Google Search Console, add the URL-prefix property `https://feelsoftmanufacturing.com/`. Put its exact Google HTML verification meta tag in the head of `dist/index.html`, republish, then verify in Search Console. The SEO generator preserves that tag on the homepage. Submit `https://feelsoftmanufacturing.com/sitemap.xml` and request homepage indexing after verification. Do not remove the verification tag later. Technical SEO readiness does not itself mean Search Console is verified or that Google has indexed the site.


## Information pages

`scripts/sync-information.mjs` supplies the bilingual content for `about.html`, `panduan-kaus-kaki.html`, `pemesanan-pengiriman.html`, `faq.html` and `kontak.html`. `npm run sync:catalog` rebuilds these pages before updating SEO. Indonesian copy is present directly in the HTML, with English copy in `data-copy-en` attributes handled by `app.js`. Layout rules are in `dist/information.css`.

Header, footer, home-section links and product help links are maintained by `updateInformationLinks`. Keep business claims limited to confirmed facts. Location remains in the footer. Minimum quantities, material composition, payment arrangements and delivery timing are confirmed with the team; do not invent fixed policies. FAQ content is provided for shoppers without a promise of FAQ rich results. The existing Google verification tag must remain in the homepage head.

Confirmed collection styles: MK Casual socks feature designs (bergambar); MK Mesh socks are plain; MK Mini socks are plain with a shorter cut than MK Mesh. These distinctions are reflected in the homepage cards, product descriptions, About, guide, FAQ and SEO metadata in both languages.

## Image delivery and consultation links

Original uploads keep their existing filenames in `dist/assets/`. `npm run sync:catalog` now also generates genuine WebP variants (160, 480, 800 and up to 1254 pixels) in `dist/assets/optimized/`, with content hashes for cache refresh. Do not replace generated files: replace the original and rerun the command. `npm run optimize:images` can refresh only image variants and responsive HTML. `dist/image-manifest.js` records the source mapping. The original image remains a fallback; responsive browsers load a suitable optimized version. Sharp is used only during generation, not at runtime.

Price-list photos reserve a 52 x 52 pixel slot in both HTML and CSS, with `object-fit: contain`. The optimizer must retain these display dimensions instead of replacing them with the original photo dimensions; responsive candidates stay sized for thumbnails.

General contact links and shipping inquiries open context-specific WhatsApp drafts without a preselected product or quantity. Product ordering still uses its existing confirmation form. `scripts/product-information.mjs` renders confirmed product facts and clearly separates information requiring confirmation; do not invent materials, sizes, minimum quantities or preparation times. Product specification links retain the selected colour, split-toe variant, size and pattern.

## Presentation layer

`dist/ui.css` contains the shared visual refinements for navigation, the homepage, product detail pages and information pages. `scripts/sync-presentation.mjs` adds the collection shortcuts, consistent photo cards and the mobile order summary; it runs during `npm run sync:catalog`. The mobile action uses the existing product order form and follows its selection, total, language and validation. Keep all WhatsApp buttons green and location information in the footer.

## Homepage motion

The homepage takes directional inspiration from https://www.itsoffbrand.com/: oversized typography, scroll-linked scenes and an editorial collection showcase. No reference-site artwork or code is reused. `scripts/sync-motion.mjs` adds the homepage scenes after the presentation generator; `dist/motion.js` and `dist/motion.css` provide the interaction. Desktop pointer devices use a pinned horizontal MK collection rail; smaller and touch screens use a native swipe row with direct category buttons. All six catalogue links, real photos, prices and product pages remain available in the static fallback.

Lenis 1.3.30 is served locally from `dist/vendor/` with its MIT license. It is loaded only for desktop smooth scrolling. Operating-system reduced-motion preferences and the visible animation toggle disable the motion and restore the grid; the toggle preference is stored on the visitor's device. Keyboard navigation, language changes, deep links and order dialogs remain supported. Run `npm run sync:catalog` after source image or generated-page changes, then `npm test`. Browser rendering and the subjective scroll feel still require a real desktop/mobile review; the available environment cannot perform that visual check.

The expressive homepage pass enlarges the hero typography and stages the original hero image over a typographic backdrop. The brand section opens across the screen and its three actual MK photos fan out with scroll; each links to the corresponding collection. The horizontal showcase adds counter-moving image/type layers, and the navy closing section fills a large Feelsoft wordmark with scroll. These scenes share the same pause and system-motion settings; without motion the photo fan becomes a normal three-column gallery. New scene images are generated from the existing catalogue image paths, so replacing the original product photos and running the catalogue generator updates them as well.

## Search topic mapping

The supplied keyword list is a content brief, not verified search-volume data. Homepage and About target manufacturer/wholesale searches; Casual targets socks with designs, Mesh plain black/white socks, Mini shorter plain socks, and the other product pages their confirmed split-toe, kids and custom-school ranges. `scripts/search-content.mjs` adds visible, bilingual buying guidance to About, the collection guide and FAQ through `updateInformationLinks`. `scripts/product-information.mjs` supplies the per-collection explanations and contextual links. All content is emitted as static HTML and survives `npm run sync:catalog`; the guide anchors are used by product-page links.

Men's/women's sizing, choosing materials and comparing affordable wholesale stock are buying questions, not new products or certified performance claims. School colour/design references are enquiry requirements, with availability confirmed by the team. Do not add unsupported sports, baby, antibacterial, anti-slip, bamboo, lace or invisible-sock claims, competitor brands, a hidden keyword list, or a meta-keywords tag. Preserve the approved hero slogan, actual product names, prices, dozen units and location in the footer. No ranking or search-volume guarantee is made.

Content approach: Google's [people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [descriptive title guidance](https://developers.google.com/search/docs/appearance/title-link). Track the resulting search queries and impressions in Google Search Console after recrawling; publishing content alone does not confirm ranking changes.

The owner confirmed that Feelsoft socks are very soft and wants this brand impression conveyed naturally through descriptions, rather than literal name-based slogans or photo retouching. Softness is integrated into the homepage, collection summaries and About copy in Indonesian and English. This confirmation does not establish a particular fibre composition, certification or comparative softness ranking; material details still require confirmation. The approved main hero slogan and original product photographs remain in place.
