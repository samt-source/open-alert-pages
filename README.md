# Open Alert Pages: Multilingual Emergency Alert Page Builder

**Built on the official multilingual Wireless Emergency Alert (WEA) templates from the Federal Communications Commission (FCC). Not affiliated with the FCC.**

A free, open source tool for local emergency managers. It turns the FCC's official WEA templates into a translated alert page that your alert can link to, keeps one link through updates until the alert is lifted, and writes an audit record of exactly what the public was shown.

Status: v0.3.9, working prototype. Test it in an exercise before using it for a real alert.

**Try it online:** https://sysfleets.com/open-alert-pages/ (builder and demo pages for all 18 alert types)

## What it does

1. **Pick one of the 18 FCC alert types,** such as Boil water advisory or Flash flood warning.
2. **Fill in the blanks in English:** sending agency, location, time. This follows the FCC's fillable templates.
   The builder shows the English alert text with a character count, warns where a field is blank or the FCC text leaves one out, and lets you choose which languages go on the page.
3. **Get one self-contained HTML page** with the FCC's wording in English and all 13 of the FCC's languages (Chinese in both Simplified and Traditional), a language menu, and the FCC's American Sign Language (ASL) video link.
4. **Copy the page's address into your alert,** sent through your existing alert software. Nothing to integrate or replace.
5. **Update the same page** when things change: reopen it, choose Updated or Lifted, add a note. The link stays the same and the page shows its history.
6. **Keep the audit record.** Each revision produces a JSON record with the page's SHA-256 fingerprint, chained to the previous revision. `tools/verify_record.py` checks a page against its record.

Languages included: English, Arabic, Chinese (Simplified), Chinese (Traditional), French, German, Haitian Creole, Hindi, Italian, Korean, Portuguese, Russian, Spanish, Tagalog, Vietnamese. The FCC PDF's text layer cannot be copied reliably for Arabic and Hindi, so those two were transcribed from page images of the same PDF and checked against OCR (`templates/transcribed/`). A native speaker review of those two is welcome (see `docs/fcc-source-notes.md`).

## Try it

```bash
python3 -m http.server 8000
# open http://localhost:8000/app/
```

Everything runs in your browser. Nothing you type is sent anywhere.

## Principles

- **Official wording only.** Template text comes from the FCC unchanged. The tool never machine translates alert text.
- **Fill-in fields stay in English,** as the FCC templates do.
- **One link per incident,** from active through lifted.
- **A verifiable record of what the public saw,** following the Agent Action Audit Record idea: tie the human decision to the exact output that went out ([AAAR](https://github.com/samt-source/agent-action-audit-record)).
- **No personal data.** Pages are static files.

## Repository layout

| Path | Contents |
|---|---|
| `templates/` | The 18 FCC templates as JSON (one file each), `index.json`, and `schema.json` |
| `tools/import_fcc.py` | Rebuilds `templates/` from the FCC PDF, with its SHA-256 recorded |
| `tools/verify_record.py` | Checks a page against its audit record |
| `app/` | The page builder (`index.html`, `builder.js`) |
| `tests/check_templates.py` | Checks every template |
| `docs/` | Requirements traceability, FCC source notes, setup guide |
| `phrases/` | Page labels and update phrases (English; translations to be professionally reviewed) |

## Source

FCC, "Required Multilingual Wireless Emergency Alert Templates," January 8, 2025: https://www.fcc.gov/sites/default/files/FillableAlertTemplates-WEA-MultilingualOrder.pdf. ASL links from the FCC's July 18, 2025 multilingual WEA guidance. Wireless carriers must support these templates by June 12, 2028 (FCC Public Notice DA 25-1078).

## Related work

[SignalForHumanity/multilingual-alert-page](https://github.com/SignalForHumanity/multilingual-alert-page) (December 2026) also builds a translated alert page from the FCC templates. Open Alert Pages adds the status lifecycle on one link, revision history, and chained audit records.

## Important

This tool helps publish information. The sending agency remains responsible for every alert it issues. Not affiliated with the FCC or FEMA.

## License

Code: Apache License 2.0 (see `LICENSE` and `NOTICE`). FCC template wording is a U.S. government work and is attributed to the FCC.

## Contact

Sam Timothy, Sysfleet Consulting LLC · samt@sysfleets.com · ORCID [0009-0007-2851-9401](https://orcid.org/0009-0007-2851-9401)
