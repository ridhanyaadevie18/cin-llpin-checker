import test from 'node:test';
import assert from 'node:assert/strict';
import { validateIdentifier as validate, validateBatch, parseBatch, exportCsv, STATES, COMPANY_TYPES, MAX_ROWS, MAX_CHARS, normalize } from '../dist/validator.js';
const base = 'U74140DL2020PTC123456';
const check = value => validate(value,{currentYear:2026});
const replace = (value,start,end,segment) => value.slice(0,start)+segment+value.slice(end);
const errors = r => r.errors.map(e=>e.code);
test('MCA CIN example decodes all six segments and preserves leading zeroes',()=>{
  const r=check('L17110MH1973PLC019786');
  assert.equal(r.valid,true);
  assert.deepEqual([r.kind,r.listing,r.industryCode,r.state,r.year,r.typeCode,r.registrationNumber],
    ['Company','Listed','17110','Maharashtra',1973,'PLC','019786']);
});
test('MCA public metadata example',()=>assert.deepEqual([check(base).valid,check(base).state,check(base).companyType],[true,'Delhi','Private limited company']));
test('LLPIN has no encoded listing, state or year',()=>{
  const r=check('AAA-1234');assert.equal(r.valid,true);assert.equal(r.kind,'LLP');assert.equal(r.listing,null);
  assert.equal(r.state,null);assert.equal(r.year,null);assert.equal(r.series,'AAA');assert.equal(r.registrationNumber,'1234');
});
test('LLP leading zero preserved',()=>assert.equal(check('ABC-0001').registrationNumber,'0001'));
test('lowercase ASCII and surrounding whitespace normalize',()=>{const r=check('  u74140dl2020ptc123456  ');assert.equal(r.value,base);assert.equal(r.valid,true);assert.equal(r.normalized,true);});
test('normalization does not collapse internal spaces or Unicode lookalikes',()=>assert.equal(normalize(' ßа ab '),'ßа AB'));
test('empty is rejected',()=>assert.deepEqual(errors(check('  ')),['EMPTY']));
test('unknown identifier explains expected formats',()=>assert.deepEqual(errors(check('123')),['UNKNOWN_FORMAT']));
test('short CIN length rejected without misleading offset fields',()=>{const r=check(base.slice(0,-1));assert.deepEqual(errors(r),['CIN_LENGTH']);assert.equal(r.state,null);});
test('long CIN length rejected',()=>assert.ok(errors(check(base+'1')).includes('CIN_LENGTH')));
test('internal whitespace and punctuation are not silently removed',()=>{assert.ok(!check(base.slice(0,8)+' '+base.slice(8)).valid);assert.ok(!check('U74140DL-2020PTC123456').valid);});
test('bad listing, industry, state format, year format, type format, registration',()=>{
  const r=check('X74A40D120A0P1C12345X');
  assert.deepEqual(errors(r),['CIN_LISTING','CIN_INDUSTRY','CIN_STATE_FORMAT','CIN_YEAR_FORMAT','CIN_TYPE_FORMAT','CIN_REGISTRATION']);
});
test('unknown state and type reported together with future year',()=>assert.deepEqual(errors(check('U12345XX2035ABC123456')),['CIN_STATE_UNKNOWN','CIN_YEAR_RANGE','CIN_TYPE_UNKNOWN']));
for(const year of ['0000','1799','2027','9999'])test('implausible year '+year,()=>assert.ok(errors(check(replace(base,8,12,year))).includes('CIN_YEAR_RANGE')));
for(const year of ['1800','1850','1956','2026'])test('year boundary accepted '+year,()=>assert.ok(check(replace(base,8,12,year)).valid));
for(const [code,name] of Object.entries(STATES))test('state map '+code,()=>{const r=check(replace(base,6,8,code));assert.equal(r.valid,true);assert.equal(r.state,name);});
for(const [code,name] of Object.entries(COMPANY_TYPES))test('type map '+code,()=>{const r=check(replace(base,12,15,code));assert.equal(r.valid,true);assert.equal(r.companyType,name);});
test('unlisted PLC is not misclassified as private',()=>{const r=check(replace(base,12,15,'PLC'));assert.equal(r.valid,true);assert.equal(r.listing,'Unlisted');assert.equal(r.companyType,'Public limited company');});
test('old Telangana incarnation and legacy Tamil Nadu are not rejected',()=>{assert.ok(check('U64203TG2005PTC047908').valid);assert.ok(check('U52110TZ1989PTC002498').valid);});
test('Ladakh governmental example',()=>{const r=check('U74999LH2021GOI011282');assert.equal(r.state,'Ladakh');assert.equal(r.valid,true);});
test('zero serial only warns because assignment is not verifiable',()=>{const r=check('AAA-0000');assert.equal(r.valid,true);assert.equal(r.warnings[0].code,'ZERO_SEQUENCE');});
test('six zero registration only warns',()=>{const r=check(base.slice(0,-6)+'000000');assert.equal(r.valid,true);assert.equal(r.warnings[0].code,'ZERO_REGISTRATION');});
for(const [value,code] of [['AAA1234','LLPIN_HYPHEN'],['AA-1234','LLPIN_LENGTH'],['AAA–1234','LLPIN_HYPHEN'],['A1A-1234','LLPIN_SERIES'],['AAA-12A4','LLPIN_SEQUENCE'],['AAA-12345','LLPIN_LENGTH'],['ＡAA-1234','LLPIN_SERIES']])test('invalid LLPIN '+value,()=>{const r=check(value);assert.equal(r.valid,false);assert.ok(errors(r).includes(code),errors(r).join(','));});
test('CRLF, LF, CR, blank lines, duplicates, original lines',()=>{
 const r=validateBatch(base+'\r\n\r\n'+base.toLowerCase()+'\rAAA-1234\nwrong\n',{currentYear:2026});
 assert.deepEqual(r.results.map(x=>x.line),[1,3,4,5]);assert.equal(r.results[1].duplicateOf,1);
 assert.deepEqual(r.summary,{total:4,valid:3,invalid:1,companies:2,llps:1,duplicates:1});assert.equal(r.ignored,2);
});
test('batch duplicates do not change validity or remove entries',()=>{const r=validateBatch('AAA-1234\naaa-1234');assert.equal(r.summary.valid,2);assert.equal(r.summary.duplicates,1);});
test('empty batch contains no result rows',()=>assert.equal(validateBatch(' \r\n\t').summary.total,0));
test('5000 rows accepted and 5001 rejected as a whole',()=>{
 const accepted=Array(MAX_ROWS).fill('AAA-1234').join('\n');
 const r=validateBatch(accepted);assert.equal(r.summary.total,MAX_ROWS);
 assert.equal(r.summary.duplicates,MAX_ROWS-1);
 const rejected=validateBatch(accepted+'\nAAA-1234');assert.equal(rejected.results.length,0);assert.match(rejected.error,/Maximum/);
});
test('character limit rejected before parsing',()=>assert.match(parseBatch('x'.repeat(MAX_CHARS+1)).error,/Input exceeds/));
test('CSV quotes, original, newlines, formulas and leading zeroes',()=>{
 const rows=validateBatch('=2+3\n"a",b\nAAA-0001').results;
 const csv=exportCsv(rows);
 assert.match(csv,/"'=2\+3"/);assert.ok(csv.includes('"""a"",b"'));assert.ok(csv.includes('"0001"'));assert.ok(csv.includes('\r\n'));
});
test('non-string invalid API usage is explicit',()=>assert.throws(()=>validate(null),TypeError));
