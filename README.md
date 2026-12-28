# RegistryLens — CIN & LLPIN Checker

A responsive, browser-local batch validator and decoder for Indian company and LLP identifiers, built for the FileSure AI Builder Internship take-home.

**Live application:** https://cin-llpin-checker.beadedbat2048.chatgpt.site

## What it does

- Paste one CIN or LLPIN per line, mixed in any order. Import a plain-text file or use the built-in sample.
- Checks every identifier, reports all applicable segment errors, and decodes entity type, listing status, state, incorporation year and company type.
- Separates format validity from official registry verification. LLPIN does not encode state, listing status or incorporation year; these fields display N/A.
- Preserves line numbers, normalizes ASCII lowercase and surrounding whitespace only, and flags duplicates without removing any row.
- Search, filter, paginate, and export the full batch as CSV. Identifiers never leave the browser.
- Responsive layout, keyboard-accessible controls, accessible status messages and a format reference.

## Run locally

Node.js 20+; no dependencies, credentials, API keys, or database.

```bash
npm test
npm start
```

Open http://localhost:4173. The source is already deployable static HTML/CSS/ES modules in `dist/`. Serve that directory using any static host. For GitHub Pages, publish the directory through an Actions artifact (or copy it to a Pages branch). For Vercel/Netlify, set the output/publish directory to `dist` and leave build command blank.

## Architecture

```text
Text input / .txt import
         |
parseBatch: limits, line numbers, blank lines
         |
validateIdentifier: normalized segments, code maps, typed errors
         |
validateBatch: duplicate tracking, summary
         |
Browser UI: render, filter, search, paginate, CSV
```

| File | Responsibility |
| --- | --- |
| dist/index.html | Semantic, accessible page structure |
| dist/styles.css | Responsive visual design; desktop table and mobile result cards |
| dist/validator.js | Pure validation engine, mappings, batch parsing, CSV serialization |
| dist/app.js | Browser event handlers, UI state, safe rendering and export |
| test/validator.test.js | Node's built-in unit/integration tests for engine and batch |
| server.js | Local development server only |
| docs/DECISIONS.md | Research, design choices, limitations, verification notes |
| ai-chats/ | Space for original Markdown AI chat exports |

## Validation policy

A CIN has 21 characters: `[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}`.
An LLPIN uses three ASCII letters, a literal hyphen, and four ASCII digits.
The CIN engine checks each position separately to provide granular errors, then applies reference-table and year checks. No checksum or database check is claimed.

- Listing: L or U. Listing and company class are independent.
- Industry / NIC: five digits; not an exhaustive NIC allocation lookup.
- State and type: exact membership in the maintained code reference. Historic observed codes such as TZ, TG, TS, and LH are handled. The map is not a guaranteed exhaustive MCA registry of every legacy value.
- Year: 1800 through the current year (app plausibility policy, not an official MCA cutoff). Pre-1956 incorporations are allowed.
- Registration: six digits; leading zeroes retained. LLP registration sequence is four digits. All-zero sequences are warned about rather than claimed to be unissued.
- No hidden corrections: removed hyphens, punctuation, internal spaces and confusable Unicode are errors. Lowercase ASCII and surrounding whitespace are explicitly normalized.
- A structurally valid identifier can be unassigned, inactive, changed or fabricated. Use the official MCA lookup to confirm legal identity or current status.

## Edge cases & security

The engine validates at most 5,000 non-empty lines and 500,000 characters. Limits reject the entire batch instead of silently truncating it. One row is rendered per entry, including duplicates. Only 25 results render at a time. User values use DOM textContent instead of HTML injection, and CSV fields are quoted and guarded against formula injection. No analytics or remote identifier requests.

## Research references

- [MCA Corporate Data Management metadata](https://www.mcacdm.nic.in/docs/metadata.pdf) — six CIN segments and an example.
- [Annual Survey of Industries instructions, 2022–23, §3.3.3](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf) — CIN structure and 11 ownership codes.
- [MCA Form 3 LLP FAQ](https://www.mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf) — domestic LLPIN example and distinction from foreign entity identifiers.
- [NCLT order](https://nclt.gov.in/gen_pdf.php?filepath=%2FEfile_Document%2Fncltdoc%2Fcasedoc%2F0710102046852022%2F04%2FOrder-Challenge%2F04_order-Challange_004_172260106283218492666acce66c529b.pdf) — OPC example.
- [SEBI filing, 2010, p. 117](https://www.sebi.gov.in/sebi_data/attachdocs/1287469544689.pdf) — historical TZ code example.
- [Ladakh SIDCO order, 2026](https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2026/10/202610291816992114.pdf) — LH example.
- [MCA Find CIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html) and [Find LLPIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html) — actual record lookup.

This is an independent technical demonstration; it is not affiliated with MCA or FileSure and makes no claim of legal or registry verification.
