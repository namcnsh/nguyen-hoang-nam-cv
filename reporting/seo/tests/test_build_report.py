from __future__ import annotations

import csv
import json
import tempfile
import unittest
from pathlib import Path

from reporting.seo.build_report import _change, _normal, _number, _page_group, _query_group, build_report


class SeoReportTests(unittest.TestCase):
    def test_normalizes_accents_and_whitespace_for_topics(self) -> None:
        self.assertEqual(_normal("  QUÀ   TẶNG MẠ VÀNG "), "qua tang ma vang")
        self.assertEqual(_query_group("quà tặng mạ vàng"), "gift-intent")
        self.assertEqual(_query_group("tranh thuyền buồm mạ vàng"), "gold-art")

    def test_landing_page_topics_never_return_the_path(self) -> None:
        self.assertEqual(_page_group("/tu-vi-tuoi-ky-ty-2026.htm"), "forecast-content")
        self.assertEqual(_page_group("/qua-tang-ma-vang.htm"), "gold-gifts")
        self.assertEqual(_page_group("(not set)"), "unassigned")

    def test_numeric_validation_and_zero_baseline(self) -> None:
        with self.assertRaises(ValueError):
            _number("NaN", "test metric")
        with self.assertRaises(ValueError):
            _number("-1", "test metric")
        self.assertIsNone(_change(0, 2)["percentChange"])

    def test_build_is_deterministic_and_exposes_aggregates_only(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self._write_source_files(root)
            first_path = root / "one.json"
            second_path = root / "two.json"
            first = build_report(root, first_path)
            second = build_report(root, second_path)

            self.assertEqual(first_path.read_bytes(), second_path.read_bytes())
            self.assertEqual(first["organic"]["sessions"]["before"], 10)
            self.assertEqual(first["organic"]["sessions"]["after"], 15)
            self.assertAlmostEqual(first["organic"]["sessions"]["percentChange"], 50)
            self.assertEqual(first["events"]["formStartEvents"], 3)
            self.assertEqual(first["events"]["formStartUsers"], 2)
            self.assertFalse(first["events"]["formSubmitEventRowPresent"])
            self.assertEqual(first["searchConsole"]["queries"]["clicks"], 4)
            self.assertEqual(first["searchConsole"]["queries"]["queryRows"], 2)
            self.assertEqual(first["meta"]["coverageVerifiedDaily"], False)
            public_text = first_path.read_text(encoding="utf-8")
            self.assertNotIn("/tu-vi-tuoi-", public_text)
            self.assertNotIn("quà tặng mạ vàng", public_text)
            self.assertNotIn("example.com", public_text)

    def test_missing_sources_fail_before_writing(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            with self.assertRaises(FileNotFoundError):
                build_report(temporary, Path(temporary) / "public.json")

    @staticmethod
    def _write_csv(root: Path, filename: str, headers: list[str], rows: list[list[object]]) -> None:
        path = root / filename
        with path.open("w", encoding="utf-8-sig", newline="") as handle:
            handle.write("# Report export metadata stays in the private input directory\n")
            writer = csv.writer(handle)
            writer.writerow(headers)
            writer.writerows(rows)

    @classmethod
    def _write_source_files(cls, root: Path) -> None:
        channel_headers = ["Nhóm kênh chính của phiên (Nhóm kênh mặc định)", "Phiên", "Số phiên tương tác", "Tỷ lệ tương tác", "Thời gian tương tác trung bình trên mỗi phiên trực tuyến"]
        for filename, sessions, engaged, rate, seconds in [
            ("traffic_channels_all_20250301_20250731.csv", 10, 6, 0.6, 30),
            ("02_traffic_channels_20250801_20251231.csv", 15, 7, 7 / 15, 28),
            ("traffic_channels_all_20250801_20250831.csv", 15, 7, 7 / 15, 28),
            ("traffic_channels_all_20250901_20250930.csv", 15, 7, 7 / 15, 28),
            ("traffic_channels_all_20251001_20251031.csv", 15, 7, 7 / 15, 28),
            ("traffic_channels_all_20251101_20251130.csv", 15, 7, 7 / 15, 28),
            ("traffic_channels_all_20251201_20251231.csv", 15, 7, 7 / 15, 28),
        ]:
            cls._write_csv(root, filename, channel_headers, [["Organic Search", sessions, engaged, rate, seconds], ["Direct", 5, 3, 0.6, 20]])

        landing_headers = ["Trang đích", "Phiên"]
        cls._write_csv(root, "landing_pages_organic_verified_20250301_20250731.csv", landing_headers, [["/tu-vi-tuoi-ky-ty-2026.htm", 8], ["/qua-tang-ma-vang.htm", 2]])
        cls._write_csv(root, "landing_pages_organic_verified_20250801_20251231.csv", landing_headers, [["/tu-vi-tuoi-ky-ty-2026.htm", 9], ["/qua-tang-ma-vang.htm", 6]])

        device_headers = ["Danh mục thiết bị", "Số người dùng đang hoạt động"]
        for filename in ["technology_device_organic_20250301_20250731.csv", "technology_device_organic_20250801_20251231.csv"]:
            cls._write_csv(root, filename, device_headers, [["mobile", 8], ["desktop", 2]])

        cls._write_csv(root, "events_organic_20250801_20251231.csv", ["Tên sự kiện", "Số lượng sự kiện", "Tổng số người dùng"], [["form_start", 3, 2]])
        cls._write_csv(root, "search_console_queries_20250801_20251231.csv", ["Cụm từ tìm kiếm tự nhiên trên Google Tìm kiếm", "Số lượt nhấp tự nhiên trên Google Tìm kiếm", "Số lượt hiển thị tự nhiên trên Google Tìm kiếm", "Vị trí trung bình tự nhiên trên Google Tìm kiếm"], [["quà tặng mạ vàng", 3, 20, 4], ["tranh thuyền buồm mạ vàng", 1, 10, 5]])
        cls._write_csv(root, "search_console_organic_traffic_20250801_20251231.csv", ["Trang đích + chuỗi truy vấn", "Số lượt nhấp tự nhiên trên Google Tìm kiếm", "Số lượt hiển thị tự nhiên trên Google Tìm kiếm"], [["/qua-tang-ma-vang.htm", 4, 30]])


if __name__ == "__main__":
    unittest.main()
