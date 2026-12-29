# Notes on the FCC source text

Found while importing the FCC file "Required Multilingual Wireless Emergency Alert Templates" (January 8, 2025). The tool keeps the FCC wording unchanged; these are listed so alert originators know what each translation includes.

## Translations that omit a fill-in field

| Template | Note |
|---|---|
| Fire warning | ko: FCC text omits SENDING AGENCY |
| Hazardous materials warning | de: FCC text omits LOCATION, TIME |
| Hazardous materials warning | ru: FCC text omits TIME |
| Severe thunderstorm warning | ko: FCC text omits SENDING AGENCY |
| Test alert | it: FCC text omits SENDING AGENCY |

## Other observations

- Tagalog 911 outage includes [TIME], which the English 911 outage template does not have.
- German tornado emergency, flash flood warning and storm surge warning place [URL] before the final period.
- German storm surge warning contains "zuwerden" (likely "zu werden").
- Some translations write "[ URL]" with a space inside the brackets; the tool treats it as [URL].

## Not imported

- **Arabic:** the PDF text layer stores Arabic in visual (reversed) order, so it cannot be copied reliably.
- **Hindi:** the PDF text layer maps several Devanagari glyphs incorrectly (for example the vowel sign i), so it cannot be copied reliably.

Both will be added when a verified Unicode source is available.
