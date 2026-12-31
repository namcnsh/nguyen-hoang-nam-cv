# SEO case study source register

## Scope

- Project reporting period: 1 August–31 December 2025.
- Comparison period: 1 March–31 July 2025.
- The two full-period windows are both 153 days.
- Export creation date and report timezone are not verified. The selected date ranges do not prove complete daily coverage.
- The project is presented without its business name, domain, raw landing-page paths, or raw query strings.
- GA4 was used in read-only mode while preparing this case study; no property/report configuration was changed.

## Inputs used by `reporting/seo`

| Input report | Period | Filter / dimension used | Public use |
|---|---|---|---|
| Session channel group | 1 Mar–31 Jul 2025 | Organic Search row; sessions, engaged sessions, engagement rate, average engagement time/session | Full-period baseline |
| Session channel group | 1 Aug–31 Dec 2025 | Organic Search row; same metrics | Full-period project comparison |
| Monthly session channel group | Aug, Sep, Oct, Nov, Dec 2025 | Organic Search row; same metrics | Monthly trend |
| Landing pages | 1 Mar–31 Jul 2025 | Organic-filtered export; path used only for fixed slug grouping; sessions | Baseline content mix |
| Landing pages | 1 Aug–31 Dec 2025 | Organic-filtered export; same grouping and metric | Project content mix |
| Device category | 1 Mar–31 Jul 2025 | Organic-filtered report; active users | Device comparison |
| Device category | 1 Aug–31 Dec 2025 | Organic-filtered report; active users | Device comparison |
| Event name | 1 Aug–31 Dec 2025 | Organic-filtered event export; `form_start` count and users | Measurement example and limitation |
| Google Search queries linked in GA4 | 1 Aug–31 Dec 2025 | Query count, clicks, impressions, CTR derived from totals, impression-weighted average position; fixed topic groups | One-period search visibility snapshot |

The local builder expects 13 CSV exports in total. It reads BOM-prefixed UTF-8 and skips the export's leading comment lines. It validates required fields and non-negative finite numeric values before writing the generated file.

## Excluded inputs

- The unfiltered landing-page export is not used to label organic landing-page results.
- Source/medium, all-events, and additional all-channel exports are not needed for the public metrics.
- The GA4-linked landing-page-plus-query report is not used in public metrics. Its aggregate differs from the query report and it has no demonstrated query-to-page join key; the two report scopes are not combined.
- Query strings and paths are used in memory only to assign a broad topic group. The builder discards them before serialization.

## Privacy and retention

- Raw source CSVs stay in the local `data seo/` directory, which is excluded by `.gitignore`.
- Only `utils/seo-case-study-data.json` is intended for version control and the website build.
- The generated file contains aggregate counts and fixed labels, not raw dimensions or source metadata.
- Do not add a CSV export, source URL, property name, business name, or unredacted report screenshot to the repository.

## Platform references

- [GA4 events: form interactions and event names](https://support.google.com/analytics/answer/9234069)
- [Search Console reports in GA4](https://support.google.com/analytics/answer/13682863)
- [Search Console queries report in GA4](https://support.google.com/analytics/answer/13682862)

These references define platform report/event behavior. They do not verify this property's event configuration, date coverage, timezone, or business conversions.
