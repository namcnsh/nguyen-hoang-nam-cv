from __future__ import annotations

import argparse
from pathlib import Path

from .build_report import build_report


def main() -> None:
    parser = argparse.ArgumentParser(description="Build anonymized SEO case-study JSON from local GA4 exports.")
    parser.add_argument("--input-dir", type=Path, default=Path("data seo"))
    parser.add_argument("--output", type=Path, default=Path("utils/seo-case-study-data.json"))
    args = parser.parse_args()
    report = build_report(args.input_dir, args.output)
    print(f"Wrote anonymized SEO case-study data to {args.output} ({report['meta']['sourceCount']} report exports)")


if __name__ == "__main__":
    main()
