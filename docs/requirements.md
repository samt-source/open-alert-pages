# Requirements and traceability

Each requirement traces to its source. Status: planned unless noted.

| ID | Requirement | Source | Status |
|---|---|---|---|
| R1 | Support the 18 FCC multilingual WEA alert types | FCC WEA multilingual implementation order (Federal Register, Dec 10, 2025) | Done: 18 of 18 |
| R2 | Support English, the 13 FCC languages, and ASL | FCC WEA Third Report and Order (2023) | Done: English plus all 13 languages and ASL links; Arabic and Hindi transcribed from page images, native speaker review pending |
| R3 | Keep fill-in fields (place, time) in English | FCC fillable template guidance | Done |
| R4 | Publish translations on a web page linked from the alert | FCC guidance to alert originators | Done |
| R5 | Use FCC wording unchanged; no machine translation of alert text | Project principle (accuracy, liability) | Done: tools/import_fcc.py, tests/check_templates.py |
| R6 | One link per incident; status active, updated, lifted | Project principle (operations) | Done (archive planned) |
| R7 | Static output that stays up under traffic surges | Project principle (reliability) | Done: single static HTML file |
| R8 | No personal data collected | Project principle (privacy) | Done: runs in the browser, sends nothing |
| R9 | Accessible pages (screen reader, contrast, captions) | ADA Title II web accessibility rule | Partial: lang and dir tags, headings, language menu; formal audit planned |
| R10 | Audit record per published page with a page fingerprint | Project principle (auditability; AAAR) | Done: record per revision, chained to the previous page hash; tools/verify_record.py |
| R11 | Works with any alert vendor by pasting a link | Project principle (interoperability) | Done |

Deadline context: participating wireless carriers must support the multilingual templates by June 12, 2028 (FCC Public Notice DA 25-1078). Alert originators may choose to use them.
