"""Checks every template file.

Run: python3 tests/check_templates.py
Exit code 1 if any template fails.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXPECTED_IDS = {
    "tornado-emergency", "tornado-warning", "flash-flood-emergency", "flash-flood-warning",
    "severe-thunderstorm-warning", "snow-squall-warning", "dust-storm-warning", "hurricane-warning",
    "storm-surge-warning", "extreme-wind-warning", "test-alert", "tsunami-warning",
    "earthquake-warning", "fire-warning", "hazardous-materials-warning", "avalanche-warning",
    "boil-water-advisory", "911-outage",
}
REQUIRED_LANGS = ["en", "ar", "hi", "zh-Hans", "zh-Hant", "fr", "de", "ht", "it", "ko", "pt", "ru", "es", "tl", "vi"]
KNOWN_PLACEHOLDERS = {"SENDING AGENCY", "LOCATION", "TIME", "URL"}


def check(path):
    problems = []
    t = json.loads(path.read_text(encoding="utf-8"))
    if t.get("id") != path.stem:
        problems.append("id does not match file name")
    src = t.get("source", {})
    if src.get("publisher") != "FCC" or src.get("imported") is not True:
        problems.append("source must be an imported FCC file")
    if not re.fullmatch(r"[0-9a-f]{64}", src.get("sha256", "")):
        problems.append("source.sha256 missing")
    for lang in REQUIRED_LANGS:
        if not t.get("text", {}).get(lang):
            problems.append(f"missing text for {lang}")
    for lang, text in t.get("text", {}).items():
        for ph in re.findall(r"\[\s*([A-Z ]+?)\s*\]", text):
            if ph not in KNOWN_PLACEHOLDERS:
                problems.append(f"{lang}: unknown placeholder [{ph}]")
        if "PLACEHOLDER" in text:
            problems.append(f"{lang}: placeholder text left in")
    for lang in t.get("excluded_languages", {}):
        if lang in t.get("text", {}):
            problems.append(f"{lang} is marked excluded but has text")
    if not t.get("asl", {}).get("video_url", "").startswith("https://"):
        problems.append("ASL video link missing")
    return problems


def main():
    failed = False
    files = [p for p in sorted((ROOT / "templates").glob("*.json")) if p.name not in ("schema.json", "index.json")]
    ids = {p.stem for p in files}
    if ids != EXPECTED_IDS:
        print(f"template set mismatch: missing {sorted(EXPECTED_IDS - ids)}, extra {sorted(ids - EXPECTED_IDS)}")
        failed = True
    for path in files:
        problems = check(path)
        print(f"{path.name}: {'OK' if not problems else 'FAIL'}")
        for p in problems:
            print(f"  - {p}")
        failed = failed or bool(problems)
    print("ALL OK" if not failed else "FAILURES FOUND")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
