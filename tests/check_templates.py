"""Checks every template file against the schema rules and flags placeholders.

Run: python3 tests/check_templates.py
Exit code 1 if any template is invalid or not yet imported from the FCC.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = ["en", "ar", "zh-Hans", "zh-Hant", "fr", "de", "ht", "hi", "it", "ko", "pt", "ru", "es", "tl", "vi"]


def check(path):
    problems = []
    t = json.loads(path.read_text(encoding="utf-8"))
    for key in ["id", "name", "source", "fields", "languages", "text"]:
        if key not in t:
            problems.append(f"missing '{key}'")
    if problems:
        return problems
    if t["id"] != path.stem:
        problems.append("id does not match file name")
    missing = [lang for lang in LANGS if lang not in t["text"]]
    if missing:
        problems.append(f"missing languages: {', '.join(missing)}")
    field_keys = {f["key"] for f in t["fields"]}
    for lang, text in t["text"].items():
        for ph in re.findall(r"{([a-z_]+)}", text):
            if ph not in field_keys:
                problems.append(f"{lang}: unknown placeholder {{{ph}}}")
        if "PLACEHOLDER" in text:
            problems.append(f"{lang}: not yet imported from FCC")
    if not t["source"].get("imported"):
        problems.append("source.imported is false")
    return problems


def main():
    failed = False
    for path in sorted((ROOT / "templates").glob("*.json")):
        if path.name == "schema.json":
            continue
        problems = check(path)
        status = "OK" if not problems else "NOT READY"
        print(f"{path.name}: {status}")
        for p in problems:
            print(f"  - {p}")
        failed = failed or bool(problems)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
