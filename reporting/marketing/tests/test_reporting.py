from __future__ import annotations

import json
import unittest
import zipfile
from pathlib import Path

import pandas as pd

from reporting.marketing.build_report import aggregate, validate_manifest


ROOT = Path(__file__).resolve().parents[3]


class AggregateTests(unittest.TestCase):
    def setUp(self) -> None:
        self.frame = pd.DataFrame([
            {"age": 42, "job": "admin.", "education": "university.degree", "contact": "cellular", "month": "may", "campaign": 2, "poutcome": "nonexistent", "y": "yes"},
            {"age": 39, "job": "technician", "education": "professional.course", "contact": "telephone", "month": "may", "campaign": 9, "poutcome": "failure", "y": "no"},
            {"age": 51, "job": "admin.", "education": "unknown", "contact": "cellular", "month": "jun", "campaign": 1, "poutcome": "success", "y": "yes"},
        ])

    def test_scope_filter_and_rates_use_rows_in_scope(self) -> None:
        report = aggregate(self.frame, "may", "cellular")
        self.assertEqual(report["totals"]["records"], 1)
        self.assertEqual(report["totals"]["subscribed"], 1)
        self.assertEqual(report["totals"]["conversion_rate"], 1)
        self.assertEqual(report["scope"], {"month": "may", "contact": "cellular"})

    def test_outcomes_and_dimensions_reconcile(self) -> None:
        report = aggregate(self.frame)
        self.assertEqual(report["totals"]["records"], 3)
        self.assertEqual(sum(item["records"] for item in report["by_month"]), 3)
        self.assertEqual(sum(item["subscribed"] for item in report["by_contact"]), 2)
        self.assertEqual(sum(item["records"] for item in report["by_job"]), 3)
        self.assertAlmostEqual(report["totals"]["avg_campaign_contacts"], 4)

    def test_empty_scope_keeps_null_rate(self) -> None:
        report = aggregate(self.frame, "dec", "all")
        self.assertEqual(report["totals"]["records"], 0)
        self.assertIsNone(report["totals"]["conversion_rate"])


class PublishedReportTests(unittest.TestCase):
    def setUp(self) -> None:
        self.manifest_path = ROOT / "public/reports/marketing/manifest.json"
        self.manifest = json.loads(self.manifest_path.read_text(encoding="utf-8"))

    def test_real_source_aggregate_and_all_33_scopes_are_ready(self) -> None:
        self.assertEqual(validate_manifest(self.manifest_path), [])
        self.assertEqual(len(self.manifest["scopes"]), 33)
        self.assertEqual(self.manifest["source"]["records"], 41_188)
        release = self.manifest_path.parent / "releases" / self.manifest["report_id"]
        data = json.loads((release / "data/month-all__contact-all.json").read_text(encoding="utf-8"))
        self.assertEqual(data["totals"]["subscribed"], 4_640)
        self.assertAlmostEqual(data["totals"]["conversion_rate"], 4_640 / 41_188)
        self.assertAlmostEqual(data["totals"]["avg_campaign_contacts"], 2.567592502670681)
        self.assertEqual(sum(row["records"] for row in data["by_month"]), 41_188)
        self.assertEqual(sum(row["records"] for row in data["by_contact"]), 41_188)

    def test_public_bundle_contains_aggregates_not_source_rows(self) -> None:
        release = self.manifest_path.parent / "releases" / self.manifest["report_id"]
        with zipfile.ZipFile(release / "source.zip") as archive:
            self.assertFalse(any(name.endswith(".csv") for name in archive.namelist()))
        payload = json.loads((release / "data/month-all__contact-all.json").read_text(encoding="utf-8"))
        self.assertNotIn("age", payload)
        self.assertNotIn("duration", payload)
        self.assertNotIn("phone", payload)
        self.assertEqual(self.manifest["quality"]["exact_full_row_duplicates_retained"], 12)


if __name__ == "__main__":
    unittest.main()
