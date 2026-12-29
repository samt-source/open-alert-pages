# Requirements and traceability

Each requirement traces to its source. Status: planned unless noted.

| ID | Requirement | Source | Status |
|---|---|---|---|
| R1 | Support the 18 FCC multilingual WEA alert types | FCC WEA multilingual implementation order (Federal Register, Dec 10, 2025) | Scaffold: 1 of 18 |
| R2 | Support English, the 13 FCC languages, and ASL | FCC WEA Third Report and Order (2023) | Scaffold |
| R3 | Keep fill-in fields (place, time) in English | FCC fillable template guidance | Scaffold |
| R4 | Publish translations on a web page linked from the alert | FCC guidance to alert originators | Scaffold |
| R5 | Use FCC wording unchanged; no machine translation of alert text | Project principle (accuracy, liability) | Planned: tests/check_templates.py |
| R6 | One link per incident; status active, updated, lifted, archived | Project principle (operations) | Planned |
| R7 | Static output that stays up under traffic surges | Project principle (reliability) | Planned |
| R8 | No personal data collected | Project principle (privacy) | Planned |
| R9 | Accessible pages (screen reader, contrast, captions) | ADA Title II web accessibility rule | Planned |
| R10 | Audit record per published page with a page fingerprint | Project principle (auditability; AAAR) | Planned |
| R11 | Works with any alert vendor by pasting a link | Project principle (interoperability) | Scaffold |

Deadline context: participating wireless carriers must support the multilingual templates by June 12, 2028 (FCC Public Notice DA 25-1078). Alert originators may choose to use them.
