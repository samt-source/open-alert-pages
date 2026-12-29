# Open Alert Pages

A free, open source tool that helps local emergency managers publish an emergency alert as a web page in English, the 13 languages covered by the FCC's Wireless Emergency Alert (WEA) templates, and American Sign Language (ASL).

Status: early scaffold (v0.0.1). Not ready for real alerts yet.

## Why this exists

Most local Wireless Emergency Alerts still go out in English only. The FCC has published pre-scripted alert templates for 18 common emergencies in English, Arabic, Chinese (Simplified and Traditional), French, German, Haitian Creole, Hindi, Italian, Korean, Portuguese, Russian, Spanish, Tagalog and Vietnamese, plus ASL video templates. Participating wireless carriers must support them by June 12, 2028.

The FCC also recommends that alert originators publish a web page with the translations and put its link in the alert. Small counties, towns, tribes and water systems often have no tool for that. This project is that tool.

## How it works

1. Pick an alert type, for example Boil Water.
2. Fill in the blanks in English, such as the area and the time, as the FCC templates do.
3. Get a mobile friendly page with the official FCC wording in every supported language and a link to the ASL video.
4. Copy the short link into your alert, sent through your existing alert software.

It works next to any alert vendor. Nothing to integrate or replace.

## Principles

- **Official wording only.** Template text comes from the FCC unchanged. The tool never machine translates alert text.
- **Fill-in fields stay in English,** following FCC guidance.
- **No personal data.** Pages are static files.
- **One link per incident.** Updates and the "lifted" notice go on the same page.
- **A record of what the public saw.** Each published page gets an audit record (who, when, which template and version, and a fingerprint of the page).
- **Accessible** by design (screen readers, contrast, captions).

## Repository layout

| Folder | Contents |
|---|---|
| `templates/` | FCC alert templates as JSON, one file per alert type, plus the schema |
| `asl/` | References to the FCC ASL video templates |
| `phrases/` | Page labels and update phrases (each translation must be professionally reviewed) |
| `app/` | The web form that builds a page |
| `site/` | Generated pages (output) |
| `records/` | Audit records for published pages |
| `tests/` | Checks that template text matches the FCC baseline |
| `docs/` | Requirements traceability, setup guide, privacy and accessibility notes |

## Try it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/app/
```

## Important

This tool helps publish information. The sending agency remains responsible for every alert it issues. Translations shown in this repository are placeholders until imported from the official FCC template files; do not use the scaffold for real alerts.

## License

Code: Apache License 2.0 (see `LICENSE` and `NOTICE`). Phrase translations contributed to this project: CC BY 4.0. FCC template wording is attributed to the FCC.

## Contact

Sam Timothy, Sysfleet Consulting LLC · samt@sysfleets.com · ORCID [0009-0007-2851-9401](https://orcid.org/0009-0007-2851-9401)
