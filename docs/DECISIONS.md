# Engineering decisions and interview preparation

## Why this architecture?

**Static client-side implementation:** This task is deterministic string processing. A server, database or AI inference API would add latency, privacy risk, cost and failure modes without improving format correctness. ES modules separate the browser UI from validation. Use Node's built-in test runner to test the same module that production imports. No framework build step or dependencies makes live edits straightforward.

**Separate parsing and validation:** Input is split on CRLF, LF, or CR, blank lines ignored, original line indices retained. One pass normalizes and validates each row; a Map tracks duplicates. Each CIN uses fixed-length slices. A single generic regex would disallow wrong input but could not say which part is wrong. Short/long CINs are not decoded as if offsets were reliable. Errors have stable codes, fields and human-readable messages.

**Reference tables rather than inferred meanings:** CIN state and company type use supported codes from government material and observed historical registrations. Unknown codes fail the configured reference policy; error wording points to review instead of asserting nonexistence. Registration year plausibility is a documented assumption (1800–current year), not described as official law. The supported list includes conventional and older code spellings; no exact exhaustive MCA state-code list was identified. Industry codes and sequence numbers are format-checked only. LLPIN cannot reveal the CIN-specific metadata.

**Privacy/security:** Browser-only; input is never submitted. DOM textContent renders malformed values safely. Quoting every CSV cell and escaping formula-leading cells helps prevent executable spreadsheet formulas. Long input preview is bounded but CSV retains full original values. No PII persistence.

**Performance:** Complexity is O(n) in input characters plus result search; 25 displayed rows per page. 5,000 rows and 500,000 characters are deliberate memory and UI safeguards. A single in-memory list avoids deduplicating away rows. Validation is deterministic; no request retries or server errors exist. For much bigger batches, consider workers, streaming imports and virtual scrolling.

**UI:** A single primary task, line counter, contextual example, explicit empty state, summary counts, visible error detail, accessible labels/focus styles, responsive mobile cards. Search and filters only change displayed rows. CSV always exports the full validated batch, disabled after input changes until re-validation.

## Concrete bug discovered during testing

The first engine version classified malformed `A1A-1234` as unknown. The CIN/LLPIN type-guessing heuristic considered the initial letter-digit pair before the LLP separator. The test expected an actionable series error. I changed routing to prioritize a nearby LLP separator for short strings before inferring CIN, so the engine now says that the series needs three letters. The test remains as a regression test. This was a real initial AI implementation issue; understand and reproduce it, rather than presenting a fabricated example of human debugging.

## How to modify it live

- Add an observed state code or company type: edit the corresponding frozen mapping in validator.js; add a test with a known real example; npm test.
- Change validation policy: update MIN_YEAR and its tests or move the check to a warning. Document the policy.
- Modify visual appearance: update CSS variables and responsive media queries in styles.css.
- Change page size: update PAGE_SIZE in app.js and test filtering/pagination.
- Add a feature: implement pure logic first, add tests, then wire the UI. Do not add a fake registry lookup.
- Demonstrate a valid company, LLPIN, and mixed failures. Explain why a valid format is not the same as a verified entity.

## Demo preparation (not a script)

Open the site and use a mixed sample. Trace the data flow using the source folders. Try a wrong CIN listing letter, unknown state, future year, and missing LLP hyphen; compare actual error codes. Show duplicate tracking and CSV. Explain why no backend is needed, how you personally reviewed and steered the AI, and what you would improve. Use your own words and only claim work you actually performed. The interview may ask for a live code change.

## Submission checklist

- Public live page (no sign-in).
- Public GitHub source with all application and test files.
- Original, unedited AI conversation Markdown files in ai-chats/, plus share links.
- Your own 5–10 minute screen, face and voice demo, freely watchable without sign-in.
- Verify all links in a signed-out session. FileSure says submissions can only be sent once.
