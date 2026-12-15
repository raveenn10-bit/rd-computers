# RD Computers — SEO setup & maintenance

## How it works (automatic)
- `src/lib/product-seo.ts` is the single SEO engine. Product pages, `sitemap.xml` and `feed.xml` all read the live admin catalogue (Cloudflare) on each request, so price, stock, image, spec and hide/delete changes in the Admin Panel reach Google with no redeploy.
- Product pages are server-rendered: title, price, stock, specs, images and Product JSON-LD are in the HTML.
- Product JSON-LD: `@id`, name, description, images (deduplicated, absolute), brand, sku, model/mpn (from the "Model" spec row), condition, specs as `additionalProperty`, and an `Offer` (LKR price, availability, condition, seller).
- Products with no published price get no `Offer` (Google would flag them as invalid).
- No ratings, reviews, GTINs, shipping or return details are output. Add them only when they are real and visible on the site.

## URLs
- Sitemap: https://www.rdcomputers.lk/sitemap.xml
- Robots: https://www.rdcomputers.lk/robots.txt
- Merchant feed: https://www.rdcomputers.lk/feed.xml
- Canonical host is `https://www.rdcomputers.lk` (Vercel redirects the apex `rdcomputers.lk` to www with a 308).

## Keep the data good (most important)
- Set **stock status** for every product in Admin. "Ask for Availability" is sent to Google as LimitedAvailability and is **left out of the Merchant feed**.
- Publish a **price** for every product you want to show with a price in Google.
- Upload real, large product photos (at least 800 px, white or plain background).
- Fill in the **Model** spec row so it is used as the MPN.

## Google Search Console (manual)
1. Open https://search.google.com/search-console and add a **Domain** property for `rdcomputers.lk` (DNS TXT verification). The existing HTML verification in `layout.tsx` is kept.
2. Go to Sitemaps and submit `sitemap.xml`.
3. Use URL Inspection on 2–3 product URLs, then **Request indexing**.
4. Check **Shopping → Product snippets** and **Merchant listings** weekly. Fix any errors and click **Validate fix**.
5. Test any product URL at https://search.google.com/test/rich-results
- Do not use the Indexing API for product pages.

## Google Merchant Center (manual, free listings only)
1. Create an account at https://merchants.google.com with Country: Sri Lanka, currency LKR. Check there that free listings are offered for Sri Lanka.
2. Verify and claim `rdcomputers.lk` (it can use the Search Console link).
3. Add business info, a contact phone and the return policy (only the shop's real policy).
4. Set up shipping in Merchant Center itself (real rates only).
5. Products → Add products → **Scheduled fetch** → `https://www.rdcomputers.lk/feed.xml`, daily.
6. Do not turn on paid Shopping ads unless the owner approves.

## Rollback
`git revert <commit>` on `main` and push; Vercel redeploys the previous version. Or use **Instant Rollback** in the Vercel dashboard.
