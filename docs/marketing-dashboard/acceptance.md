# Dashboard implementation acceptance

## Dataset and pipeline

- [x] Downloaded the official UCI archive over HTTPS and verified archive and CSV SHA-256.
- [x] Read the full `bank-additional-full.csv` file (41,188 rows) without saving raw rows to disk.
- [x] Generated all 33 month/contact aggregate scopes and set `manifest.status` to `ready` only after release files were complete.
- [x] Produced aggregate JSON, a multi-sheet Excel workbook, a source-code ZIP, and quality/provenance metadata.
- [x] Kept all 12 identical full-field rows and every `unknown` category; disclosed source limits.
- [x] Added Python tests for filter scope, rate denominator, zero-row/null rates, reconciliation, real-source totals, and absence of raw rows from public exports.

## Dashboard

- [x] Replaced the prior GA4 shell with a separate light BI application design, independent of the portfolio theme.
- [x] Added the four report areas: overview, segment analysis, aggregate tables, and Python workflow.
- [x] Added month/contact filters, VI/EN, history/hash aliases, and the workbook/source downloads.
- [x] Added a ResizeObserver + `visualViewport` layout measurement; narrow/short regions split content into readable report screens and table pages.
- [x] Preserved browser zoom and pinch zoom; the application does not apply whole-dashboard scaling.
- [x] Verified viewport and report-region bounds at 390×667, 390×844, 768×1024, 1366×768, 1440×900, 1920×1080, and 844×390 short landscape; the document root has no outer scroll at any tested size.
- [x] Tested responsive behavior at CSS viewport sizes equivalent to 80%, 100%, 125%, 150%, and 200% zoom from a 1440×900 viewport; the report reflows and the document remains within the viewport.
- [x] Lint, production build, Python checks/tests, route availability, filter and locale interactions, tab/hash navigation, and Excel download pass.

## Browser verification notes

- Visually reviewed screenshots at 390×667 and 844×390. Both show readable report content and controls with no document-level overflow. The report panel stays within the measured viewport region; shorter layouts split reports into pages.
- The Orca browser command changes viewport dimensions and device scale factor, but does not control the browser's own zoom UI. The 80%–200% checks therefore use the corresponding CSS viewport dimensions (1800×1125, 1440×900, 1152×720, 960×600, and 720×450). Direct browser zoom and pinch-zoom gestures were not independently exercised. The implementation listens to `visualViewport.resize`, `window.resize`, and `ResizeObserver` changes.
- Direct route checks returned HTTP 200 for `/`, `/dashboard-demo`, `/seo-growth`, and `/google-ads-case-study`. The legacy `?period=2020-11&device=mobile#methodology` URL opens the automation view and drops unsupported legacy query values after dashboard navigation.
- A fresh preview tab loaded the dashboard without browser console errors after the final production build.

## Final release QA (2026-12-30)

- [x] Confirmed the approved homepage has seven full-page slides: home, about, experience, skills, projects, ad screenshots, and education. The separate legacy routes remain available.
- [x] Confirmed long portfolio content scrolls inside its active slide and only advances to the next slide at the scroll boundary. Verified with an actual mouse wheel on the experience slide at 390×667.
- [x] Confirmed section hash navigation and browser Back restore the prior slide.
- [x] Confirmed the education date is visible at 390×667 and the VI/EN menu switches copy.
- [x] Confirmed the contact form opens from the menu as a modal and from the legacy `/#contact` anchor. Empty-form validation was exercised; no message was sent to an email or Telegram destination.
- [x] Confirmed the CV link points to `/Nguyen_Hoang_Nam_CV_English.pdf`. Dashboard workbook and source ZIP returned HTTP 200 with XLSX and ZIP content types.
- [x] Confirmed the dashboard Automation view exposes the public UCI source, provenance hashes, workbook/source download, and the stated source limitations.
- [x] Confirmed browser console was clear and the requests captured during the route/interaction pass succeeded.

The checks above verify the implemented behavior at the listed CSS viewport sizes. Browser-native zoom and pinch zoom were not directly driven by Orca; the dashboard responds to `visualViewport`, window resize, and measured container changes. The contact form was not submitted to external services, and no live email/Telegram configuration was available for this QA pass.
