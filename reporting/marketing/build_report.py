from __future__ import annotations

import hashlib
import io
import json
import os
import shutil
import tempfile
import urllib.request
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

SOURCE_URL = "https://archive.ics.uci.edu/static/public/222/bank+marketing.zip"
SOURCE_PAGE = "https://archive.ics.uci.edu/dataset/222/bank+marketing"
SOURCE_DOI = "10.24432/C5K306"
SOURCE_SHA256 = "e0bf5f5de5b846e2f18e9d90606637267d46dfa260e0f17bb12e605db5efbeb4"
CSV_SHA256 = "74adfc578bf77a7ff4bb1ba4a9f8709d9e3c6907342959c2c8416847e0afb4d8"
EXPECTED_ROWS = 41_188
MONTHS = ("mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")
CONTACTS = ("cellular", "telephone")
REQUIRED_COLUMNS = {"age", "job", "education", "contact", "month", "campaign", "poutcome", "y"}


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def fetch_dataset() -> tuple[pd.DataFrame, str, str, str]:
    request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "portfolio-marketing-report/1.0"})
    with urllib.request.urlopen(request, timeout=45) as response:
        archive_bytes = response.read()
    archive_hash = sha256(archive_bytes)
    if archive_hash != SOURCE_SHA256:
        raise ValueError(f"UCI archive checksum changed; expected {SOURCE_SHA256}, received {archive_hash}. Review the source before rebuilding.")

    with zipfile.ZipFile(io.BytesIO(archive_bytes)) as outer:
        nested = outer.read("bank-additional.zip")
    with zipfile.ZipFile(io.BytesIO(nested)) as inner:
        csv_bytes = inner.read("bank-additional/bank-additional-full.csv")
        names_bytes = inner.read("bank-additional/bank-additional-names.txt")
    csv_hash = sha256(csv_bytes)
    if csv_hash != CSV_SHA256:
        raise ValueError(f"UCI CSV checksum changed; expected {CSV_SHA256}, received {csv_hash}. Review the source before rebuilding.")

    frame = pd.read_csv(io.BytesIO(csv_bytes), sep=";", dtype={"age": "int64", "campaign": "int64"})
    missing = REQUIRED_COLUMNS - set(frame.columns)
    if missing or len(frame) != EXPECTED_ROWS:
        raise ValueError(f"Unexpected source schema or row count; rows={len(frame)}, missing={sorted(missing)}")
    if not set(frame["month"].unique()).issubset(MONTHS) or not set(frame["contact"].unique()).issubset(CONTACTS):
        raise ValueError("Unexpected month or contact categories in the UCI source.")
    return frame, archive_hash, csv_hash, names_bytes.decode("utf-8", errors="replace")


def _rows(grouped: pd.DataFrame, key: str) -> list[dict[str, Any]]:
    result = []
    for label, row in grouped.iterrows():
        records = int(row["records"])
        subscribed = int(row["subscribed"])
        result.append({
            key: str(label),
            "records": records,
            "subscribed": subscribed,
            "not_subscribed": records - subscribed,
            "conversion_rate": subscribed / records if records else None,
            "avg_campaign_contacts": float(row["avg_campaign_contacts"]),
        })
    return result


def aggregate(frame: pd.DataFrame, month: str = "all", contact: str = "all") -> dict[str, Any]:
    if month != "all" and month not in MONTHS:
        raise ValueError(f"Unsupported month: {month}")
    if contact != "all" and contact not in CONTACTS:
        raise ValueError(f"Unsupported contact type: {contact}")
    selected = frame
    if month != "all":
        selected = selected[selected["month"] == month]
    if contact != "all":
        selected = selected[selected["contact"] == contact]
    records = int(len(selected))
    subscribed = int((selected["y"] == "yes").sum())

    def dimension(column: str, labels: tuple[str, ...] | None = None) -> list[dict[str, Any]]:
        grouped = selected.assign(_subscribed=(selected["y"] == "yes").astype(int)).groupby(column, dropna=False).agg(
            records=("y", "size"), subscribed=("_subscribed", "sum"), avg_campaign_contacts=("campaign", "mean")
        )
        values = _rows(grouped, column)
        if labels:
            present = {item[column] for item in values}
            values.extend({column: label, "records": 0, "subscribed": 0, "not_subscribed": 0, "conversion_rate": None, "avg_campaign_contacts": 0.0} for label in labels if label not in present)
            values.sort(key=lambda item: labels.index(item[column]))
        return values

    campaign_labels = ("1", "2", "3", "4", "5", "6+")
    campaign_group = selected.assign(
        campaign_band=selected["campaign"].map(lambda value: str(value) if value <= 5 else "6+"),
        _subscribed=(selected["y"] == "yes").astype(int),
    ).groupby("campaign_band", dropna=False).agg(records=("y", "size"), subscribed=("_subscribed", "sum"), avg_campaign_contacts=("campaign", "mean"))
    campaign_values = _rows(campaign_group, "campaign_band")
    campaign_values.sort(key=lambda item: campaign_labels.index(item["campaign_band"]))

    job_rows = dimension("job")
    job_rows.sort(key=lambda item: (-item["records"], item["job"]))
    previous_rows = dimension("poutcome", ("nonexistent", "failure", "success"))
    education_rows = dimension("education")
    education_rows.sort(key=lambda item: (-item["records"], item["education"]))

    return {
        "scope": {"month": month, "contact": contact},
        "totals": {
            "records": records,
            "subscribed": subscribed,
            "not_subscribed": records - subscribed,
            "conversion_rate": subscribed / records if records else None,
            "avg_campaign_contacts": float(selected["campaign"].mean()) if records else None,
        },
        "by_month": dimension("month", MONTHS),
        "by_contact": dimension("contact", CONTACTS),
        "by_job": job_rows,
        "by_campaign_contacts": campaign_values,
        "by_previous_outcome": previous_rows,
        "by_education": education_rows,
    }


def quality_report(frame: pd.DataFrame) -> dict[str, Any]:
    categorical = ("job", "marital", "education", "default", "housing", "loan", "contact", "month", "day_of_week", "poutcome")
    return {
        "records": int(len(frame)),
        "exact_full_row_duplicates_retained": int(frame.duplicated(keep="first").sum()),
        "empty_cells": int(frame.isna().sum().sum()),
        "unknown_by_field": {column: int((frame[column] == "unknown").sum()) for column in categorical},
        "outcome_yes": int((frame["y"] == "yes").sum()),
        "outcome_no": int((frame["y"] == "no").sum()),
        "campaign_min": int(frame["campaign"].min()),
        "campaign_max": int(frame["campaign"].max()),
    }


def write_workbook(path: Path, frame: pd.DataFrame, quality: dict[str, Any], built_at: str, csv_hash: str) -> None:
    wb = Workbook()
    overview = wb.active
    overview.title = "Overview"
    all_report = aggregate(frame)
    rows = [
        ("Marketing campaign report", "UCI Bank Marketing · public historical dataset"),
        ("Source rows", all_report["totals"]["records"]),
        ("Successful subscriptions", all_report["totals"]["subscribed"]),
        ("Subscription rate", all_report["totals"]["conversion_rate"]),
        ("Average campaign contacts", all_report["totals"]["avg_campaign_contacts"]),
        ("Unit", "One row is a phone-contact record; it is not a unique customer."),
        ("Outcome", "y = yes means the client subscribed to a term deposit."),
        ("Time field", "month is a month category. The source has no full date or year per record."),
        ("Unavailable measures", "No spend, impressions, clicks, revenue, CPC, CTR, CPM or ROAS fields."),
        ("Unknown categories", "Kept as unknown; no imputation."),
        ("Repeated full rows", f"{quality['exact_full_row_duplicates_retained']} identical full-field rows retained; no customer ID is available to decide whether they are duplicates."),
        ("Built at (UTC)", built_at),
    ]
    for row in rows:
        overview.append(row)
    overview["B4"].number_format = "0.00%"
    overview["B5"].number_format = "0.00"

    def add_table(title: str, headings: list[str], records: list[dict[str, Any]]) -> None:
        ws = wb.create_sheet(title)
        ws.append(headings)
        for record in records:
            ws.append([record.get(header, "") for header in headings])
        if "conversion_rate" in headings:
            col = get_column_letter(headings.index("conversion_rate") + 1)
            for cell in ws[col][1:]:
                cell.number_format = "0.00%"
        if "avg_campaign_contacts" in headings:
            col = get_column_letter(headings.index("avg_campaign_contacts") + 1)
            for cell in ws[col][1:]:
                cell.number_format = "0.00"

    columns = ["records", "subscribed", "not_subscribed", "conversion_rate", "avg_campaign_contacts"]
    add_table("Months", ["month", *columns], all_report["by_month"])
    add_table("Contact Types", ["contact", *columns], all_report["by_contact"])
    add_table("Contact Frequency", ["campaign_band", *columns], all_report["by_campaign_contacts"])
    add_table("Previous Outcome", ["poutcome", *columns], all_report["by_previous_outcome"])
    add_table("Segments", ["job", *columns], all_report["by_job"])
    quality_ws = wb.create_sheet("Quality")
    quality_ws.append(["check", "value"])
    quality_ws.append(["records", quality["records"]])
    quality_ws.append(["exact_full_row_duplicates_retained", quality["exact_full_row_duplicates_retained"]])
    quality_ws.append(["empty_cells", quality["empty_cells"]])
    quality_ws.append(["outcome_yes", quality["outcome_yes"]])
    quality_ws.append(["outcome_no", quality["outcome_no"]])
    quality_ws.append(["campaign_min", quality["campaign_min"]])
    quality_ws.append(["campaign_max", quality["campaign_max"]])
    quality_ws.append(["unknown_by_field", json.dumps(quality["unknown_by_field"], ensure_ascii=False, sort_keys=True)])
    source = wb.create_sheet("Source & Definitions")
    for row in [
        ("Source", "Bank Marketing [Dataset]"),
        ("Repository", SOURCE_PAGE),
        ("DOI", SOURCE_DOI),
        ("Authors", "Moro, S., Rita, P., & Cortez, P. (2014)."),
        ("License", "Creative Commons Attribution 4.0 International (CC BY 4.0), as stated on the UCI dataset page."),
        ("Attribution", "Moro, S., Rita, P., & Cortez, P. (2014). Bank Marketing [Dataset]. UCI Machine Learning Repository. https://doi.org/10.24432/C5K306"),
        ("Source file", "bank-additional-full.csv"),
        ("CSV SHA-256", csv_hash),
        ("Metric: records", "Count of rows in the selected scope."),
        ("Metric: subscriptions", "Count of rows where y = yes."),
        ("Metric: subscription rate", "Rows where y = yes / all rows in the selected scope."),
        ("Metric: campaign contacts", "Mean of campaign, the number of contacts performed during this campaign for this client as defined by the source."),
        ("Caveat", "Rows are contact records, not a proven count of unique people. The data does not include advertising spend, clicks, impressions or revenue."),
        ("Generated at (UTC)", built_at),
    ]:
        source.append(row)

    navy = "14324A"
    for ws in wb.worksheets:
        ws.freeze_panes = "A2" if ws.title not in {"Overview", "Source & Definitions"} else "A1"
        ws.sheet_view.showGridLines = False
        for cell in ws[1]:
            cell.fill = PatternFill("solid", fgColor=navy)
            cell.font = Font(color="FFFFFF", bold=True)
            cell.alignment = Alignment(vertical="center", wrap_text=True)
        for col in range(1, ws.max_column + 1):
            values = [len(str(ws.cell(row, col).value or "")) for row in range(1, min(ws.max_row, 35) + 1)]
            ws.column_dimensions[get_column_letter(col)].width = min(max(max(values, default=10) + 2, 14), 72)
        for row in ws.iter_rows():
            for cell in row:
                cell.alignment = Alignment(vertical="top", wrap_text=True)
    path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(path)


def source_bundle(path: Path) -> None:
    root = Path(__file__).resolve().parents[2]
    files = [
        Path("reporting/marketing/__init__.py"),
        Path("reporting/marketing/__main__.py"),
        Path("reporting/marketing/build_report.py"),
        Path("reporting/marketing/requirements.lock"),
        Path("reporting/marketing/README.md"),
        Path("reporting/marketing/tests/test_reporting.py"),
        Path("docs/marketing-dashboard/metric-definitions.md"),
    ]
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for relative in files:
            archive.write(root / relative, relative.as_posix())


def _atomic_json(path: Path, payload: dict[str, Any]) -> None:
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(temporary, path)


def build_report(manifest_path: Path) -> dict[str, Any]:
    frame, archive_hash, csv_hash, _names = fetch_dataset()
    built_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    report_id = f"uci-marketing-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S%f')}-{csv_hash[:8]}"
    root = manifest_path.parent
    releases = root / "releases"
    releases.mkdir(parents=True, exist_ok=True)
    final_dir = releases / report_id
    temp_dir = Path(tempfile.mkdtemp(prefix=f".{report_id}-", dir=releases))
    try:
        (temp_dir / "data").mkdir()
        for month in ("all", *MONTHS):
            for contact in ("all", *CONTACTS):
                scope_id = f"month-{month}__contact-{contact}"
                payload = aggregate(frame, month, contact)
                target = temp_dir / "data" / f"{scope_id}.json"
                target.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

        quality = quality_report(frame)
        write_workbook(temp_dir / "marketing-report.xlsx", frame, quality, built_at, csv_hash)
        source_bundle(temp_dir / "source.zip")
        quality_path = temp_dir / "quality.json"
        quality_path.write_text(json.dumps(quality, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        scopes = {}
        for month in ("all", *MONTHS):
            for contact in ("all", *CONTACTS):
                scope_id = f"month-{month}__contact-{contact}"
                relative = f"releases/{report_id}/data/{scope_id}.json"
                scopes[f"{month}|{contact}"] = {"data": f"/reports/marketing/{relative}"}
        output_hashes = {}
        for path in sorted(temp_dir.rglob("*")):
            if path.is_file():
                output_hashes[path.relative_to(temp_dir).as_posix()] = sha256(path.read_bytes())

        manifest = {
            "schema_version": 2,
            "status": "ready",
            "report_id": report_id,
            "built_at": built_at,
            "source": {
                "name": "UCI Bank Marketing",
                "url": SOURCE_URL,
                "page": SOURCE_PAGE,
                "doi": SOURCE_DOI,
                "license": "CC BY 4.0",
                "attribution": "Moro, S., Rita, P., & Cortez, P. (2014). Bank Marketing [Dataset]. UCI Machine Learning Repository. https://doi.org/10.24432/C5K306",
                "archive_sha256": archive_hash,
                "csv_sha256": csv_hash,
                "records": len(frame),
            },
            "scopes": scopes,
            "exports": {
                "workbook": f"/reports/marketing/releases/{report_id}/marketing-report.xlsx",
                "source": f"/reports/marketing/releases/{report_id}/source.zip",
            },
            "quality": quality,
            "output_sha256": output_hashes,
        }
        if final_dir.exists():
            shutil.rmtree(final_dir)
        os.replace(temp_dir, final_dir)
        _atomic_json(manifest_path, manifest)
        return {"report_id": report_id, "records": len(frame), "scopes": len(scopes), "manifest": str(manifest_path)}
    except Exception:
        if temp_dir.exists():
            shutil.rmtree(temp_dir, ignore_errors=True)
        raise


def validate_manifest(manifest_path: Path) -> list[str]:
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        return [f"Cannot read manifest: {error}"]
    errors = []
    if manifest.get("status") != "ready":
        return ["Manifest status is not ready."]
    scopes = manifest.get("scopes", {})
    if len(scopes) != 33:
        errors.append(f"Expected 33 filter scopes, received {len(scopes)}.")
    root = manifest_path.parent
    for key, item in scopes.items():
        url = item.get("data", "")
        prefix = "/reports/marketing/"
        if not url.startswith(prefix):
            errors.append(f"Invalid public path for scope {key}.")
            continue
        file_path = root / url[len(prefix):]
        try:
            payload = json.loads(file_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            errors.append(f"Cannot read scope {key}: {error}")
            continue
        totals = payload.get("totals", {})
        if totals.get("records") != totals.get("subscribed", 0) + totals.get("not_subscribed", 0):
            errors.append(f"Outcome totals do not reconcile for scope {key}.")
    if manifest.get("source", {}).get("records") != EXPECTED_ROWS:
        errors.append("Source row count does not match the verified UCI dataset.")
    release_root = root / "releases" / str(manifest.get("report_id", ""))
    for relative, expected_hash in manifest.get("output_sha256", {}).items():
        path = release_root / relative
        try:
            if sha256(path.read_bytes()) != expected_hash:
                errors.append(f"Output checksum mismatch: {relative}.")
        except OSError:
            errors.append(f"Missing output file: {relative}.")
    return errors
