"""Import the FCC multilingual WEA templates into templates/*.json.

Source file (download it yourself, it is not committed):
  https://www.fcc.gov/sites/default/files/FillableAlertTemplates-WEA-MultilingualOrder.pdf
  "Required Multilingual Wireless Emergency Alert Templates", January 8, 2025

Usage:
  pip install pdfplumber
  python3 tools/import_fcc.py path/to/FillableAlertTemplates-WEA-MultilingualOrder.pdf

The text is copied unchanged except that line breaks inside a table cell are
joined (with a space, or with nothing between CJK characters). Arabic and Hindi
are NOT read from the PDF text layer, which is unreliable for those scripts
(visual order and broken glyph mapping). Their text comes from
templates/transcribed/{ar,hi}.json, transcribed from page images of the same
PDF and checked against OCR. Native speaker review is recommended.
"""
import collections
import hashlib
import json
import re
import sys
from pathlib import Path

import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
SOURCE_URL = "https://www.fcc.gov/sites/default/files/FillableAlertTemplates-WEA-MultilingualOrder.pdf"

LANG_HDR = [
    ("English", "en"), ("Arabic", "ar"), ("Chinese (Simplified)", "zh-Hans"),
    ("Chinese (Traditional)", "zh-Hant"), ("French", "fr"), ("German", "de"),
    ("Haitian Creole", "ht"), ("Hindi", "hi"), ("Italian", "it"), ("Korean", "ko"),
    ("Portuguese", "pt"), ("Russian", "ru"), ("Spanish", "es"), ("Tagalog", "tl"),
    ("Vietnamese", "vi"),
]
EXCLUDED = {}
TRANSCRIBED = {
    c: json.loads((ROOT / "templates" / "transcribed" / f"{c}.json").read_text(encoding="utf-8"))["text"]
    for c in ("ar", "hi")
}
TRANSCRIBED_NOTE = "transcribed from FCC PDF page images (OCR plus manual review); native speaker review recommended"

TEMPLATES = [
    ("tornado-emergency", "Tornado emergency", "https://youtu.be/nJWws8aNQ4M"),
    ("tornado-warning", "Tornado warning", "https://youtu.be/a59VLxN82uI"),
    ("flash-flood-emergency", "Flash flood emergency", "https://youtu.be/bo8C8FgXjNQ"),
    ("flash-flood-warning", "Flash flood warning", "https://youtu.be/di3jkZzPztc"),
    ("severe-thunderstorm-warning", "Severe thunderstorm warning", "https://youtu.be/fZcVj_5ZrfQ"),
    ("snow-squall-warning", "Snow squall warning", "https://youtu.be/Y9_m0LyJoHY"),
    ("dust-storm-warning", "Dust storm warning", "https://youtu.be/K0JupcW1LSo"),
    ("hurricane-warning", "Hurricane warning", "https://youtu.be/btF7iogteD8"),
    ("storm-surge-warning", "Storm surge warning", "https://youtu.be/RhyJrFzpP1Y"),
    ("extreme-wind-warning", "Extreme wind warning", "https://youtu.be/IcCymJHZmlE"),
    ("test-alert", "Test alert", "https://youtu.be/UXCxRRlY_x8"),
    ("tsunami-warning", "Tsunami warning", "https://youtu.be/o0gvQK5FHpI"),
    ("earthquake-warning", "Earthquake warning", "https://youtu.be/s382YqfwVj0"),
    ("fire-warning", "Fire warning", "https://youtu.be/N5ZGlh_t4x0"),
    ("hazardous-materials-warning", "Hazardous materials warning", "https://youtu.be/QcRciWTMpW0"),
    ("avalanche-warning", "Avalanche warning", "https://youtu.be/1hjwH1aY6Sg"),
    ("boil-water-advisory", "Boil water advisory", "https://youtu.be/0yljX78JCsE"),
    ("911-outage", "911 outage", "https://youtu.be/0lP6m5y_Ww8"),
]
ASL_SOURCE = "https://www.fcc.gov/sites/default/files/WEA-Multilingual-Fillable-Alert-Templates-Guidance-2025.pdf"

NAME_KEYS = {re.sub(r"[^a-z0-9]", "", n.lower()): i for i, n, _ in TEMPLATES}
NAME_KEYS.update({"boilwateradvisory": "boil-water-advisory", "911outagealert": "911-outage", "911outage": "911-outage"})
CJK_CHAR = r"[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]"
CJK_LANGS = {"zh-Hans", "zh-Hant"}
FIELD_MAP = {"SENDING AGENCY": "agency", "LOCATION": "location", "TIME": "time", "URL": "url"}


def norm_key(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def join_cell(text, lang):
    out = ""
    for line in (l.strip() for l in text.split("\n")):
        if not line:
            continue
        if not out:
            out = line
        elif lang in CJK_LANGS and (re.match(CJK_CHAR, line) or re.search(CJK_CHAR + "$", out)):
            out += line
        elif out.endswith("-") and not out.endswith(" -"):
            out += line
        else:
            out += " " + line
    return re.sub(r"\s+", " ", out).strip()


def parse(pdf_path):
    data = collections.defaultdict(dict)
    lang, last = None, None
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text() or ""
            plain = re.sub(r"[\u200e\u200f\u202a-\u202e]", "", text)
            for name, code in LANG_HDR:
                if re.search(re.escape(name) + r"\s+Templates", plain):
                    lang = code
            for table in page.extract_tables():
                for row in table:
                    if not row or len(row) < 2:
                        continue
                    first, last_cell = row[0] or "", row[-1] or ""
                    tid = NAME_KEYS.get(norm_key(first))
                    body = last_cell
                    if not tid:
                        tid = NAME_KEYS.get(norm_key(last_cell))
                        body = first
                    if tid:
                        data[lang][tid] = join_cell(body, lang)
                        last = tid
                    elif norm_key(first) == "" and last and body.strip():
                        data[lang][last] += " " + join_cell(body, lang)
    return data


def main(pdf_path):
    digest = hashlib.sha256(Path(pdf_path).read_bytes()).hexdigest()
    data = parse(pdf_path)
    langs = [c for _, c in LANG_HDR]
    out_dir = ROOT / "templates"
    for tid, name, asl in TEMPLATES:
        en = data["en"][tid]
        all_ph = re.findall(r"\[\s*([A-Z ]+?)\s*\]", en)
        for code in langs:
            src = TRANSCRIBED[code][tid] if code in TRANSCRIBED else data.get(code, {}).get(tid, "")
            all_ph += re.findall(r"\[\s*([A-Z ]+?)\s*\]", src)
        # a field is asked for if any language's FCC text uses it, so no placeholder is left empty
        order = ["SENDING AGENCY", "LOCATION", "TIME", "URL"]
        fields = [FIELD_MAP[p] for p in order if p in set(all_ph)]
        text, notes = {}, []
        for code in langs:
            if code in EXCLUDED:
                continue
            t = TRANSCRIBED[code][tid] if code in TRANSCRIBED else data.get(code, {}).get(tid)
            if not t:
                raise SystemExit(f"missing {code} for {tid}")
            text[code] = t
            own = set(re.findall(r"\[\s*([A-Z ]+?)\s*\]", t))
            missing = [p for p in re.findall(r"\[\s*([A-Z ]+?)\s*\]", en) if p not in own]
            if missing:
                notes.append(f"{code}: FCC text omits {', '.join(sorted(set(missing)))}")
            if code in TRANSCRIBED:
                notes.append(f"{code}: {TRANSCRIBED_NOTE}")
        doc = {
            "id": tid,
            "name": name,
            "source": {
                "publisher": "FCC",
                "document": "Required Multilingual Wireless Emergency Alert Templates (January 8, 2025)",
                "url": SOURCE_URL,
                "sha256": digest,
                "version": "2025-01-08",
                "imported": True,
            },
            "fields": fields,
            "languages": list(text.keys()),
            "excluded_languages": EXCLUDED,
            "text": text,
            "source_notes": notes,
            "asl": {"video_url": asl, "source": ASL_SOURCE, "hosting": "link only, not re-hosted"},
        }
        (out_dir / f"{tid}.json").write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{tid}: {len(text)} languages, {len(notes)} source notes")
    index = [{"id": tid, "name": name} for tid, name, _ in TEMPLATES]
    (out_dir / "index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
