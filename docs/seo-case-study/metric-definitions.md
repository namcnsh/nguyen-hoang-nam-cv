# SEO case study metric definitions

## Session-channel comparison

| Metric | Baseline | Project | Calculation / scope |
|---|---:|---:|---|
| Organic Search sessions | 82,407 | 104,489 | The Organic Search row from the full-period session-channel exports |
| Engaged sessions | 41,877 | 41,057 | Same channel rows and periods |
| Engagement rate | 50.82% | 39.29% | Exported rate; change shown in percentage points |
| Average engagement time/session | 71.71 sec | 68.79 sec | Exported average; displayed to two decimals |

The session change is +22,082 / 82,407 = **+26.80%**. Engaged sessions changed by **−1.96%**. Engagement rate changed by **−11.52 percentage points**. Average engagement time changed by **−2.92 seconds**. These are descriptive comparisons between two equal-length windows, not causal attribution to the work.

## Monthly trend

Monthly figures come from five separate Organic Search channel exports, not a split of the full-period report.

| Month | Sessions | Engaged sessions | Engagement rate | Average engagement sec/session |
|---|---:|---:|---:|---:|
| Aug 2025 | 13,092 | 5,225 | 39.91% | 71.69 |
| Sep 2025 | 15,471 | 6,272 | 40.54% | 69.39 |
| Oct 2025 | 18,148 | 7,303 | 40.24% | 70.92 |
| Nov 2025 | 26,142 | 10,337 | 39.54% | 68.06 |
| Dec 2025 | 32,284 | 11,998 | 37.16% | 65.34 |

August and December are both 31 days; sessions changed by **+146.59%** between those two monthly exports. Month-to-month totals are not daily-normalized.

The sums of separate monthly exports do not exactly match the full-period report. The pipeline retains each export's scope and does not substitute monthly sums for full-period headline values.

## Landing-page groups

The pipeline reads the path only for these fixed rules, in priority order:

1. `forecast-content`: path begins `/tu-vi-`.
2. `gold-gifts`: path contains `qua-tang` or `ma-vang`.
3. `unassigned`: path is an exported `(not set)` / equivalent empty-assignment label.
4. `other`: all remaining paths.

| Group | Baseline sessions | Baseline share | Project sessions | Project share | Change |
|---|---:|---:|---:|---:|---:|
| Astrology content | 63,873 | 78.21% | 91,192 | 86.27% | +42.77% |
| Gift / gold-plated URL slugs | 11,342 | 13.89% | 1,783 | 1.69% | −84.28% |
| Unassigned slug | 1,626 | 1.99% | 2,310 | 2.19% | +42.07% |
| Other slugs | 4,825 | 5.91% | 10,420 | 9.86% | +115.96% |

Baseline shares use 81,666 sessions across 501 rows in that landing-page export. Project shares use 105,705 sessions across 478 rows in the project export. Those totals differ from the channel report totals (82,407 and 104,489), so the denominator is stated next to the visualization. A slug group is not a verified product, sales, or conversion cohort.

## GA4-linked Search Console query report

The report contains 12,801 query rows, 42,498 clicks and 858,698 impressions. CTR is calculated as total clicks divided by total impressions (4.95%). Average position is impression-weighted (6.43). Only the project-period export is available; no baseline improvement claim is made.

Topic groups use normalized query text in memory and are serialized only as aggregate labels:

| Group rule | Query rows | Clicks | Impressions |
|---|---:|---:|---:|
| Contains `qua tang` | 96 | 11 | 16,584 |
| Contains `ma vang` and `tranh` | 84 | 22 | 124,090 |
| Contains `ma vang` and `tuong` | 14 | 10 | 28,812 |
| Contains `ma vang` otherwise | 129 | 33 | 48,792 |

Together these groups have **323 rows and 76 clicks**. Raw queries are omitted to protect the business identity. The query report and GA4-linked page report totals are not joined or reconciled.

## Devices and events

- Device category uses **active users**, not sessions. The report-specific rows are not summed into a unique-user total.
- `form_start` recorded **181 events** from **127 users** in the project-period organic event export. It is a form-start signal, not a completed submission or confirmed lead.
- The exported event-name table has no `form_submit`, `generate_lead`, or `purchase` row. This means those events were absent from that export; it does not prove there were no business conversions outside the measured GA4 events.
- The export does not include CRM, revenue, advertising spend, keyword rank tracking, crawl/index coverage, or Core Web Vitals evidence.
