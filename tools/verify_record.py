"""Check that a published page matches its audit record.

Usage: python3 tools/verify_record.py page.html page.rN.record.json
Prints MATCH and exits 0 if the page's SHA-256 equals the record's page_sha256.
"""
import hashlib
import json
import sys
from pathlib import Path


def main(page, record):
    digest = "sha256:" + hashlib.sha256(Path(page).read_bytes()).hexdigest()
    rec = json.loads(Path(record).read_text(encoding="utf-8"))
    if digest == rec.get("page_sha256"):
        print(f"MATCH: {rec['page_id']} revision {rec.get('revision')} ({rec.get('status')}), published {rec.get('published_at')}")
        return 0
    print(f"MISMATCH: page is {digest}, record says {rec.get('page_sha256')}")
    return 1


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2]))
