# SEO case study data pipeline

This standard-library-only Python pipeline reads selected local GA4 CSV exports and writes an anonymized aggregate JSON file consumed by the Next.js case study.

## Rebuild

Keep the original exports in the ignored local directory `data seo/`, then run from the repository root:

```bash
python3 -m reporting.seo --input-dir "data seo" --output utils/seo-case-study-data.json
```

The command reads 13 reports: two full-period channel reports, five monthly channel reports, two organic-filtered landing-page reports, two organic-filtered device reports, one organic-filtered event report, and one GA4-linked Search Console query report. It does not edit GA4 or write to the source CSVs.

The public JSON contains only aggregate metrics and fixed topic labels. It does not contain raw query strings, landing-page paths, report metadata comments, account/property identifiers, or source filenames. The builder refuses to write a payload containing a URL/domain-like string. Output ordering and formatting are deterministic.

Run its checks with:

```bash
python3 -m unittest discover -s reporting/seo/tests -v
```

See `docs/seo-case-study/source-register.md` and `docs/seo-case-study/metric-definitions.md` for lineage and calculation rules.
