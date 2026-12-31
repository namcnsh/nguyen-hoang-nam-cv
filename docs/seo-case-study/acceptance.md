# SEO case study acceptance

## Content and evidence

- [x] **SEO-01** The home project card names the gold-plated gift SEO project and its August–December 2025 period.
- [x] **SEO-02** The home card presents the five project work areas and links to the results and work-scope screens.
- [x] **SEO-03** The overview shows Organic Search sessions and growth, the August-to-December session change, and project-period Google Search clicks and impressions.
- [x] **SEO-04** The monthly trend uses the five monthly Organic Search reports and provides an accessible data table.
- [x] **SEO-05** The work-scope screen describes the five areas the portfolio owner confirmed: Technical SEO, GA4/GSC analysis, keyword research, content-gap analysis, and performance tracking.
- [x] **SEO-06** The mobile-audience screen compares active users for mobile across the two reporting periods.
- [x] **SEO-07** The Google Search screen shows project-period clicks, impressions, CTR, weighted average position, and grouped topic visibility.
- [x] **SEO-08** The landing-page screen presents the astrology-content group sessions and share for both periods.
- [x] **SEO-09** The final screen identifies the GA4 and linked Google Search Console reports used in the case study.
- [x] **SEO-10** Public data, source docs, and built HTML contain no source account/property identifier, business brand, domain, or raw URL/query dimension.

## App behavior and responsive review

- [x] **SEO-11** Seven SEO screens render in VI and EN; the existing six anchors stay valid and `#sources` is added. Chromium navigation captured all seven section hashes in both locales.
- [x] **SEO-12** FullPageShell slide transition remains intact; long screens scroll internally before the next slide; keyboard and browser history/hash navigation work. PageDown and wheel input scroll long content first and advance at its end; an upward touch swipe at the end advances; browser back returns from `#sources` to `#content`.
- [x] **SEO-13** The revised screen layout was checked at 390×844, 768×1024, 1366×768, and 1920×1080; no page or slide has horizontal overflow, and long screens remain vertically scrollable within their section.
- [x] **SEO-14** `python3 -m unittest discover -s reporting/seo/tests -v`, `npm run lint`, and `npm run build` pass.
- [x] **SEO-15** Chromium browser and HTTP smoke checks cover `/`, `/seo-growth`, `/dashboard-demo`, and `/google-ads-case-study`; no external contact form is submitted and no production deployment is performed.

## Evidence notes

- The generated aggregate JSON was checked for raw URL/query fields and sensitive business/property labels; none were found. The private CSV directory is ignored by Git.
- For this copy/layout revision, browser measurements at four viewport sizes found no horizontal overflow across the seven slides. The trend, work-scope, and sources screens retain vertical scrolling where content exceeds the viewport.
- All four routes returned HTTP 200 on the local preview at port 3002. Chromium launched an isolated browser profile for route, section navigation, scroll, and responsive checks; it was closed after each run.
- After the latest copy and layout changes, `npm run lint` and `npm run build` pass. The current local preview serves the revised SEO case study.
