const KEY = 'lightsBusinessStarterV1';
const $ = id => document.getElementById(id);
const money = n => '$' + Number(n || 0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const num = id => Number($(id).value || 0);

const starter = {
  settings: {rateFirst:1.5,rateSecond:3,rateThird:4,minRoofline:99,minRooflineTrees:150,lightsPerFoot:1.25,takedownPerFoot:.5,takedownMinimum:50,timerPrice:20,perBush:15,perTree:40,perPeak:15,cordPrice:25,farTownAdd:25,depositAmount:50},
  clients: [
    {id:1,name:'Sample Client',phone:'',address:'',city:'McMinnville',status:'lead',quote:0,deposit:0,paid:0,date:'',notes:'Delete me'}
  ],
  expenses: []
};

let state = load();
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(starter); } catch { return structuredClone(starter); } }
function save(){ localStorage.setItem(KEY, JSON.stringify(state)); render(); }
function nextId(rows){ return Math.max(0,...rows.map(r=>r.id||0))+1; }
function clientCosts(id){ return state.expenses.filter(e=>e.clientId===id).reduce((s,e)=>s+Number(e.amount||0),0); }
function totals(){ const gross=state.clients.reduce((s,c)=>s+Number(c.paid||0),0); const costs=state.expenses.reduce((s,e)=>s+Number(e.amount||0),0); return {gross,costs,net:gross-costs}; }

function render(){
  renderClients(); renderMoney(); renderExpenses(); renderSettings(); fillClientSelects();
}
function fillClientSelects(){
  const opts = '<option value="">General / none</option>' + state.clients.map(c=>`<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  $('expClient').innerHTML = opts;
  $('quoteClient').innerHTML = state.clients.map(c=>`<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
}
function renderClients(){
  $('clientList').innerHTML = state.clients.map(c=>{
    const costs=clientCosts(c.id), net=Number(c.paid||0)-costs, balance=Number(c.quote||0)-Number(c.paid||0);
    return `<div class="row"><strong>${escapeHtml(c.name)}</strong> <span class="muted">${escapeHtml(c.status)} · ${escapeHtml(c.city||'')}</span><br>
    Quote ${money(c.quote)} · Paid ${money(c.paid)} · Balance ${money(balance)} · Costs ${money(costs)} · <strong>Net ${money(net)}</strong><br>
    <span class="muted">${escapeHtml(c.address||'')} ${escapeHtml(c.phone||'')}</span><br>
    <button class="small" onclick="editClient(${c.id})">Edit</button>
    <button class="small danger" onclick="deleteClient(${c.id})">Delete</button></div>`;
  }).join('') || '<p>No clients yet.</p>';
}
function renderMoney(){
  const t=totals();
  $('moneySummary').innerHTML = `<div class="grid">
    <div class="stat"><div class="muted">Gross collected</div><div class="money">${money(t.gross)}</div></div>
    <div class="stat"><div class="muted">Costs</div><div class="money">${money(t.costs)}</div></div>
    <div class="stat"><div class="muted">Net</div><div class="money">${money(t.net)}</div></div>
  </div>`;
  const rows = state.clients.filter(c=>Number(c.paid||0)>0 || clientCosts(c.id)>0).map(c=>{
    const costs=clientCosts(c.id); return `<tr><td>${escapeHtml(c.name)}</td><td>${money(c.paid)}</td><td>${money(costs)}</td><td><strong>${money(Number(c.paid||0)-costs)}</strong></td></tr>`;
  }).join('');
  $('breakdown').innerHTML = `<table><tr><th>Client</th><th>Paid</th><th>Costs</th><th>Net</th></tr>${rows}</table><p class="muted">Shared gas/general costs are in overall net, not split per client.</p>`;
}
function renderExpenses(){
  $('expenseList').innerHTML = state.expenses.map(e=>{
    const c=state.clients.find(x=>x.id===e.clientId);
    return `<div class="row"><strong>${escapeHtml(e.description)}</strong> — ${money(e.amount)}<br><span class="muted">${escapeHtml(e.category)} · ${c?escapeHtml(c.name):'General'} · ${escapeHtml(e.date||'')}</span> <button class="small danger" onclick="deleteExpense(${e.id})">Delete</button></div>`;
  }).join('') || '<p>No expenses yet.</p>';
}
function renderSettings(){
  $('settingsForm').innerHTML = Object.entries(state.settings).map(([k,v])=>`<label>${k} <input name="${k}" type="number" step="0.01" value="${v}"></label>`).join('') + '<button type="submit">Save prices</button>';
}
function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }

window.editClient = id => { const c=state.clients.find(x=>x.id===id); if(!c)return; $('clientId').value=c.id; $('clientName').value=c.name; $('clientPhone').value=c.phone||''; $('clientAddress').value=c.address||''; $('clientCity').value=c.city||''; $('clientStatus').value=c.status; $('clientQuote').value=c.quote||0; $('clientDeposit').value=c.deposit||0; $('clientPaid').value=c.paid||0; $('clientDate').value=c.date||''; $('clientNotes').value=c.notes||''; window.scrollTo({top:0,behavior:'smooth'}); };
window.deleteClient = id => { if(confirm('Delete this client?')){ state.clients=state.clients.filter(c=>c.id!==id); state.expenses.forEach(e=>{if(e.clientId===id)e.clientId=null;}); save(); } };
window.deleteExpense = id => { state.expenses=state.expenses.filter(e=>e.id!==id); save(); };

$('clientForm').addEventListener('submit', e=>{ e.preventDefault(); const id=Number($('clientId').value||0); const data={id:id||nextId(state.clients),name:$('clientName').value.trim(),phone:$('clientPhone').value.trim(),address:$('clientAddress').value.trim(),city:$('clientCity').value.trim(),status:$('clientStatus').value,quote:num('clientQuote'),deposit:num('clientDeposit'),paid:num('clientPaid'),date:$('clientDate').value,notes:$('clientNotes').value.trim()}; if(id){ Object.assign(state.clients.find(c=>c.id===id), data); } else state.clients.push(data); e.target.reset(); $('clientId').value=''; save(); });
$('clearClient').addEventListener('click', ()=>{ $('clientForm').reset(); $('clientId').value=''; });
$('expenseForm').addEventListener('submit', e=>{ e.preventDefault(); state.expenses.unshift({id:nextId(state.expenses),description:$('expDesc').value.trim(),amount:num('expAmount'),category:$('expCategory').value,clientId:$('expClient').value?Number($('expClient').value):null,date:$('expDate').value}); e.target.reset(); save(); });
$('addGas').addEventListener('click', ()=>{ const miles=num('gasMiles'), mpg=num('gasMpg')||24, price=num('gasPrice')||0; const cost=miles/mpg*price; state.expenses.unshift({id:nextId(state.expenses),description:`Gas estimate (${miles} mi)`,amount:Number(cost.toFixed(2)),category:'gas',clientId:null,date:new Date().toISOString().slice(0,10)}); $('gasOut').textContent = `${miles} mi ÷ ${mpg} MPG × ${money(price)} = ${money(cost)}`; save(); });
$('settingsForm').addEventListener('submit', e=>{ e.preventDefault(); new FormData(e.target).forEach((v,k)=>state.settings[k]=Number(v)); save(); });
$('quoteForm').addEventListener('submit', e=>{ e.preventDefault(); const s=state.settings; const feet=num('qFirst')+num('qSecond')+num('qThird'); let labor=num('qFirst')*s.rateFirst+num('qSecond')*s.rateSecond+num('qThird')*s.rateThird; let extras=num('qPeaks')*s.perPeak+num('qBushes')*s.perBush+num('qTrees')*s.perTree; let lights=$('qLights').checked?feet*s.lightsPerFoot:0; let takedown=$('qTakedown').checked?Math.max(s.takedownMinimum,feet*s.takedownPerFoot):0; let other=($('qTimer').checked?s.timerPrice:0)+($('qCord').checked?s.cordPrice:0)+($('qFar').checked?s.farTownAdd:0)+num('qAdjust'); let subtotal=labor+extras+lights+takedown+other; const min=(num('qBushes')+num('qTrees')>0)?s.minRooflineTrees:s.minRoofline; const total=Math.max(min,subtotal); const c=state.clients.find(x=>x.id===Number($('quoteClient').value)); if(c){ c.quote=Number(total.toFixed(2)); if(c.status==='lead') c.status='quoted'; } $('quoteOut').textContent=`Labor ${money(labor)}\nPeaks/bushes/trees ${money(extras)}\nLights ${money(lights)}\nTakedown ${money(takedown)}\nOther ${money(other)}\nMinimum ${money(min)}\nTOTAL ${money(total)}`; save(); });
$('exportJson').addEventListener('click', ()=>download('lights-business-backup.json', JSON.stringify(state,null,2), 'application/json'));
$('exportCsv').addEventListener('click', ()=>{ const rows=[['name','phone','address','city','status','quote','deposit','paid','balance','costs','net'],...state.clients.map(c=>[c.name,c.phone,c.address,c.city,c.status,c.quote,c.deposit,c.paid,Number(c.quote||0)-Number(c.paid||0),clientCosts(c.id),Number(c.paid||0)-clientCosts(c.id)])]; download('clients.csv', rows.map(r=>r.map(x=>`"${String(x??'').replaceAll('"','""')}"`).join(',')).join('\n'), 'text/csv'); });
$('importJson').addEventListener('change', async e=>{ const f=e.target.files[0]; if(!f)return; state=JSON.parse(await f.text()); save(); });
$('resetData').addEventListener('click', ()=>{ if(confirm('Reset to starter data?')){ state=structuredClone(starter); save(); } });
function download(name,text,type){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; a.click(); URL.revokeObjectURL(a.href); }
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{ document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active')); $('tab-'+b.dataset.tab).classList.add('active'); }));
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
