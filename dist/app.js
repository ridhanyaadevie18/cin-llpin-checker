import {parseBatch, validateBatch, exportCsv, MAX_CHARS} from './validator.js';

const $ = id => document.getElementById(id);
const input = $('identifiers'), form = $('check-form'), announcement = $('announcement');
const sample = [
  'L17110MH1973PLC019786','U62013MH2023PTC411571','AAA-1234',
  'U74999TN2024OPC123456','U12345XX2035ABC123456','AA-1234',
  '  u74140dl2020ptc123456  ','AAA-1234'
].join('\n');
const PAGE_SIZE = 25;
const previewText = text => text.length > 180 ? text.slice(0,180) + '… (full value in CSV)' : text;
let results = [], summary = null, filter = 'all', page = 1, submittedInput = null;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = String(text);
  if (className) node.className = className;
  return node;
}
function announce(text){ announcement.textContent = text; }
function clearError(){ $('input-error').hidden = true; input.removeAttribute('aria-invalid'); }
function showError(message){ $('input-error').textContent=message; $('input-error').hidden=false; input.setAttribute('aria-invalid','true'); announce(message); }
function updateCount(){
  const parsed = parseBatch(input.value);
  $('count').textContent = parsed.error ? 'Batch too large' : `${parsed.rows.length.toLocaleString('en-IN')} ${parsed.rows.length === 1 ? 'entry' : 'entries'}`;
  if (submittedInput !== null) $('stale').hidden = input.value === submittedInput;
  // Export describes the shown results only and is disabled when input has changed.
  $('export').disabled = !results.length || input.value !== submittedInput;
}
function resetResults(){
  results=[]; summary=null; filter='all'; page=1; submittedInput=null;
  $('result-content').hidden=true; $('empty').hidden=false;
  $('results-sub').textContent='Your decoded identifiers will appear here.';
  $('export').disabled=true; $('search').value=''; $('stale').hidden=true;
  $('rows').replaceChildren(); clearError(); updateCount();
}
function setFilter(next){filter=next;page=1;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===next)));renderRows();}
function renderStats(){
  $('metrics').replaceChildren(...[
    ['Total entries',summary.total,'',`${summary.companies} companies · ${summary.llps} LLPs (valid)`],
    ['Valid format',summary.valid,'good',summary.total ? `${Math.round(summary.valid/summary.total*100)}% of entries` : ''],
    ['Invalid',summary.invalid,'bad','Needs correction'],
    ['Duplicates',summary.duplicates,'duplicate','Repeated normalized values'],
  ].map(([label,value,style,note])=>{
    const cell=el('div',null,'metric '+style);
    cell.append(el('span',label),el('strong',value.toLocaleString('en-IN')),el('small',note));return cell;
  }));
  $('results-sub').textContent=`${summary.total.toLocaleString('en-IN')} identifiers checked. ${summary.invalid} need correction.`;
}
function detail(r){
  const node=el('details',null,'row-detail'+(!r.valid?' error-detail':''));
  const title = r.errors.length ? `${r.errors.length} ${r.errors.length===1?'issue':'issues'} — view details` : 'View decoded fields';
  node.append(el('summary',title));
  if (r.errors.length){
    const list=el('ul'); r.errors.forEach(e=>list.append(el('li',e.message))); node.append(list);
  }
  if (r.normalized) node.append(el('div',`Original: ${previewText(r.input)}`,'detail-line'));
  if(r.industryCode!==null) node.append(el('div',`Industry / NIC: ${r.industryCode}`,'detail-line'));
  if(r.series!==null) node.append(el('div',`LLP series: ${r.series}`,'detail-line'));
  if(r.registrationNumber!==null) node.append(el('div',`Registration / sequence: ${r.registrationNumber}`,'detail-line'));
  if(r.kind==='LLP') node.append(el('div','Listing, state and year are not encoded.','detail-line'));
  r.warnings.forEach(w=>node.append(el('div',w.message,'detail-line')));
  if(!r.valid) node.open=true;
  return node;
}
function makeRow(r){
  const tr=el('tr');
  const first=el('td'); first.append(el('span',`Line ${r.line}`,'row-line'),el('code',previewText(r.value) || '(empty)'),detail(r));
  if(r.duplicateOf!==null) first.append(el('span',`Duplicate of line ${r.duplicateOf}`,'dup-tag'));
  tr.append(first);
  const status=el('td');status.dataset.label='Status';status.append(el('span',r.valid?'✓ Valid':'! Invalid','status '+(r.valid?'valid':'invalid')));tr.append(status);
  const fields=[['Entity',r.kind],['Listing',r.listing],['State',r.state? `${r.state} (${r.stateCode})` : null],
    ['Year',r.year],['Company type',r.companyType? r.companyType+(r.typeCode?` (${r.typeCode})`:''):null]];
  fields.forEach(([label,value])=>{const td=el('td',value??(r.kind==='LLP'?'N/A':'—'));td.dataset.label=label;tr.append(td);});
  return tr;
}
function renderRows(){
  const query=$('search').value.trim().toLowerCase();
  const filtered=results.filter(r=>{
    if(filter==='valid'&&!r.valid || filter==='invalid'&&r.valid || filter==='duplicate'&&r.duplicateOf===null) return false;
    if(!query)return true;
    return [r.input,r.value,r.kind,r.listing,r.state,r.year,r.companyType,r.industryCode,r.registrationNumber,...r.errors.map(e=>e.message)].some(v=>String(v??'').toLowerCase().includes(query));
  });
  const pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));page=Math.min(page,pages);
  const start=(page-1)*PAGE_SIZE,end=Math.min(start+PAGE_SIZE,filtered.length);
  $('rows').replaceChildren(...filtered.slice(start,end).map(makeRow));
  $('no-matches').hidden=filtered.length!==0;
  $('page-info').textContent=filtered.length?`Showing ${start+1}–${end} of ${filtered.length.toLocaleString('en-IN')} · Page ${page} of ${pages}`:'0 matching entries';
  $('prev').disabled=page===1;$('next').disabled=page===pages;
}
function run(){
  clearError();
  const batch=validateBatch(input.value);
  if(batch.error){showError(batch.error);return;}
  if(!batch.results.length){resetResults();showError('Enter at least one CIN or LLPIN before validating.');input.focus();return;}
  results=batch.results;summary=batch.summary;submittedInput=input.value;page=1;
  $('search').value='';$('result-content').hidden=false;$('empty').hidden=true;
  $('stale').hidden=true;$('export').disabled=false;renderStats();setFilter('all');
  announce(`Validation complete: ${summary.total} checked, ${summary.valid} valid, ${summary.invalid} invalid, ${summary.duplicates} duplicates.`);
}
input.addEventListener('input',()=>{clearError();$('file-status').hidden=true;updateCount();});
form.addEventListener('submit',event=>{event.preventDefault();run();});
input.addEventListener('keydown',event=>{if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();run();}});
$('clear').addEventListener('click',()=>{input.value='';$('file').value='';$('file-status').hidden=true;resetResults();announce('Input and results cleared.');input.focus();});
$('sample').addEventListener('click',()=>{input.value=sample;clearError();$('file-status').hidden=true;updateCount();run();});
$('file').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  const current=input.value;
  try {
    if(file.size>MAX_CHARS*4)throw new Error('File is too large. Use a smaller text file.');
    const text=await file.text();
    if(text.length>MAX_CHARS)throw new Error('Text file exceeds the input limit.');
    if(input.value!==current)return; // Avoid overwriting edits during asynchronous file reads.
    input.value=text;clearError();updateCount();
    $('file-status').textContent=`Imported ${file.name}. Select Validate identifiers to check it.`;$('file-status').hidden=false;
  } catch(error){showError(error.message||'Could not read this file.');}
  finally {event.target.value='';}
});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>setFilter(button.dataset.filter)));
$('search').addEventListener('input',()=>{page=1;renderRows();});
$('prev').addEventListener('click',()=>{if(page>1){page--;renderRows();}});
$('next').addEventListener('click',()=>{page++;renderRows();});
$('export').addEventListener('click',()=>{
  if(input.value!==submittedInput||!results.length)return;
  const url=URL.createObjectURL(new Blob(['\uFEFF',exportCsv(results)],{type:'text/csv;charset=utf-8'}));
  const link=el('a');link.href=url;link.download='cin-llpin-validation.csv';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);announce('CSV export generated for the full batch.');
});
updateCount();
