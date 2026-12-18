'use strict';
const DATE='2026-12-18', START='2026-09-25', SUBJECT='Weekly Product Pulse + Customer Clarification — Groww';
const THEMES=[
 ['Pricing & charges',/brokerage|fee|charges?|expense ratio|exit load|stamp duty/i,'Clarify the total estimated charges before order confirmation.'],
 ['Payments & settlement',/payment|withdraw|transfer|funding|pending|settlement/i,'Add transaction milestones and clear expected settlement times.'],
 ['Trading features & usability',/feature|scalping|scalper|strike price|lot purchase|interface|watchlist|limit/i,'Prioritize requested controls and usability improvements after validating demand.'],
 ['Execution & portfolio reliability',/sell on time|missing|portfolio|execution|order failed|shares not/i,'Investigate execution failures and reconcile holdings with transaction records.'],
 ['Support & other',/support|resolution|response|help/i,'Create a triage queue with ownership, next-update times and escalation rules.']
];
const FEE='Equity brokerage charged per executed order (buy and sell separately)';
const BULLETS=[
 'Brokerage is Groww’s processing fee for an executed stock order; a buy and a sell are separate orders.',
 'For standard Indian equity orders (delivery or intraday), brokerage is calculated at 0.1% of order value, capped at ₹20 per executed order.',
 'If that calculation is below ₹5, the applicable minimum is the lesser of ₹5 and 2.5% of trade value.',
 'Example: a ₹10,000 buy and a ₹10,000 sell incur ₹10 brokerage each, or ₹20 total before other charges.',
 'Applicable taxes, exchange fees and delivery-sale DP fees are separate; the ₹20 cap is on standard brokerage, not the total cost.',
 'Special routes and categories can differ: UPI Mandate balance orders are listed at 1% without a cap. Check the current tariff and calculator for the actual order.'
];
const el=id=>document.getElementById(id);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label)=>/^https?:\/\//i.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+safe(url)+'">'+safe(label)+'</a>':safe(label);
let rows=SAMPLE.slice(), output=null, state='pending', approvedRecord=null;
function parseCSV(txt){
 let out=[], row=[], cell='', quoted=false;
 txt=txt.replace(/^\uFEFF/,'');
 for(let i=0;i<txt.length;i++){const c=txt[i];if(c==='"'){if(quoted&&txt[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
 else if(c===','&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))out.push(row);row=[];cell=''}else cell+=c}
 if(quoted)throw Error('Unclosed quoted CSV cell.');row.push(cell);if(row.some(x=>x.trim()))out.push(row);
 const keys=out.shift()||[];if(!['id','date','review_text','source_url'].every(k=>keys.includes(k)))throw Error('CSV needs id, date, review_text and source_url columns.');
 const seen=new Set();return out.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]||'']))).filter(r=>{if(!r.id||!r.review_text||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||r.date<START||r.date>DATE||seen.has(r.id))return false;seen.add(r.id);return true})
}
function classify(r){const txt=r.review_text;return THEMES.find(t=>t[1].test(txt))?.[0]||THEMES[4][0]}
function analyze(rs){
 const clusters=THEMES.map(t=>({name:t[0],action:t[2],rows:rs.filter(r=>classify(r)===t[0])})).filter(t=>t.rows.length).sort((a,b)=>b.rows.length-a.rows.length);
 const top=clusters.slice(0,3), feeRows=rs.filter(r=>/brokerage/i.test(r.review_text)&&/charg|buy|sell|order/i.test(r.review_text));
 const grounded=feeRows.length>=2;
 const quotes=top.flatMap(t=>t.rows.filter(r=>r.verbatim_excerpt).slice(0,1));for(const r of rs)if(quotes.length<3&&r.verbatim_excerpt&&!quotes.includes(r))quotes.push(r);
 const summary=top.map(t=>t.name+' ('+t.rows.length+'/'+rs.length+')').join('; ');
 const observation=grounded?'Multiple users question per-order brokerage, particularly separate buy/sell costs and small orders. This signals unclear cost expectations, not proof of incorrect charges.':'No recurring equity brokerage signal was detected. Do not invent an explanation.';
 const action=top.map(t=>t.action);
 const pulse='WEEKLY PRODUCT PULSE — GROWW\nWeek ending 18 December 2026\n\nTop themes: '+summary+'.\n\nEvidence:\n'+quotes.map(r=>'• “'+r.verbatim_excerpt+'” ('+r.id+', '+r.platform+', '+r.date+')').join('\n')+'\n\nKey observation: '+observation+'\n\nAction ideas:\n'+action.map((a,i)=>(i+1)+'. '+a).join('\n')+'\n\nMethod: '+rs.length+' public feedback items in a 12-week sampling window; one primary theme per review. Small, non-representative sample; no claim of week-on-week change.';
 const result={date:DATE,top_themes:top.map(t=>({theme:t.name,count:t.rows.length})),weekly_pulse:pulse,identified_fee_issue:grounded?FEE:'No supported recurring brokerage issue',explanation_bullets:grounded?BULLETS:[],source_links:grounded?[SOURCES.pricing,SOURCES.help]:[],last_checked:DATE};
 return {clusters,top,quotes,feeRows,grounded,result}
}
function exportFile(name,body,type='text/plain'){const blob=new Blob([body],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),0)}
function feeText(r){return r.identified_fee_issue+'\n\n'+r.explanation_bullets.map(b=>'• '+b).join('\n')+'\n\nOfficial sources:\n'+r.source_links.join('\n')+'\nLast checked: '+r.last_checked}
function emailText(r){return 'Subject: '+SUBJECT+'\nTo: [add internal recipient]\n\nHi Product & Support team,\n\n'+r.weekly_pulse+'\n\nREUSABLE CUSTOMER SUPPORT SNIPPET\n'+feeText(r)+'\n\nRegards,\nProduct Operations'}
function notesText(r){return '# Groww product pulse log\n\n'+JSON.stringify(r,null,2)}
function renderTable(){el('reviewTable').innerHTML=rows.map(r=>'<tr><td>'+safe(r.date)+'</td><td>'+safe(r.review_text)+'</td><td>'+link(r.source_url,r.platform||'Source')+'</td></tr>').join('')}
function resetGate(){state='pending';approvedRecord=null;el('ack').checked=false;el('approve').disabled=true;el('decline').disabled=false;el('ack').disabled=false;el('approvalBadge').className='badge';el('approvalBadge').textContent='Pending approval';el('actionStatus').textContent='';el('receipts').classList.add('hidden')}
function render(){
 output=analyze(rows);const {clusters,top,quotes,feeRows,grounded,result:r}=output;resetGate();
 el('result').classList.remove('hidden');el('metrics').innerHTML=[['Feedback items',rows.length],['Themes',clusters.length],['Brokerage signal',feeRows.length],['Evidence excerpts',quotes.length]].map(([k,v])=>'<div class="metric"><strong>'+v+'</strong><span>'+k+'</span></div>').join('');
 el('bars').innerHTML=clusters.map(t=>'<div class="bar-row"><span>'+safe(t.name)+'</span><div class="track"><div class="fill" style="width:'+100*t.rows.length/rows.length+'%"></div></div><strong>'+t.rows.length+'</strong></div>').join('');
 el('quotes').innerHTML=quotes.map(q=>'<blockquote>“'+safe(q.verbatim_excerpt)+'”<br><small>'+safe(q.id)+' · '+safe(q.date)+' · '+link(q.source_url,q.platform||'Source')+'</small></blockquote>').join('')||'<p>No verified excerpts supplied.</p>';
 el('feeSignal').innerHTML='<h3>'+safe(r.identified_fee_issue)+'</h3><p>'+feeRows.length+' feedback items match brokerage terms: '+feeRows.map(q=>link(q.source_url,q.id)).join(', ')+'. '+(grounded?'The support explainer is generated only from this confirmed recurring signal.':'Insufficient evidence; approval is disabled.')+'</p>';
 el('pulse').innerHTML='<p style="white-space:pre-wrap">'+safe(r.weekly_pulse)+'</p>';el('wordCount').textContent=r.weekly_pulse.trim().split(/\s+/).length+' words';
 el('explainer').innerHTML=grounded?'<h3>'+safe(FEE)+'</h3><ul>'+BULLETS.map(b=>'<li>'+safe(b)+'</li>').join('')+'</ul><small>Official sources: '+link(SOURCES.pricing,'Pricing')+' · '+link(SOURCES.help,'Brokerage help')+'<br>Last checked: 18 December 2026</small>':'<p class="error">Insufficient recurring signal. No explainer generated.</p>';
 el('payload').textContent=JSON.stringify({tool_calls:[{name:'notes.append',arguments:r},{name:'gmail.create_draft',arguments:{subject:SUBJECT,body:emailText(r),send:false}}]},null,2);
 el('ack').disabled=!grounded||quotes.length<3;el('downloadExplainer').disabled=!grounded;el('inputStatus').textContent='Analyzed '+rows.length+' feedback items. Review outputs before approval.';
}
function perform(){if(state!=='pending'||!el('ack').checked||!output?.grounded||output.quotes.length<3)return;el('approve').disabled=true;const r=output.result, key='feedback-run-'+JSON.stringify(r);try{const prev=localStorage.getItem(key);if(prev){approvedRecord=JSON.parse(prev);el('actionStatus').textContent='Identical run already approved; existing receipt restored (no duplicate writes).'}else{approvedRecord={approved_at:new Date().toISOString(),notes:r,email:{subject:SUBJECT,body:emailText(r),status:'draft'},mode:'simulation'};localStorage.setItem(key,JSON.stringify(approvedRecord));el('actionStatus').textContent='Approval recorded. Local Notes append and unsent draft created.'}state='approved';el('approvalBadge').textContent='Approved · simulated';el('approvalBadge').className='badge good';el('decline').disabled=true;el('ack').disabled=true;el('notesResult').textContent=notesText(approvedRecord.notes);el('emailResult').textContent=approvedRecord.email.body;el('receipts').classList.remove('hidden')}catch(e){el('actionStatus').textContent='Local write failed: '+e.message;el('approve').disabled=false}}
el('sample').onclick=()=>{rows=SAMPLE.slice();renderTable();el('inputStatus').textContent='Sample loaded. Run analysis.';el('result').classList.add('hidden');resetGate()};
el('file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>1000000)throw Error('CSV must be under 1MB.');const parsed=parseCSV(await f.text());if(!parsed.length)throw Error('No valid rows in the sampling window.');rows=parsed;renderTable();el('result').classList.add('hidden');resetGate();el('inputStatus').textContent=rows.length+' valid rows loaded. Run analysis.'}catch(err){el('inputStatus').textContent=err.message}};
el('run').onclick=render;el('ack').onchange=()=>el('approve').disabled=!el('ack').checked||state!=='pending';
el('approve').onclick=perform;el('decline').onclick=()=>{state='rejected';el('approve').disabled=true;el('ack').disabled=true;el('decline').disabled=true;el('approvalBadge').textContent='Rejected';el('actionStatus').textContent='No tool calls executed.'};el('reset').onclick=resetGate;
el('downloadPulse').onclick=()=>exportFile('weekly_product_pulse.md',output.result.weekly_pulse);
el('downloadExplainer').onclick=()=>exportFile('fee_explainer.md',feeText(output.result));
el('downloadNotes').onclick=()=>exportFile('notes_entry.json',JSON.stringify(approvedRecord.notes,null,2),'application/json');
el('downloadEmail').onclick=()=>exportFile('email_draft.txt',approvedRecord.email.body);
renderTable();
