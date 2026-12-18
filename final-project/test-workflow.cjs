const fs=require('fs'),vm=require('vm'),assert=require('assert');
let memory={},nodes={};
function node(id){return nodes[id]??=( {classList:{add(){},remove(){}},innerHTML:'',textContent:'',checked:false,disabled:false} )}
const ctx={console,document:{getElementById:node},localStorage:{setItem:(k,v)=>memory[k]=v,getItem:k=>memory[k]},URL,Blob,setTimeout,Date};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/data.js','utf8')+fs.readFileSync('dist/workflow.js','utf8'),ctx);
const result=vm.runInContext('analyze(SAMPLE)',ctx);console.log(result.clusters.map(c=>[c.name,c.rows.length]),result.feeRows.map(r=>r.id),result.result.weekly_pulse);
assert.equal(result.clusters.length,5);assert.equal(result.feeRows.length,3);assert.equal(result.quotes.length,3);assert.equal(result.result.explanation_bullets.length,6);assert(result.result.weekly_pulse.split(/\s+/).length<=250);
vm.runInContext('render();perform()',ctx);assert.equal(Object.keys(memory).length,0);
nodes.ack.checked=true;vm.runInContext('perform()',ctx);assert.equal(Object.keys(memory).length,1);
vm.runInContext('resetGate();perform()',ctx);assert.equal(Object.keys(memory).length,1);
nodes.ack.checked=true;vm.runInContext('perform()',ctx);assert.equal(Object.keys(memory).length,1);
assert.equal(vm.runInContext('parseCSV('+JSON.stringify(fs.readFileSync('dist/reviews.csv','utf8'))+').length',ctx),12);
assert.equal(vm.runInContext('analyze(SAMPLE.filter(r=>r.id==="R02")).grounded',ctx),false);
const r=result.result;fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/weekly_product_pulse.md','# '+r.weekly_pulse);
fs.writeFileSync('evidence/fee_explainer.md',vm.runInContext('feeText(output.result)',ctx));
fs.writeFileSync('evidence/notes_entry_preview.json',JSON.stringify(r,null,2));
fs.writeFileSync('evidence/email_draft_preview.txt',vm.runInContext('emailText(output.result)',ctx));
fs.writeFileSync('evidence/approval_test.txt','PASS: 12 CSV rows read; 5 themes; 3 brokerage feedback items; 3 verbatim excerpts; <=250 words; 6 bullets; pre-approval writes blocked; approved writes recorded locally; duplicate run not repeated; unsupported fee signal gated.\nNotes & Gmail adapters simulated; this is a test receipt, not external service evidence.\n');
console.log('PASS')
