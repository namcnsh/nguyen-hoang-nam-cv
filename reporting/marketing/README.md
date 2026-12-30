# Marketing campaign report automation

This Python pipeline downloads the official UCI Bank Marketing archive, verifies the archive and CSV SHA-256 checksums, reads `bank-additional-full.csv`, and creates aggregate JSON scopes, an Excel workbook, and a source-code bundle. It never publishes row-level contact or demographic data.

## Rebuild

```bash
python3.12 -m venv .venv-marketing
./.venv-marketing/bin/python -m pip install -r reporting/marketing/requirements.lock
./.venv-marketing/bin/python -m reporting.marketing build
./.venv-marketing/bin/python -m reporting.marketing check
```

The raw archive is read in memory and is not saved into the repository. A source checksum change stops the build for review. The manifest is replaced only after all files in the new release are complete. Prior releases are retained.

## Source and limits

Moro, S., Rita, P., & Cortez, P. (2014). *Bank Marketing* [Dataset]. UCI Machine Learning Repository. DOI: <https://doi.org/10.24432/C5K306>. UCI lists the dataset under CC BY 4.0: <https://archive.ics.uci.edu/dataset/222/bank+marketing>.

Each row is a phone-contact record, not a proven unique person. `y=yes` means the client subscribed to a term deposit. Month is categorical and has no full per-row date/year. Unknown category values are retained. The 12 identical full-field rows are retained because no customer identifier establishes whether they are duplicates. The source has no ad cost, impressions, clicks, revenue, CPC, CTR, CPM or ROAS.
