# RD Computers – migration dataset

Extracted 2026-11-30 from the live WordPress + WooCommerce site (rdcomputers.lk) via the public
WooCommerce Store API and WP REST API. Regenerate with `python3 scripts/build_dataset.py .`.

| File | Contents |
|---|---|
| products.json / products.csv | 10 published products: prices (regular + sale), specs, warranty, images, source URL, data issues |
| categories.json | 44 categories: 11 from the live menu + 33 added at client request (merged, no duplicates); aliases + cross-listings |
| brands.json | ASUS, CANON, DELL, EPSON, GAMDIAS, HP |
| company.json | Contact details, hours, payment methods, 3% online fee, with the source of each value |
| pages.json | Pages + 4 blog posts (metadata only) |
| promotions.json | Sale prices, bundles (free backpack/mouse), homepage banners |
| testimonials.json | None exist on the live site |
| seo.json | Product titles/descriptions and live-site SEO findings |
| url-redirects.json | 301 map used by next.config.ts |
| extraction-report.json | Totals, feature inventory, missing data, per-product data-quality issues |

Images are referenced from the live media library. Run `npm run images:download` once (with
internet access) before the domain stops serving WordPress, then commit the results.
