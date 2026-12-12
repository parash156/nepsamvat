# SAMVAT — Nepali Calendar

Next.js 15 / React 19 static-export Nepali calendar and date-conversion website.

## Included
- SAMVAT home, Bikram Sambat calendar, BS ↔ AD converter, Nepal clock and date tools
- Responsive English/Nepali interface, light/dark theme and PWA assets
- Festivals tab with 2083 Nepal Rastra Bank list, search and filters
- Holiday year selector for 2082, 2083 and 2084
- Year archive routes: `/holidays/2082/`, `/holidays/2083/`, `/holidays/2084/`
- SEO metadata, canonical URLs, Open Graph/Twitter metadata, WebApplication JSON-LD
- Generated `/robots.txt` and `/sitemap.xml`
- Browser-local private important dates

## Requirements
- Node.js >= 22.12.0
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production static export
```bash
npm run build
```
The static site is exported by Next.js to `out/`.

## SEO deployment checklist
1. Deploy the `out/` folder to the host while preserving the route directories.
2. Confirm `https://bspatro.bparash.com.np/robots.txt` and `/sitemap.xml` load.
3. Add `https://bspatro.bparash.com.np/` to Google Search Console and submit `/sitemap.xml`.
4. Verify the canonical domain and HTTPS are configured at the hosting/DNS layer.
5. Test key URLs with Search Console URL Inspection after deployment.

## Holiday source and data coverage
- 2083 interactive list: Nepal Rastra Bank's 2083 banking holiday PDF. This is not a replacement for the Government of Nepal public-holiday notice.
- 2083 government notice: https://moha.gov.np/en/page/government-and-public-holidays-in-2083
- 2082 government notice: https://www.moha.gov.np/en/post/government-and-public-holidays-in-2082-2
- 2084: no official annual notice was found in the sources checked for this release; the year page clearly marks the dates as not yet announced.

The 2082 archive page links to the official notice but does not yet reproduce its full list inside SAMVAT. Do not treat the 2083 data as valid for 2082 or 2084. Transcribe each year only from its own official notice and preserve regional/group-specific conditions.

## Notes
- `.next`, `node_modules`, and build caches are excluded.
- The SEO routes are statically generated for years 2082–2084.
- SEO improvements help discovery but do not guarantee ranking or indexing. Submit the sitemap and monitor Search Console after deployment.
