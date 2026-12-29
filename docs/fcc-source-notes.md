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

## Arabic and Hindi (transcribed, not read from the text layer)

- **Arabic:** the PDF text layer stores Arabic in visual (reversed) order and breaks ligatures, so it cannot be copied. The text in `templates/transcribed/ar.json` was transcribed from 400 dpi images of each table cell and checked word by word against Tesseract OCR.
- **Hindi:** the PDF text layer maps several Devanagari glyphs incorrectly (for example the vowel sign i). The text in `templates/transcribed/hi.json` was transcribed the same way.
- Source typos are kept as printed: Hindi tornado emergency repeats "से से"; Hindi storm surge writes "बचनेके" with no space; Hindi boil water writes "फार्मूल" in its second use.
- Arabic and Tagalog 911 outage text include [TIME] although English does not, so the builder asks for a time on that alert.
- Native speaker review of Arabic and Hindi is recommended before an agency relies on them.

