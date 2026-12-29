// Cattura il recupero prima che Supabase consumi l'hash dell'URL.
try{const h0=new URLSearchParams(location.hash.replace(/^#/,'' )),q0=new URLSearchParams(location.search);
 if(h0.get('type')==='recovery'||q0.get('type')==='recovery'||h0.has('access_token'))sessionStorage.setItem('belicecoin_password_recovery','1')}catch(e){}
const cfg=window.BELICECOIN_CONFIG, sb=supabase.createClient(cfg.supabaseUrl||cfg.url,cfg.supabaseAnonKey||cfg.anonKey);
const $=id=>document.getElementById(id); let me=null,profile=null,myOps=[],allTourists=[],allProfiles=[],allOperators=[],allTx=[],demoTourists=[],migrationReady=false;
function addPasswordToggles(){
 document.querySelectorAll('input[type="password"]').forEach(input=>{
  if(input.dataset.passwordToggle==='1')return;
  input.dataset.passwordToggle='1';
  const wrap=document.createElement('span');wrap.className='password-field';
  input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
  const btn=document.createElement('button');
  btn.type='button';btn.className='password-toggle';
  btn.setAttribute('aria-label','Mostra password');btn.setAttribute('aria-pressed','false');btn.title='Mostra password';
  btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg><span>Mostra</span>';
  btn.addEventListener('click',()=>{
   const show=input.type==='password';
   input.type=show?'text':'password';
   btn.setAttribute('aria-label',show?'Nascondi password':'Mostra password');
   btn.setAttribute('aria-pressed',String(show));
   btn.title=show?'Nascondi password':'Mostra password';
   btn.querySelector('span').textContent=show?'Nascondi':'Mostra';
   input.focus({preventScroll:true});
  });
  wrap.appendChild(btn);
 });
}
addPasswordToggles();

const hashParams=new URLSearchParams(location.hash.replace(/^#/,'' ));
const queryParams=new URLSearchParams(location.search);
const explicitPreview=queryParams.get('preview')||queryParams.get('anteprima');
const previewId=queryParams.get('id');
let isRecovery=false; try{isRecovery=sessionStorage.getItem('belicecoin_password_recovery')==='1'}catch(e){}
isRecovery=isRecovery||hashParams.get('type')==='recovery'||queryParams.get('type')==='recovery'||hashParams.has('access_token');
let door=location.hash==='#operatore'?'operator':location.hash==='#admin'?'admin':'tourist';
function doorLabel(d){return d==='operator'?'Porta Operatore':d==='admin'?'Area Admin':'Scheda Turista'}
function paintDoor(){document.body.className=isRecovery?'admin':door;$('door').textContent=isRecovery?'Reimpostazione password Admin':doorLabel(door)}
paintDoor();
if(door==='operator')$('opFields').hidden=false;
window.addEventListener('hashchange',()=>{if(['#admin','#operatore','#turista'].includes(location.hash))location.reload()});
function showReset(){$('auth').hidden=true;$('app').hidden=true;$('logout').hidden=true;$('backToAdmin').hidden=true;$('reset').hidden=false;document.body.className='admin';$('door').textContent='Reimpostazione password Admin'}
function goBackToAdmin(){location.href=location.pathname+'#admin'}
function updateBackToAdmin(){const show=!!(profile&&profile.role==='admin'&&(door==='tourist'||(explicitPreview&&previewId)));$('backToAdmin').hidden=!show;const bar=$('adminPreviewBar');if(bar)bar.hidden=!show;const t=$('adminPreviewTitle');if(t)t.textContent=explicitPreview==='operatore'?'Anteprima scheda Operatore — sessione Admin':'Anteprima scheda Turista — sessione Admin'}
$('backToAdmin').onclick=goBackToAdmin;$('backToAdminMain').onclick=goBackToAdmin;
if(isRecovery)showReset();
sb.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){isRecovery=true;try{sessionStorage.setItem('belicecoin_password_recovery','1')}catch(e){} showReset()}});
async function setPassword(a,b,msgEl,btn){
 if(a.length<6){msgEl.textContent='Password troppo corta: almeno 6 caratteri.';return false}
 if(a!==b){msgEl.textContent='Le due password non coincidono.';return false}
 btn.disabled=true;msgEl.textContent='Impostazione in corso...';
 const {error}=await sb.auth.updateUser({password:a});
 btn.disabled=false;
 if(error){msgEl.textContent='Errore: '+error.message;return false}
 return true}
$('resetBtn').onclick=async()=>{
 if(!await setPassword($('newPassword').value,$('confirmPassword').value,$('resetMsg'),$('resetBtn')))return;
 isRecovery=false;try{sessionStorage.removeItem('belicecoin_password_recovery')}catch(e){}
 await sb.auth.signOut();
 $('resetMsg').innerHTML='Password impostata. Ora accedi da <a href="?#admin">Area Admin</a> con la nuova password.'};
$('skipReset').onclick=()=>{isRecovery=false;try{sessionStorage.removeItem('belicecoin_password_recovery')}catch(e){} location.href='?#admin'};
$('changePasswordBtn').onclick=async()=>{
 if(await setPassword($('changePassword').value,$('changePasswordConfirm').value,$('changePasswordMsg'),$('changePasswordBtn'))){
  $('changePassword').value='';$('changePasswordConfirm').value='';
  $('changePasswordMsg').textContent='Password cambiata. Resti collegato con la nuova password.'}};
function effectiveDoor(){
 if(!profile)return door;
 if(profile.role==='admin'){
  if(explicitPreview==='turista'&&door==='tourist')return 'tourist';
  if(explicitPreview==='operatore'&&door==='operator')return 'operator';
  if(door==='operator')return 'operator';
  return 'admin'}
 if(profile.role==='operator')return 'operator';
 return 'tourist'}
async function validateDoor(){
 if(profile.role==='tourist'&&(door==='operator'||door==='admin')){
  await sb.auth.signOut();me=null;profile=null;
  throw new Error(door==='admin'?'Credenziali non Admin: usa la porta corretta':'Credenziali Turista non valide per Porta Operatore')}
 door=effectiveDoor();
 const targetHash=door==='admin'?'#admin':door==='operator'?'#operatore':'#turista';
 if(location.hash!==targetHash)history.replaceState(null,'',location.pathname+location.search+targetHash);
 paintDoor()}
const msg=t=>$('msg').textContent=t;
$('toggleReg').onclick=()=>{if(door==='admin')return msg('Area Admin: accedi con credenziali Admin; registrazione non prevista qui.');$('regFields').hidden=false;$('registerBtn').hidden=false;$('loginBtn').hidden=true;$('authTitle').textContent='Registrazione '+(door==='operator'?'Operatore':'Turista')};
function qr(){return 'BC-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase().match(/.{4}/g).join('-')}
async function ensureProfile(user){
 let {data}=await sb.from('profiles').select('*').eq('id',user.id).single();
 if(!data){const p={id:user.id,email:user.email,full_name:$('fullName').value||user.email,phone:$('phone').value,origin:$('origin').value,role:door==='operator'?'operator':'tourist',qr_code:qr(),marketing_consent:$('marketing').checked};
  const r=await sb.from('profiles').insert(p).select().single(); if(r.error)throw r.error; data=r.data;
  if(door==='operator'){const o=await sb.from('operators').insert({owner_id:user.id,business_name:$('fullName').value,category:$('category').value,comune:$('comune').value,address:$('address').value,cashback_pct:+$('cashback').value,model:$('model').value,status:'pending'}); if(o.error)throw o.error;}}
 return data}
$('registerBtn').onclick=async()=>{try{if(!$('consent').checked)return msg('Accetta privacy e regolamento');
 const {data,error}=await sb.auth.signUp({email:$('email').value,password:$('password').value}); if(error)throw error;
 if(!data.session)return msg('Registrazione ricevuta: conferma email se richiesta da Supabase, poi accedi.');
 me=data.user; profile=await ensureProfile(me); await load()}catch(e){msg(e.message)}};
$('loginBtn').onclick=async()=>{try{const {data,error}=await sb.auth.signInWithPassword({email:$('email').value,password:$('password').value}); if(error)throw error;
 me=data.user; profile=await ensureProfile(me); await validateDoor(); await load()}catch(e){msg(e.message)}};
$('logout').onclick=async()=>{try{sessionStorage.removeItem('belicecoin_password_recovery')}catch(e){} await sb.auth.signOut();location.href='?'+(door==='admin'?'#admin':door==='operator'?'#operatore':'#turista')};

window.viewTourist=id=>{location.href=location.pathname+'?preview=turista&id='+encodeURIComponent(id)+'#turista'};
window.viewOperator=id=>{location.href=location.pathname+'?preview=operatore&id='+encodeURIComponent(id)+'#operatore'};
async function renderScheda(){
 if(!(profile&&profile.role==='admin'&&explicitPreview&&previewId))return false;
 $('admin').hidden=true;$('wallet').hidden=true;$('operatorsCard').hidden=true;$('cashier').hidden=true;$('txCard').hidden=true;$('changePasswordCard').hidden=true;
 const box=$('scheda');box.hidden=false;box.innerHTML='<p>Caricamento scheda…</p>';updateBackToAdmin();
 try{
  if(explicitPreview==='turista'){
   const {data:t,error}=await sb.from('profiles').select('*').eq('id',previewId).single();if(error)throw error;
   const tx=await sb.from('transactions').select('*').eq('tourist_id',previewId).order('created_at',{ascending:false});
   const ops=await sb.from('operators').select('*').eq('status','active').order('cashback_pct',{ascending:false});
   box.innerHTML=`<p>Wallet di:</p><h2>${esc(t.full_name||t.email)}</h2><p>Saldo: <strong>${bc(t.balance_bc)}</strong></p><div id="schedaQr"></div><p>${esc(t.qr_code||'')} (${esc(t.qr_status||'active')})</p><p>${esc(t.email)} · ${esc(t.phone||'')} · Provenienza ${esc(t.origin||'—')}<br>Consenso comunicazioni: ${t.marketing_consent?'sì':'no'} · Registrazione ${dstr(t.created_at)}${t.notes?`<br>Note: ${esc(t.notes)}`:''}</p><h3>Operatori attivi</h3>${(ops.data||[]).map(o=>`<div class="row"><strong>${esc(o.business_name)}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')}<br>Cashback ${o.cashback_pct}%</div>`).join('')||'Nessun operatore attivo'}<h3>Movimenti</h3>${(tx.data||[]).map(x=>`<div class="row">${dstr(x.created_at)} — ${eur(x.amount_eur)}, pagati ${bc(x.bc_paid)}, cashback ${bc(x.cashback_bc)}${x.note?`<br>${esc(x.note)}`:''}</div>`).join('')||'Nessun movimento'}`;
   if(t.qr_code)new QRCode($('schedaQr'),{text:t.qr_code,width:180,height:180});
  }else if(explicitPreview==='operatore'){
   const {data:o,error}=await sb.from('operators').select('*').eq('id',previewId).single();if(error)throw error;
   let owner=null;if(o.owner_id){const r=await sb.from('profiles').select('*').eq('id',o.owner_id).maybeSingle();owner=r.data}
   const tx=await sb.from('transactions').select('*').eq('operator_id',previewId).order('created_at',{ascending:false});
   const rows=tx.data||[],em=rows.filter(x=>!x.reversed_at).reduce((a,x)=>a+(+x.cashback_bc||0),0),red=rows.filter(x=>!x.reversed_at).reduce((a,x)=>a+(+x.bc_paid||0),0);
   box.innerHTML=`<p>Scheda Operatore:</p><h2>${esc(o.business_name)}</h2><p>${esc(o.category||'')} · ${esc(o.comune||'')} ${esc(o.address||'')}${o.lat?` · <a target="_blank" href="https://www.google.com/maps?q=${o.lat},${o.lng}">Apri in mappa</a>`:''}</p><p>Stato: <strong>${esc(o.status)}</strong> · Cashback ${o.cashback_pct}% · Modello ${esc(o.model||'—')}${'deposit_eur' in o?` · Deposito prefunding ${eur(o.deposit_eur||0)}`:''}<br>Referente: ${esc(owner?(owner.full_name||owner.email):'—')}${owner?` · ${esc(owner.email)} · ${esc(owner.phone||'')}`:''}<br>Creato ${dstr(o.created_at)}</p><h3>Posizione Network</h3><p>Movimenti ${rows.length} · volume ${eur(rows.reduce((a,x)=>a+(+x.amount_eur||0),0))} · emessi ${bc(em)} · riscattati ${bc(red)} · <strong>posizione netta ${bc(red-em)}</strong></p><h3>Movimenti</h3>${rows.map(x=>`<div class="row">${dstr(x.created_at)} — ${eur(x.amount_eur)}, pagati ${bc(x.bc_paid)}, cashback ${bc(x.cashback_bc)}${x.reversed_at?' · STORNATO':''}${x.note?`<br>${esc(x.note)}`:''}</div>`).join('')||'Nessun movimento'}`;
  }else return false;
 }catch(e){box.innerHTML='<p>Errore caricamento scheda: '+esc(e.message)+'</p>'}
 return true}
async function load(){await validateDoor();$('auth').hidden=true;$('reset').hidden=true;$('app').hidden=false;$('logout').hidden=false;updateBackToAdmin();
 document.body.className=door;$('door').textContent=doorLabel(door);if(await renderScheda())return;
 $('wallet').hidden=door==='admin';$('admin').hidden=door!=='admin';
 $('who').textContent=profile.full_name||profile.email; $('balance').textContent=(+profile.balance_bc).toFixed(2)+' BC';
 $('qrCode').textContent=profile.qr_code; $('qr').innerHTML=''; new QRCode($('qr'),{text:profile.qr_code,width:180,height:180});
 const ops=await sb.from('operators').select('*').order('cashback_pct',{ascending:false}); myOps=(ops.data||[]).filter(o=>o.owner_id===me.id&&o.status==='active');
 renderOps(ops.data||[]); const cashOps=profile.role==='admin'?(ops.data||[]).filter(o=>o.status==='active'):myOps; $('cashierOperator').innerHTML=cashOps.map(o=>`<option value="${o.id}">${esc(o.business_name)} — ${esc(o.comune||'')} (${o.cashback_pct}%)</option>`).join(''); $('opSearch').oninput=()=>renderOps((ops.data||[]).filter(o=>(o.business_name+' '+o.comune).toLowerCase().includes($('opSearch').value.toLowerCase())));
 $('cashier').hidden=!(profile.role==='admin'||myOps.length);
 const tx=await sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(50);
 $('txs').innerHTML=(tx.data||[]).map(t=>`<div class="row">${new Date(t.created_at).toLocaleString('it-IT')} — €${t.amount_eur}, pagati ${t.bc_paid} BC, cashback ${t.cashback_bc} BC</div>`).join('')||'Nessun movimento';
 if(door==='admin'){await loadAdmin()}}
function renderOps(list){$('operators').innerHTML=list.filter(o=>o.status==='active').map(o=>`<div class="row"><strong>${o.business_name}</strong> — ${o.category||''}, ${o.comune||''}<br>Cashback ${o.cashback_pct}% ${o.lat?`· <a target="_blank" href="https://www.google.com/maps?q=${o.lat},${o.lng}">Apri in mappa</a>`:''}</div>`).join('')||'Nessun operatore attivo'}

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=n=>'€'+(+n||0).toFixed(2).replace('.',','); const bc=n=>(+n||0).toFixed(2).replace('.',',')+' BC';
const dstr=d=>d?new Date(d).toLocaleString('it-IT'):'';
function downloadCsv(name,rows){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(x=>`"${String(x??'').replaceAll('"','""')}"`).join(';')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function fillSelect(id,values,label){const el=$(id),cur=el.value;el.innerHTML=`<option value="">${label}</option>`+[...new Set(values.filter(Boolean))].sort().map(v=>`<option>${esc(v)}</option>`).join('');el.value=cur}
document.querySelectorAll('[data-admin-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-admin-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('[data-admin-panel]').forEach(x=>x.hidden=x.dataset.adminPanel!==b.dataset.adminTab);if(b.dataset.adminTab==='password')$('changePasswordCard').scrollIntoView({behavior:'smooth'})});
document.querySelector('[data-admin-tab="quadro"]')?.classList.add('active');
async function loadAdmin(){
 const [pr,op,tx]=await Promise.all([sb.from('profiles').select('*').order('created_at',{ascending:false}),sb.from('operators').select('*').order('created_at',{ascending:false}),sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(1000)]);
 allProfiles=pr.data||[];allTourists=allProfiles.filter(x=>x.role==='tourist');allOperators=op.data||[];allTx=tx.data||[];
 const demo=await sb.from('demo_tourists').select('*').order('created_at');migrationReady=!demo.error;demoTourists=demo.data||[];
 fillSelect('fOrigin',allTourists.map(t=>t.origin),'Tutte le provenienze');fillSelect('ofCategory',allOperators.map(o=>o.category),'Categorie: tutte');fillSelect('ofComune',allOperators.map(o=>o.comune),'Comuni: tutti');
 $('lfTourist').innerHTML='<option value="">Turista: tutti</option>'+allTourists.map(t=>`<option value="${t.id}">${esc(t.full_name||t.email)}</option>`).join('')+demoTourists.map(t=>`<option value="demo:${t.id}">${esc(t.full_name)} (esempio)</option>`).join('');
 $('lfOperator').innerHTML='<option value="">Operatore: tutti</option>'+allOperators.map(o=>`<option value="${o.id}">${esc(o.business_name)}</option>`).join('');
 renderKpis();renderTourists();renderAdminOperators();renderLedger();renderCompensations();await loadRules();renderExample();
}
function txTouristName(t){const x=allProfiles.find(p=>p.id===t.tourist_id)||demoTourists.find(p=>p.id===t.demo_tourist_id);return x?(x.full_name||x.email):'—'}
function txOperatorName(t){const x=allOperators.find(o=>o.id===t.operator_id);return x?x.business_name:'—'}
function renderKpis(){const circ=allTourists.reduce((a,t)=>a+(+t.balance_bc||0),0),em=allTx.reduce((a,t)=>a+(+t.cashback_bc||0),0),red=allTx.reduce((a,t)=>a+(+t.bc_paid||0),0),pend=allOperators.filter(o=>o.status==='pending').length;
 const cards=[['Crediti in circolazione',bc(circ)],['Crediti emessi (cashback)',bc(em)],['Crediti riscattati',bc(red)],['Turisti registrati',allTourists.length],['Operatori attivi',allOperators.filter(o=>o.status==='active').length+' / '+allOperators.length],['Operatori in attesa',pend],['Movimenti ledger',allTx.length],['Volume operazioni',eur(allTx.reduce((a,t)=>a+(+t.amount_eur||0),0))]];
 $('kpis').innerHTML=cards.map(c=>`<div class="kpi"><span>${c[0]}</span><strong>${c[1]}</strong></div>`).join('');
 $('adminAlert').textContent=pend?`Attenzione: ${pend} operatore/i in attesa di validazione.`:'Nessun operatore in attesa di validazione.';
 $('recentTx').innerHTML=allTx.slice(0,8).map(t=>`<div class="row">${dstr(t.created_at)} — ${esc(txTouristName(t))} presso ${esc(txOperatorName(t))}: ${eur(t.amount_eur)}, pagati ${bc(t.bc_paid)}, cashback ${bc(t.cashback_bc)}</div>`).join('')||'Nessun movimento';}
function filtered(){let f=allTourists.filter(t=>{
 const q=$('fSearch').value.toLowerCase(),from=$('fDateFrom').value,to=$('fDateTo').value,created=(t.created_at||'').slice(0,10);
 return(!q||JSON.stringify(t).toLowerCase().includes(q))&&(!$('fOrigin').value||t.origin===$('fOrigin').value)&&(!$('fQr').value||t.qr_status===$('fQr').value)&&(!$('fMarketing').value||($('fMarketing').value==='yes')===!!t.marketing_consent)&&(!$('fBalanceState').value||($('fBalanceState').value==='positive'?+t.balance_bc>0:+t.balance_bc===0))&&(!$('fMin').value||+t.balance_bc>=+$('fMin').value)&&(!$('fMax').value||+t.balance_bc<=+$('fMax').value)&&(!from||created>=from)&&(!to||created<=to)});
 const s=$('fSort').value;f.sort((a,b)=>s==='name'?(a.full_name||'').localeCompare(b.full_name||''):s==='balanceDesc'?b.balance_bc-a.balance_bc:s==='balanceAsc'?a.balance_bc-b.balance_bc:s==='old'?new Date(a.created_at)-new Date(b.created_at):new Date(b.created_at)-new Date(a.created_at));return f}
function renderTourists(){const f=filtered();$('count').textContent=`Visualizzati ${f.length}/${allTourists.length}`;
 $('tourists').innerHTML=f.map(t=>`<div class="row"><strong>${esc(t.full_name||'')}</strong> ${esc(t.email)}<br>${esc(t.phone||'')} · ${esc(t.origin||'')} · saldo ${bc(t.balance_bc)} · QR ${esc(t.qr_code||'')} (${esc(t.qr_status||'active')}) · consenso comunicazioni ${t.marketing_consent?'sì':'no'} · ${dstr(t.created_at)}${t.notes?`<br>Note: ${esc(t.notes)}`:''}<br><button onclick="viewTourist('${t.id}')">Vedi scheda</button><button onclick="regenQr('${t.id}')">Rigenera QR</button><button class="secondary" onclick="setQrStatus('${t.id}','${t.qr_status==='revoked'?'active':'revoked'}')">${t.qr_status==='revoked'?'Riattiva QR':'Revoca QR'}</button><button class="secondary" onclick="adjustBalance('${t.id}')">Rettifica saldo</button></div>`).join('')||'Nessun turista con questi filtri'}
['fSearch','fOrigin','fQr','fMarketing','fBalanceState','fMin','fMax','fDateFrom','fDateTo','fSort'].forEach(id=>$(id).addEventListener('input',renderTourists));
$('clearTouristFilters').onclick=()=>{['fSearch','fOrigin','fQr','fMarketing','fBalanceState','fMin','fMax','fDateFrom','fDateTo'].forEach(id=>$(id).value='');$('fSort').value='new';renderTourists()};
window.regenQr=async id=>{if(!confirm('Rigenerare il QR? Il precedente non sarà più valido.'))return;const r=await sb.from('profiles').update({qr_code:qr(),qr_status:'active'}).eq('id',id);if(r.error)alert(r.error.message);load()};
window.setQrStatus=async(id,status)=>{const r=await sb.from('profiles').update({qr_status:status}).eq('id',id);if(r.error)alert(r.error.message);load()};
window.adjustBalance=async id=>{const v=prompt('Variazione saldo BC (es. 10 oppure -5):');if(v===null)return;const note=prompt('Motivazione rettifica:','Rettifica Admin');if(note===null)return;
 let r=await sb.rpc('admin_adjust_balance',{p_tourist:id,p_delta:+v,p_note:note});
 if(r.error){const t=allTourists.find(x=>x.id===id);r=await sb.from('profiles').update({balance_bc:Math.max(0,+t.balance_bc+(+v))}).eq('id',id);if(!r.error)alert('Saldo aggiornato. Ledger rettifica disponibile dopo migrazione SQL.')}
 if(r.error)alert(r.error.message);load()};
$('exportCsv').onclick=()=>downloadCsv('turisti-filtrati.csv',[['nome','email','telefono','provenienza','saldo_bc','qr','stato_qr','consenso_comunicazioni','note','registrazione'],...filtered().map(t=>[t.full_name,t.email,t.phone,t.origin,t.balance_bc,t.qr_code,t.qr_status,t.marketing_consent?'sì':'no',t.notes,t.created_at])]);
function filteredOps(){let f=allOperators.filter(o=>{const q=$('ofSearch').value.toLowerCase();return(!q||JSON.stringify(o).toLowerCase().includes(q))&&(!$('ofStatus').value||o.status===$('ofStatus').value)&&(!$('ofCategory').value||o.category===$('ofCategory').value)&&(!$('ofComune').value||o.comune===$('ofComune').value)&&(!$('ofModel').value||o.model===$('ofModel').value)&&(!$('ofCashMin').value||+o.cashback_pct>=+$('ofCashMin').value)});
 const s=$('ofSort').value;f.sort((a,b)=>s==='name'?a.business_name.localeCompare(b.business_name):s==='cashDesc'?b.cashback_pct-a.cashback_pct:s==='cashAsc'?a.cashback_pct-b.cashback_pct:new Date(b.created_at)-new Date(a.created_at));return f}
function renderAdminOperators(){const f=filteredOps();$('opCount').textContent=`Visualizzati ${f.length}/${allOperators.length}`;
 $('adminOperators').innerHTML=f.map(o=>`<div class="row"><strong>${esc(o.business_name)}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')} ${esc(o.address||'')}<br>Stato ${esc(o.status)} · modello ${esc(o.model||'')} · creato ${dstr(o.created_at)}${o.lat?` · <a target="_blank" href="https://www.google.com/maps?q=${o.lat},${o.lng}">Apri in mappa</a>`:''}
 <br><button onclick="viewOperator('${o.id}')">Vedi scheda</button><div class="inline-form"><label>Cashback % <input id="opCash-${o.id}" type="number" min="5" step="0.01" value="${o.cashback_pct}"></label><label>Stato <select id="opStatus-${o.id}"><option ${o.status==='pending'?'selected':''}>pending</option><option ${o.status==='active'?'selected':''}>active</option><option ${o.status==='rejected'?'selected':''}>rejected</option></select></label><label>Modello <select id="opModel-${o.id}"><option ${o.model==='consuntivo'?'selected':''}>consuntivo</option><option ${o.model==='prefunding'?'selected':''}>prefunding</option></select></label>${'deposit_eur' in o?`<label>Deposito prefunding € <input id="opDeposit-${o.id}" type="number" step="0.01" value="${o.deposit_eur||0}"></label>`:''}<button onclick="saveOperator('${o.id}')">Salva / Valida</button></div></div>`).join('')||'Nessun operatore con questi filtri'}
['ofSearch','ofStatus','ofCategory','ofComune','ofModel','ofCashMin','ofSort'].forEach(id=>$(id).addEventListener('input',renderAdminOperators));
window.saveOperator=async id=>{const upd={cashback_pct:Math.max(5,+$('opCash-'+id).value),status:$('opStatus-'+id).value,model:$('opModel-'+id).value};const dep=$('opDeposit-'+id);if(dep)upd.deposit_eur=+dep.value;const r=await sb.from('operators').update(upd).eq('id',id);if(r.error)alert(r.error.message);load()};
$('exportOps').onclick=()=>downloadCsv('operatori-filtrati.csv',[['ragione_sociale','categoria','comune','indirizzo','cashback_pct','modello','stato','creazione'],...filteredOps().map(o=>[o.business_name,o.category,o.comune,o.address,o.cashback_pct,o.model,o.status,o.created_at])]);
function filteredTx(){return allTx.filter(t=>{const q=$('lfSearch').value.toLowerCase(),tour=$('lfTourist').value;return(!q||(txTouristName(t)+' '+txOperatorName(t)+' '+(t.note||'')).toLowerCase().includes(q))&&(!$('lfMonth').value||(t.created_at||'').startsWith($('lfMonth').value))&&(!tour||(tour.startsWith('demo:')?t.demo_tourist_id===tour.slice(5):t.tourist_id===tour))&&(!$('lfOperator').value||t.operator_id===$('lfOperator').value)&&(!$('lfExcludeReversed').checked||!t.reversed_at)})}
function renderLedger(){const f=filteredTx();$('ledgerTotals').textContent=`Movimenti ${f.length}/${allTx.length} · volume ${eur(f.reduce((a,t)=>a+(+t.amount_eur||0),0))} · riscattati ${bc(f.reduce((a,t)=>a+(+t.bc_paid||0),0))} · cashback ${bc(f.reduce((a,t)=>a+(+t.cashback_bc||0),0))}`;
 $('ledger').innerHTML=f.map(t=>`<div class="row">${dstr(t.created_at)} — <strong>${esc(txTouristName(t))}</strong> presso <strong>${esc(txOperatorName(t))}</strong><br>${eur(t.amount_eur)} · pagati ${bc(t.bc_paid)} · cashback ${bc(t.cashback_bc)} · ${esc(t.type||'purchase')}${t.example_step?` · esempio operazione ${t.example_step}`:''}${t.reversed_at?' · STORNATO':''}${t.note?`<br>${esc(t.note)}`:''}${!t.reversed_at?`<br><button class="secondary" onclick="reverseTx('${t.id}')">Storna movimento</button>`:''}</div>`).join('')||'Nessun movimento con questi filtri'}
['lfSearch','lfMonth','lfTourist','lfOperator','lfExcludeReversed'].forEach(id=>$(id).addEventListener('input',renderLedger));
$('clearLedgerFilters').onclick=()=>{['lfSearch','lfMonth','lfTourist','lfOperator'].forEach(id=>$(id).value='');$('lfExcludeReversed').checked=false;renderLedger()};
window.reverseTx=async id=>{if(!confirm('Stornare questo movimento e ripristinare il saldo?'))return;const r=await sb.rpc('reverse_transaction',{p_tx:id});if(r.error)alert('Storno richiede migrazione SQL: '+r.error.message);load()};
$('exportLedger').onclick=()=>downloadCsv('ledger-filtrato.csv',[['data','turista','operatore','importo_eur','bc_pagati','cashback_bc','tipo','nota','stornato'],...filteredTx().map(t=>[t.created_at,txTouristName(t),txOperatorName(t),t.amount_eur,t.bc_paid,t.cashback_bc,t.type,t.note,t.reversed_at||''])]);
function compensationRows(){return allOperators.map(o=>{const tx=allTx.filter(t=>t.operator_id===o.id&&!t.reversed_at),em=tx.reduce((a,t)=>a+(+t.cashback_bc||0),0),red=tx.reduce((a,t)=>a+(+t.bc_paid||0),0);return{o,em,red,net:red-em,vol:tx.reduce((a,t)=>a+(+t.amount_eur||0),0),n:tx.length}})}
function renderCompensations(){$('compensations').innerHTML=compensationRows().map(r=>`<div class="row"><strong>${esc(r.o.business_name)}</strong> — ${esc(r.o.comune||'')} (${esc(r.o.status)})<br>Movimenti ${r.n} · volume ${eur(r.vol)} · emessi ${bc(r.em)} · riscattati ${bc(r.red)} · <strong>posizione netta ${bc(r.net)}</strong> ${r.net>0?'(Network deve a operatore)':r.net<0?'(operatore deve a Network)':'(pareggio)'}${'deposit_eur' in r.o?` · deposito ${eur(r.o.deposit_eur||0)}`:''}</div>`).join('')||'Nessun operatore'}
$('exportComp').onclick=()=>downloadCsv('compensazioni.csv',[['operatore','comune','stato','movimenti','volume_eur','emessi_bc','riscattati_bc','posizione_netta_bc'],...compensationRows().map(r=>[r.o.business_name,r.o.comune,r.o.status,r.n,r.vol,r.em,r.red,r.net])]);
async function loadRules(){const r=await sb.from('program_settings').select('*').eq('id',1).maybeSingle();
 if(r.error||!r.data){$('rulesMsg').textContent='Regole mostrate con valori predefiniti. Salvataggio disponibile dopo esecuzione migrazione SQL supabase-migration-admin.sql.';return}
 $('ruleCashMin').value=r.data.cashback_min_pct;$('ruleExpiry').value=r.data.expiry_months;$('ruleValue').value=r.data.bc_value_eur;$('ruleText').value=r.data.rules_text;$('rulesMsg').textContent='Regole caricate da Supabase.'}
$('saveRules').onclick=async()=>{const r=await sb.from('program_settings').upsert({id:1,cashback_min_pct:+$('ruleCashMin').value,expiry_months:+$('ruleExpiry').value,bc_value_eur:+$('ruleValue').value,rules_text:$('ruleText').value,updated_at:new Date().toISOString()});
 $('rulesMsg').textContent=r.error?'Salvataggio non riuscito: eseguire migrazione SQL. '+r.error.message:'Regole salvate su Supabase.'};
function renderExample(){const steps=[...new Set(allTx.filter(t=>t.example_step).map(t=>t.example_step))].sort();
 $('exampleState').textContent=migrationReady?`Avanzamento esempio: ${steps.length?steps.join(', '):'nessuna operazione'} / 2. ${steps.length>=2?'Completato.':'Prossima operazione: '+(steps.length+1)+'.'}`:'Esempio circuito richiede esecuzione migrazione SQL supabase-migration-admin.sql in Supabase.';
 $('exampleNext').disabled=!migrationReady||steps.length>=2;$('exampleReset').disabled=!migrationReady;
 $('exampleData').innerHTML=demoTourists.map(t=>`<div class="row"><strong>${esc(t.full_name)}</strong> · ${esc(t.origin||'')} · saldo ${bc(t.balance_bc)} · QR ${esc(t.qr_code||'')}</div>`).join('')}
$('exampleReset').onclick=async()=>{if(!confirm('Azzerare operazioni esempio, saldi Tizio/Caio e compensazioni collegate?'))return;const r=await sb.rpc('example_reset');if(r.error)alert(r.error.message);load()};
$('exampleNext').onclick=async()=>{const steps=[...new Set(allTx.filter(t=>t.example_step).map(t=>t.example_step))];const r=await sb.rpc('example_insert_step',{p_step:steps.length+1});if(r.error)alert(r.error.message);load()};

$('applyTx').onclick=async()=>{try{let key=$('touristKey').value.trim();
 let q=sb.from('profiles').select('*'); q=key.includes('@')?q.eq('email',key):q.eq('qr_code',key);
 const {data:t,error}=await q.single(); if(error)throw new Error('Turista non trovato (Admin/operatore: verifica RLS/QR)');
 const opId=$('cashierOperator').value; if(!opId)throw new Error('Nessun operatore attivo selezionato'); const op={id:opId};
 const r=await sb.rpc('apply_transaction',{p_tourist:t.id,p_operator:op.id,p_amount:+$('amount').value,p_bc_paid:+$('bcPaid').value});
 if(r.error)throw r.error; alert('Operazione registrata'); load()}catch(e){alert(e.message)}};
sb.auth.getSession().then(async({data})=>{if(isRecovery){showReset();return} if(data.session){try{me=data.session.user;profile=await ensureProfile(me);await load()}catch(e){msg(e.message)}}}).catch(e=>msg(e.message));
if((cfg.supabaseAnonKey||cfg.anonKey||'').includes('INSERIRE'))msg('Configurazione incompleta: inserire chiave pubblica anon Supabase in config.js');
