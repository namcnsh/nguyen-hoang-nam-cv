from __future__ import annotations

import argparse
import json
from pathlib import Path

from .build_report import build_report, validate_manifest


def main() -> int:
    parser = argparse.ArgumentParser(description="Build the UCI Bank Marketing report")
    parser.add_argument("command", choices=("build", "check"))
    parser.add_argument("--manifest", default="public/reports/marketing/manifest.json")
    args = parser.parse_args()

    if args.command == "build":
        result = build_report(Path(args.manifest))
        print(json.dumps(result, indent=2, ensure_ascii=False))
        return 0

    errors = validate_manifest(Path(args.manifest))
    if errors:
        print("\n".join(errors))
        return 1
    print("Report manifest and all aggregate scopes are valid.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
