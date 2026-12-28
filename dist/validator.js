/** Pure, deterministic validation engine. No DOM, network or browser dependencies. */
export const MAX_ROWS = 5000;
export const MAX_CHARS = 500_000;
export const MIN_YEAR = 1800; // Documented plausibility policy, not an MCA-issued rule.

// MCA/legacy registration codes. Preserve the input code rather than rewriting it.
export const STATES = Object.freeze({
  AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh',
  AS:'Assam', BR:'Bihar', CH:'Chandigarh', CT:'Chhattisgarh', CG:'Chhattisgarh',
  DD:'Daman and Diu (legacy)', DN:'Dadra and Nagar Haveli (legacy)', DL:'Delhi',
  GA:'Goa', GJ:'Gujarat', HR:'Haryana', HP:'Himachal Pradesh', JK:'Jammu and Kashmir',
  JH:'Jharkhand', KA:'Karnataka', KL:'Kerala', LD:'Lakshadweep', LH:'Ladakh',
  MP:'Madhya Pradesh', MH:'Maharashtra', MN:'Manipur', ML:'Meghalaya', MZ:'Mizoram',
  NL:'Nagaland', OR:'Odisha', OD:'Odisha', PY:'Puducherry', PB:'Punjab',
  RJ:'Rajasthan', SK:'Sikkim', TN:'Tamil Nadu', TZ:'Tamil Nadu (Coimbatore)',
  TG:'Telangana', TS:'Telangana', TR:'Tripura', UK:'Uttarakhand', UR:'Uttarakhand',
  UT:'Uttarakhand', UP:'Uttar Pradesh', WB:'West Bengal',
});
export const COMPANY_TYPES = Object.freeze({
  PLC:'Public limited company', PTC:'Private limited company', OPC:'One Person Company',
  GOI:'Central government company', SGC:'State government company',
  NPL:'Non-profit company (Section 8 / legacy Section 25)',
  FLC:'Public limited foreign company incorporated in India',
  FTC:'Private limited foreign company incorporated in India',
  ULL:'Public unlimited liability company', ULT:'Private unlimited liability company',
  GAP:'Public guarantee and association company', GAT:'Private guarantee and association company',
});
export const CIN_PATTERN = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
export const LLPIN_PATTERN = /^[A-Z]{3}-[0-9]{4}$/;
const issue = (field, code, message) => ({field, code, message});
const own = (obj,key) => Object.hasOwn(obj,key);
export function normalize(raw) {
  // Do not silently remove internal punctuation, spaces or map Unicode lookalikes.
  return raw.trim().replace(/[a-z]/g, ch => ch.toUpperCase());
}
export function validateIdentifier(raw, { currentYear = new Date().getFullYear() } = {}) {
  if (typeof raw !== 'string') throw new TypeError('Identifier must be a string.');
  const value = normalize(raw);
  const errors = [], warnings = [];
  const base = {input:raw, value, normalized:raw !== value, kind:'Unknown', listing:null,
    state:null, stateCode:null, year:null, companyType:null, typeCode:null,
    industryCode:null, registrationNumber:null, series:null, errors, warnings};
  const finish = () => ({...base, valid:errors.length === 0});
  if (!value) {
    errors.push(issue('Input','EMPTY','Enter a CIN or LLPIN.'));
    return finish();
  }
  // Length and shape hints identify likely malformed identifiers without inventing data.
  const hasLLPSeparator = value.length <= 12 && /[-–—]/.test(value.slice(2,5));
  const looksCIN = value.length === 21 || (!hasLLPSeparator && (/^[LU][0-9]/.test(value) || /^[A-Z][0-9]{3}/.test(value)));
  const looksLLP = !looksCIN && (hasLLPSeparator || /^[A-Z]{2,4}[-–—]/.test(value) || /^[A-Z]{3}[0-9]/.test(value) ||
    (value.length >= 7 && value.length <= 9 && !/^[A-Z][0-9]/.test(value)));
  if (!looksCIN && !looksLLP) {
    errors.push(issue('Format','UNKNOWN_FORMAT','Expected a 21-character CIN (e.g. U12345TN2024PTC123456) or an 8-character LLPIN (e.g. AAA-1234).'));
    return finish();
  }
  if (looksLLP) {
    base.kind = 'LLP';
    base.companyType = 'Limited Liability Partnership';
    if (value.length !== 8) errors.push(issue('Length','LLPIN_LENGTH',`LLPIN must contain 8 characters including the hyphen; found ${value.length}.`));
    if (!/^[A-Z]{3}/.test(value)) errors.push(issue('Series','LLPIN_SERIES','Characters 1–3 must be three English letters (A–Z).'));
    if (value[3] !== '-') errors.push(issue('Separator','LLPIN_HYPHEN','Character 4 must be an ASCII hyphen (-).'));
    if (!/^[0-9]{4}$/.test(value.slice(4))) errors.push(issue('Sequence','LLPIN_SEQUENCE','Characters 5–8 must be exactly four digits (0–9).'));
    if (LLPIN_PATTERN.test(value)) {
      base.series = value.slice(0,3);
      base.registrationNumber = value.slice(4);
      if (base.registrationNumber === '0000') warnings.push(issue('Sequence','ZERO_SEQUENCE','All-zero sequence matches the pattern; issuance is not verified.'));
    }
    return finish();
  }
  base.kind = 'Company';
  if (value.length !== 21) {
    errors.push(issue('Length','CIN_LENGTH',`CIN must contain 21 characters; found ${value.length}. Check for missing or extra characters.`));
    if (/[^A-Z0-9]/.test(value)) errors.push(issue('Characters','CIN_CHARACTERS','CIN uses only English letters and digits, with no spaces or punctuation.'));
    return finish(); // Fixed offsets are unreliable when length is wrong.
  }
  const listing = value[0], industry = value.slice(1,6), state = value.slice(6,8),
    year = value.slice(8,12), type = value.slice(12,15), registration = value.slice(15,21);
  if (!/^[LU]$/.test(listing)) errors.push(issue('Listing status','CIN_LISTING','Character 1 must be L (listed) or U (unlisted).'));
  else base.listing = listing === 'L' ? 'Listed' : 'Unlisted';
  if (!/^[0-9]{5}$/.test(industry)) errors.push(issue('Industry code','CIN_INDUSTRY','Characters 2–6 must be five digits (0–9).'));
  else base.industryCode = industry;
  if (!/^[A-Z]{2}$/.test(state)) errors.push(issue('State','CIN_STATE_FORMAT','Characters 7–8 must be two English letters.'));
  else if (!own(STATES,state)) errors.push(issue('State','CIN_STATE_UNKNOWN',`State code ${state} is not in the supported registration-code reference.`));
  else { base.state = STATES[state]; base.stateCode = state; }
  if (!/^[0-9]{4}$/.test(year)) errors.push(issue('Year','CIN_YEAR_FORMAT','Characters 9–12 must be four digits (YYYY).'));
  else if (Number(year) < MIN_YEAR || Number(year) > currentYear)
    errors.push(issue('Year','CIN_YEAR_RANGE',`Incorporation year ${year} is outside the plausibility range ${MIN_YEAR}–${currentYear}.`));
  else base.year = Number(year);
  if (!/^[A-Z]{3}$/.test(type)) errors.push(issue('Company type','CIN_TYPE_FORMAT','Characters 13–15 must be three English letters.'));
  else if (!own(COMPANY_TYPES,type)) errors.push(issue('Company type','CIN_TYPE_UNKNOWN',`Company type code ${type} is not in the supported reference.`));
  else { base.companyType = COMPANY_TYPES[type]; base.typeCode = type; }
  if (!/^[0-9]{6}$/.test(registration)) errors.push(issue('Registration','CIN_REGISTRATION','Characters 16–21 must be six digits (0–9).'));
  else {
    base.registrationNumber = registration;
    if (registration === '000000') warnings.push(issue('Registration','ZERO_REGISTRATION','All-zero registration matches the pattern; issuance is not verified.'));
  }
  // Listing is independent of company type. No extra inferred legal restrictions.
  return finish();
}
export function parseBatch(input) {
  if (typeof input !== 'string') throw new TypeError('Batch must be text.');
  if (input.length > MAX_CHARS) return {rows:[], error:`Input exceeds ${MAX_CHARS.toLocaleString('en-IN')} characters. Split it into smaller batches.`, ignored:0};
  const lines = input.split(/\r\n|\n|\r/), rows = [];
  let ignored = 0;
  for (let i=0;i<lines.length;i++) {
    if (!lines[i].trim()) { ignored++; continue; }
    rows.push({line:i+1, input:lines[i]});
    if (rows.length > MAX_ROWS) return {rows:[],error:`Maximum ${MAX_ROWS.toLocaleString('en-IN')} non-empty lines per batch. Split your list and retry.`,ignored};
  }
  return {rows,error:null,ignored};
}
export function validateBatch(input, options = {}) {
  const parsed = parseBatch(input);
  if (parsed.error) return {results:[],error:parsed.error,ignored:parsed.ignored,summary:null};
  const seen = new Map();
  const results = parsed.rows.map(({line,input}) => {
    const result = validateIdentifier(input,options);
    const duplicateOf = seen.get(result.value) ?? null;
    if (duplicateOf === null) seen.set(result.value,line);
    return {...result,line,duplicateOf};
  });
  const valid = results.filter(row => row.valid).length;
  return {results,error:null,ignored:parsed.ignored,summary:{
    total:results.length, valid, invalid:results.length-valid,
    companies:results.filter(row=>row.valid && row.kind==='Company').length,
    llps:results.filter(row=>row.valid && row.kind==='LLP').length,
    duplicates:results.filter(row=>row.duplicateOf!==null).length,
  }};
}
const csvCell = value => {
  let text = String(value ?? '');
  // Protect spreadsheet consumers from CSV formula injection, even on invalid input.
  if (/^[\s\u0000-\u001f]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g,'""') + '"';
};
export function exportCsv(results) {
  const headings = ['Line','Original input','Normalized identifier','Format status','Entity','Listing','State','State code','Incorporation year','Company type','Type code','Industry code','Registration / sequence','LLP series','Duplicate of line','Errors','Warnings'];
  return [headings, ...results.map(r=>[r.line,r.input,r.value,r.valid?'Valid format':'Invalid',r.kind,
    r.listing,r.state,r.stateCode,r.year,r.companyType,r.typeCode,r.industryCode,r.registrationNumber,
    r.series,r.duplicateOf,r.errors.map(e=>e.message).join('; '),r.warnings.map(e=>e.message).join('; ')])]
    .map(row=>row.map(csvCell).join(',')).join('\r\n');
}
