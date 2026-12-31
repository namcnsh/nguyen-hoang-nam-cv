from __future__ import annotations

import calendar
import csv
import json
import math
import re
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Any


BASELINE_PERIOD = "2025-03-01/2025-07-31"
PROJECT_PERIOD = "2025-08-01/2025-12-31"
MONTHS = tuple((2025, month) for month in range(8, 13))

FILES = {
    "baselineChannels": "traffic_channels_all_20250301_20250731.csv",
    "projectChannels": "02_traffic_channels_20250801_20251231.csv",
    "baselineLandingPages": "landing_pages_organic_verified_20250301_20250731.csv",
    "projectLandingPages": "landing_pages_organic_verified_20250801_20251231.csv",
    "baselineDevices": "technology_device_organic_20250301_20250731.csv",
    "projectDevices": "technology_device_organic_20250801_20251231.csv",
    "projectEvents": "events_organic_20250801_20251231.csv",
    "projectQueries": "search_console_queries_20250801_20251231.csv",
}


def _normal(value: str) -> str:
    text = unicodedata.normalize("NFKD", value.casefold())
    text = "".join(char for char in text if not unicodedata.combining(char))
    return re.sub(r"\s+", " ", text).strip()


def _read_csv(path: Path) -> list[dict[str, str]]:
    if not path.is_file():
        raise FileNotFoundError(f"Required source export is missing: {path.name}")
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    header_index = next((index for index, line in enumerate(lines) if line.strip() and not line.lstrip().startswith("#")), None)
    if header_index is None:
        raise ValueError(f"No CSV header found in {path.name}")
    reader = csv.DictReader(lines[header_index:])
    if not reader.fieldnames or any(not field for field in reader.fieldnames):
        raise ValueError(f"CSV has an invalid header in {path.name}")
    rows = list(reader)
    if any(None in row or any(value is None for value in row.values()) for row in rows):
        raise ValueError(f"CSV has rows with missing or extra columns in {path.name}")
    return rows


def _column(rows: list[dict[str, str]], *names: str) -> str:
    if not rows:
        raise ValueError("Cannot resolve a field from an empty CSV")
    headers = list(rows[0].keys())
    normalized = {_normal(header): header for header in headers}
    for name in names:
        if _normal(name) in normalized:
            return normalized[_normal(name)]
    raise ValueError(f"Expected one of these fields, found: {headers}")


def _number(value: str, field: str) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError) as error:
        raise ValueError(f"Invalid number for {field}: {value!r}") from error
    if not math.isfinite(number) or number < 0:
        raise ValueError(f"Expected a finite non-negative number for {field}: {value!r}")
    return number


def _integer(value: str, field: str) -> int:
    number = _number(value, field)
    if not number.is_integer():
        raise ValueError(f"Expected an integer count for {field}: {value!r}")
    return int(number)


def _find_row(rows: list[dict[str, str]], dimension: str, expected: str) -> dict[str, str]:
    matches = [row for row in rows if _normal(row[dimension]) == _normal(expected)]
    if len(matches) != 1:
        raise ValueError(f"Expected one {expected!r} row, found {len(matches)}")
    return matches[0]


def _channel_metrics(rows: list[dict[str, str]]) -> dict[str, float | int]:
    channel_field = _column(rows, "Session primary channel group (Default Channel Group)", "Nhóm kênh chính của phiên (Nhóm kênh mặc định)")
    organic = _find_row(rows, channel_field, "Organic Search")
    sessions = _integer(organic[_column(rows, "Sessions", "Phiên")], "Sessions")
    engaged = _integer(organic[_column(rows, "Engaged sessions", "Số phiên tương tác")], "Engaged sessions")
    rate = _number(organic[_column(rows, "Engagement rate", "Tỷ lệ tương tác")], "Engagement rate")
    avg_seconds = _number(
        organic[_column(rows, "Average engagement time per session", "Thời gian tương tác trung bình trên mỗi phiên trực tuyến")],
        "Average engagement time per session",
    )
    return {"sessions": sessions, "engagedSessions": engaged, "engagementRate": rate, "averageEngagementSeconds": avg_seconds}


def _change(before: float | int, after: float | int) -> dict[str, float | int | None]:
    delta = after - before
    return {"before": before, "after": after, "absoluteChange": delta, "percentChange": (delta / before * 100) if before else None}


def _period_pair(before: float | int, after: float | int) -> dict[str, float | int | None]:
    result = _change(before, after)
    result["percentagePointChange"] = (after - before) * 100
    return result


def _device_rows(rows: list[dict[str, str]]) -> dict[str, int]:
    dimension = _column(rows, "Device category", "Danh mục thiết bị")
    users = _column(rows, "Active users", "Số người dùng đang hoạt động")
    return {_normal(row[dimension]): _integer(row[users], "Active users") for row in rows}


def _page_group(path: str) -> str:
    normalized = _normal(path)
    if normalized.startswith("/tu-vi-"):
        return "forecast-content"
    if "qua-tang" in normalized or "ma-vang" in normalized:
        return "gold-gifts"
    if normalized in {"(not set)", "not set", "(not provided)"}:
        return "unassigned"
    return "other"


def _landing_groups(rows: list[dict[str, str]]) -> dict[str, dict[str, int]]:
    landing_field = _column(rows, "Landing page", "Trang đích")
    sessions_field = _column(rows, "Sessions", "Phiên")
    result: dict[str, dict[str, int]] = defaultdict(lambda: {"sessions": 0, "rows": 0})
    for row in rows:
        group = result[_page_group(row[landing_field])]
        group["sessions"] += _integer(row[sessions_field], "Landing-page sessions")
        group["rows"] += 1
    return dict(result)


def _query_group(query: str) -> str:
    normalized = _normal(query)
    if "qua tang" in normalized:
        return "gift-intent"
    if "ma vang" in normalized and "tranh" in normalized:
        return "gold-art"
    if "ma vang" in normalized and "tuong" in normalized:
        return "gold-figures"
    if "ma vang" in normalized:
        return "gold-plated"
    return "other"


def _query_groups(rows: list[dict[str, str]]) -> tuple[dict[str, dict[str, float | int | None]], dict[str, float | int | None]]:
    query_field = _column(rows, "Organic Google Search query", "Cụm từ tìm kiếm tự nhiên trên Google Tìm kiếm")
    clicks_field = _column(rows, "Organic Google Search clicks", "Số lượt nhấp tự nhiên trên Google Tìm kiếm")
    impressions_field = _column(rows, "Organic Google Search impressions", "Số lượt hiển thị tự nhiên trên Google Tìm kiếm")
    position_field = _column(rows, "Organic Google Search average position", "Vị trí trung bình tự nhiên trên Google Tìm kiếm")
    grouped: dict[str, dict[str, float | int]] = defaultdict(lambda: {"queryRows": 0, "clicks": 0, "impressions": 0, "positionTimesImpressions": 0.0})
    totals: dict[str, float | int] = {"queryRows": len(rows), "clicks": 0, "impressions": 0, "positionTimesImpressions": 0.0}
    for row in rows:
        clicks = _integer(row[clicks_field], "Search clicks")
        impressions = _integer(row[impressions_field], "Search impressions")
        position = _number(row[position_field], "Average position")
        group = grouped[_query_group(row[query_field])]
        group["queryRows"] += 1
        group["clicks"] += clicks
        group["impressions"] += impressions
        group["positionTimesImpressions"] += position * impressions
        totals["clicks"] += clicks
        totals["impressions"] += impressions
        totals["positionTimesImpressions"] += position * impressions
    for group in grouped.values():
        impressions = int(group["impressions"])
        group["ctr"] = int(group["clicks"]) / impressions if impressions else None
        group["averagePosition"] = group["positionTimesImpressions"] / impressions if impressions else None
        del group["positionTimesImpressions"]
    impressions = int(totals["impressions"])
    totals["ctr"] = int(totals["clicks"]) / impressions if impressions else None
    totals["averagePosition"] = totals["positionTimesImpressions"] / impressions if impressions else None
    del totals["positionTimesImpressions"]
    return dict(grouped), totals


def _events(rows: list[dict[str, str]]) -> dict[str, Any]:
    event_field = _column(rows, "Event name", "Tên sự kiện")
    count_field = _column(rows, "Event count", "Số lượng sự kiện")
    users_field = _column(rows, "Total users", "Tổng số người dùng")
    form_rows = [row for row in rows if _normal(row[event_field]) == "form_start"]
    if len(form_rows) > 1:
        raise ValueError("Expected at most one form_start event row")
    names = {_normal(row[event_field]) for row in rows}
    form = form_rows[0] if form_rows else None
    return {
        "formStartEvents": _integer(form[count_field], "form_start event count") if form else 0,
        "formStartUsers": _integer(form[users_field], "form_start users") if form else 0,
        "formSubmitEventRowPresent": "form_submit" in names,
        "generateLeadEventRowPresent": "generate_lead" in names,
        "purchaseEventRowPresent": "purchase" in names,
    }


def _month_channel(source_dir: Path, year: int, month: int) -> dict[str, float | int]:
    start = f"{year}{month:02d}01"
    end = f"{year}{month:02d}{calendar.monthrange(year, month)[1]:02d}"
    return _channel_metrics(_read_csv(source_dir / f"traffic_channels_all_{start}_{end}.csv"))


def build_report(input_dir: str | Path, output_path: str | Path | None = None) -> dict[str, Any]:
    source_dir = Path(input_dir)
    loaded = {key: _read_csv(source_dir / filename) for key, filename in FILES.items()}
    baseline = _channel_metrics(loaded["baselineChannels"])
    project = _channel_metrics(loaded["projectChannels"])
    baseline_pages = _landing_groups(loaded["baselineLandingPages"])
    project_pages = _landing_groups(loaded["projectLandingPages"])
    baseline_page_total = sum(item["sessions"] for item in baseline_pages.values())
    project_page_total = sum(item["sessions"] for item in project_pages.values())

    grouped_queries, query_totals = _query_groups(loaded["projectQueries"])
    baseline_devices = _device_rows(loaded["baselineDevices"])
    project_devices = _device_rows(loaded["projectDevices"])
    monthly = []
    for year, month in MONTHS:
        metrics = _month_channel(source_dir, year, month)
        monthly.append({"month": f"{year}-{month:02d}", **metrics})

    page_group_ids = ("forecast-content", "gold-gifts", "unassigned", "other")
    landing_groups = []
    for group_id in page_group_ids:
        before = baseline_pages.get(group_id, {"sessions": 0, "rows": 0})
        after = project_pages.get(group_id, {"sessions": 0, "rows": 0})
        landing_groups.append({
            "id": group_id,
            "baselineSessions": before["sessions"],
            "projectSessions": after["sessions"],
            "baselineRows": before["rows"],
            "projectRows": after["rows"],
            "baselineShare": before["sessions"] / baseline_page_total if baseline_page_total else None,
            "projectShare": after["sessions"] / project_page_total if project_page_total else None,
            "change": _change(before["sessions"], after["sessions"]),
        })

    data: dict[str, Any] = {
        "meta": {
            "baselinePeriod": BASELINE_PERIOD,
            "projectPeriod": PROJECT_PERIOD,
            "timezone": None,
            "coverageVerifiedDaily": False,
            "sourceCount": len(FILES) + len(MONTHS),
            "sourceDescription": "Anonymized aggregates from local GA4 exports; raw dimensions and property identifiers are not included.",
        },
        "organic": {
            "sessions": _change(baseline["sessions"], project["sessions"]),
            "engagedSessions": _change(baseline["engagedSessions"], project["engagedSessions"]),
            "engagementRate": _period_pair(baseline["engagementRate"], project["engagementRate"]),
            "averageEngagementSeconds": _change(baseline["averageEngagementSeconds"], project["averageEngagementSeconds"]),
        },
        "monthly": monthly,
        "landingPageGroups": landing_groups,
        "landingPageReportTotals": {
            "baselineRows": sum(row["rows"] for row in baseline_pages.values()),
            "projectRows": sum(row["rows"] for row in project_pages.values()),
            "baselineSessions": baseline_page_total,
            "projectSessions": project_page_total,
        },
        "devices": [
            {"id": device, "baselineActiveUsers": baseline_devices.get(device), "projectActiveUsers": project_devices.get(device)}
            for device in ("mobile", "desktop", "tablet", "smart tv")
        ],
        "events": _events(loaded["projectEvents"]),
        "searchConsole": {
            "queries": query_totals,
            "queryGroups": [{"id": group_id, **grouped_queries[group_id]} for group_id in sorted(grouped_queries)],
        },
        "lineage": {
            "headline": "Organic Search row from full-period session-channel exports.",
            "monthly": "Organic Search row from separate monthly session-channel exports.",
            "landingPages": "Organic-filtered landing-page exports; group shares use each export's listed-session sum as denominator.",
            "devices": "Organic-filtered technology reports; values are active users and are not added to session totals.",
            "events": "Organic-filtered event-name export; form_start is not a form submission or a confirmed lead.",
            "searchConsole": "GA4-linked Google organic query and landing-page reports; query and page totals are kept as separate report scopes.",
        },
    }
    serialized = json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    if "http://" in serialized or "https://" in serialized or re.search(r"\b(?:www\.)?[a-z0-9-]+\.(?:com|vn|net|org)\b", serialized, re.IGNORECASE):
        raise ValueError("The public report contains a URL or domain-like value; refusing to write it")
    if output_path is not None:
        destination = Path(output_path)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(serialized, encoding="utf-8")
    return data
