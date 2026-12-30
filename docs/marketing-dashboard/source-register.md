# Source register

## Selected source

- Dataset: UCI Bank Marketing, DOI `10.24432/C5K306`
- UCI page: <https://archive.ics.uci.edu/dataset/222/bank+marketing>
- Archive: <https://archive.ics.uci.edu/static/public/222/bank+marketing.zip>
- Selected file inside the nested archive: `bank-additional/bank-additional-full.csv`
- Published license: Creative Commons Attribution 4.0 International (CC BY 4.0)
- Citation: Moro, S., Rita, P., & Cortez, P. (2014). *Bank Marketing* [Dataset]. UCI Machine Learning Repository. <https://doi.org/10.24432/C5K306>
- Source row count: 41,188
- Archive SHA-256: `e0bf5f5de5b846e2f18e9d90606637267d46dfa260e0f17bb12e605db5efbeb4`
- CSV SHA-256: `74adfc578bf77a7ff4bb1ba4a9f8709d9e3c6907342959c2c8416847e0afb4d8`

## Provenance and handling

The build downloads the official archive over HTTPS, validates its checksum, reads the selected CSV in memory, then validates the CSV checksum and schema. A checksum mismatch stops the build for review. The original CSV is neither extracted to disk nor published. The public release contains aggregate JSON, a workbook of grouped values, quality counts, and source code without source rows.

## What the source represents

Each row is a phone-contact record for a bank term-deposit campaign. It is not a guaranteed unique person. The target `y` indicates whether the client subscribed to a term deposit. The source is historical; a month category is available, but each row has no full date/year pair. `unknown` values are retained as an explicit category.

The archive contains 12 rows that are identical across all source columns. They are retained because the dataset does not provide a customer ID that could establish whether these rows are true duplicate records. The source contains no advertising spend, impressions, clicks, revenue, CPC, CTR, CPM, or ROAS fields.
