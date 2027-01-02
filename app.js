// Cattura il recupero prima che Supabase consumi l'hash dell'URL.
try{const h0=new URLSearchParams(location.hash.replace(/^#/,'' )),q0=new URLSearchParams(location.search);
 if(h0.get('type')==='recovery'||q0.get('type')==='recovery'||h0.has('access_token'))sessionStorage.setItem('belicecoin_password_recovery','1')}catch(e){}
const cfg=window.BELICECOIN_CONFIG, sb=supabase.createClient(cfg.supabaseUrl||cfg.url,cfg.supabaseAnonKey||cfg.anonKey);
const $=id=>document.getElementById(id); let me=null,profile=null,myOps=[],touristOperators=[],allTourists=[],allProfiles=[],allOperators=[],allLocations=[],allTx=[],demoTourists=[],migrationReady=false,visibleOperatorCategories=[],pendingOperatorCategories=[];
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
let door='login',registrationRole=null; // Hash legacy #admin/#operatore/#turista: solo indizio, decide il ruolo dopo login.
function doorLabel(d){return d==='operator'?'Scheda Operatore':d==='admin'?'Area Admin':d==='tourist'?'Scheda Turista':'Accesso'}
function paintDoor(){document.body.className=isRecovery?'admin':door;$('door').textContent=isRecovery?'Reimpostazione password Admin':doorLabel(door)}
paintDoor();
window.addEventListener('hashchange',()=>{if(['#admin','#operatore','#turista'].includes(location.hash))location.reload()});
function showReset(){$('landing').hidden=true;$('auth').hidden=true;$('app').hidden=true;$('logout').hidden=true;$('backToAdmin').hidden=true;$('reset').hidden=false;document.body.className='admin';$('door').textContent='Reimpostazione password Admin'}
function goBackToAdmin(){location.href=location.pathname+'#admin'}
function updateBackToAdmin(){const show=!!(profile&&profile.role==='admin'&&explicitPreview&&previewId);$('backToAdmin').hidden=!show;const bar=$('adminPreviewBar');if(bar)bar.hidden=!show;const t=$('adminPreviewTitle');if(t)t.textContent=explicitPreview==='operatore'?'Anteprima scheda Operatore — sessione Admin':'Anteprima scheda Turista — sessione Admin'}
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
 $('resetMsg').innerHTML='Password impostata. Ora accedi dal <a href="'+location.pathname+'">login unico</a> con la nuova password.'};
$('skipReset').onclick=async()=>{isRecovery=false;try{sessionStorage.removeItem('belicecoin_password_recovery')}catch(e){} await sb.auth.signOut();location.href=location.pathname};
$('changePasswordBtn').onclick=async()=>{
 if(await setPassword($('changePassword').value,$('changePasswordConfirm').value,$('changePasswordMsg'),$('changePasswordBtn'))){
  $('changePassword').value='';$('changePasswordConfirm').value='';
  $('changePasswordMsg').textContent='Password cambiata. Resti collegato con la nuova password.'}};
function roleDoor(){
 if(profile&&profile.role==='admin'&&explicitPreview&&previewId)return explicitPreview==='operatore'?'operator':'tourist';
 if(profile&&profile.role==='admin')return 'admin';
 if(profile&&(profile.role==='operator'||myOps.length))return 'operator';
 return 'tourist'}
async function validateDoor(){
 // L'hash richiesto non decide mai la scheda: decide profiles/operators.
 if(profile&&profile.role!=='admin'&&profile.role!=='operator'){
  const own=await sb.from('operators').select('id').eq('owner_id',me.id).limit(1);
  if(own.data&&own.data.length){profile.role='operator';await sb.from('profiles').update({role:'operator'}).eq('id',me.id)}}
 door=roleDoor();
 if(!(profile&&profile.role==='admin'&&explicitPreview&&previewId)){
  const targetHash=door==='admin'?'#admin':door==='operator'?'#operatore':'#turista';
  if(location.hash!==targetHash)history.replaceState(null,'',location.pathname+targetHash)}
 paintDoor()}
const msg=t=>$('msg').textContent=t;
$('gpsHere').onclick=()=>useMyPosition('lat','lng','gpsPair','gpsMsg');$('gpsPair').addEventListener('input',()=>{const pr=parseGpsPair($('gpsPair').value);if(pr){$('lat').value=pr[0];$('lng').value=pr[1]}});
function clearRegistrationForm(){document.querySelectorAll('#auth input,#auth textarea').forEach(el=>{if(el.type==='checkbox'||el.type==='radio')el.checked=false;else el.value=''});document.querySelectorAll('#auth select').forEach(el=>{el.selectedIndex=0});if($('cashback'))$('cashback').value='10';if($('deposit'))$('deposit').value='0';document.querySelectorAll('.new-category-box').forEach(el=>el.hidden=true);['msg','gpsMsg','paymentMsg','category-newMsg'].forEach(id=>{if($(id))$(id).textContent=''})}
function showRegistration(role,preserve=false){if(!preserve)clearRegistrationForm();loadVisibleOperatorCategories();$('landing').hidden=true;$('paymentProcedure').hidden=true;$('registrationConfirmation').hidden=true;$('auth').hidden=false;registrationRole=role;$('regFields').hidden=false;$('opFields').hidden=role!=='operator';$('originWrap').hidden=role==='operator';$('registerBtn').hidden=false;$('backLogin').hidden=false;$('loginBtn').hidden=true;$('regLinks').hidden=true;$('authTitle').textContent='Registrazione '+(role==='operator'?'Operatore':'Turista');$('authIntro').textContent=role==='operator'?'Crea account Operatore: attività in attesa di validazione Admin.':'Crea account Turista: wallet e QR attivi subito.';document.body.className=role;$('door').textContent='Registrazione '+(role==='operator'?'Operatore':'Turista');history.replaceState(null,'',location.pathname+(role==='operator'?'#registrazione-operatore':'#registrazione-turista'))}
function showLogin(){$('landing').hidden=true;$('paymentProcedure').hidden=true;$('registrationConfirmation').hidden=true;$('auth').hidden=false;registrationRole=null;$('regFields').hidden=true;$('registerBtn').hidden=true;$('backLogin').hidden=true;$('loginBtn').hidden=false;$('regLinks').hidden=false;$('authTitle').textContent='Accesso BelìceCoin';$('authIntro').textContent='Pagina di login unica: dopo email e password il sistema riconosce Admin, Operatore o Turista.';door='login';paintDoor();history.replaceState(null,'',location.pathname)}
$('regTourist').onclick=()=>showRegistration('tourist');$('regOperator').onclick=()=>showRegistration('operator');$('backLogin').onclick=showLogin;['ctaLogin','ctaLogin2'].forEach(id=>$(id).onclick=showLogin);['ctaRegTourist','ctaRegTourist2'].forEach(id=>$(id).onclick=()=>showRegistration('tourist'));['ctaRegOperator','ctaRegOperator2'].forEach(id=>$(id).onclick=()=>showRegistration('operator'));
if(location.hash==='#registrazione-turista')showRegistration('tourist');else if(location.hash==='#registrazione-operatore')showRegistration('operator');
function qr(){return 'BC-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase().match(/.{4}/g).join('-')}
async function ensureProfile(user){
 let {data}=await sb.from('profiles').select('*').eq('id',user.id).single();
 if(!data){const p={id:user.id,email:user.email,full_name:$('fullName').value||user.email,phone:$('phone').value,origin:$('origin').value,role:registrationRole==='operator'?'operator':'tourist',qr_code:qr(),marketing_consent:$('marketing').checked};
  const r=await sb.from('profiles').insert(p).select().single(); if(r.error)throw r.error; data=r.data;
  if(registrationRole==='operator'){const g=readGps('lat','lng','gpsPair');const payload={owner_id:user.id,business_name:$('businessName').value||$('fullName').value,category:readCategory('category'),comune:$('comune').value,address:$('address').value,lat:g.lat,lng:g.lng,vat_number:$('vatNumber').value,contact_name:$('contactName').value||$('fullName').value,email:$('opEmail').value||user.email,phone:$('opPhone').value||$('phone').value,cashback_pct:Math.max(5,+$('cashback').value),model:$('model').value,deposit_eur:+$('deposit').value||0,notes:$('opNotes').value,status:'pending'};let o=await sb.from('operators').insert(payload);if(o.error&&/column|schema cache/i.test(o.error.message)){delete payload.contact_name;delete payload.email;delete payload.phone;delete payload.notes;o=await sb.from('operators').insert(payload)} if(o.error)throw o.error;}}
 return data}
function validateRegistration(){if(!$('email').value.trim())return msg('Inserisci email *'),false;if($('password').value.length<6)return msg('Password obbligatoria: almeno 6 caratteri'),false;if(registrationRole==='operator'&&!$('fullName').value.trim())return msg('Inserisci Nome e cognome / Insegna *'),false;if(registrationRole==='operator'&&!$('businessName').value.trim())return msg('Inserisci Ragione sociale *'),false;if(registrationRole==='operator'&&!readCategory('category'))return msg('Seleziona la categoria *'),false;if(registrationRole==='operator'&&!$('comune').value)return msg('Seleziona Comune *'),false;if(!$('consent').checked)return msg('Accetta privacy e regolamento *'),false;return true}
async function completeRegistration(){const {data,error}=await sb.auth.signUp({email:$('email').value,password:$('password').value});if(error)throw error;if(!data.session)return 'email-confirmation';me=data.user;profile=await ensureProfile(me);return 'ready'}
function showPaymentProcedure(){$('landing').hidden=true;$('auth').hidden=true;$('registrationConfirmation').hidden=true;$('paymentProcedure').hidden=false;document.body.className='operator';$('door').textContent='Procedura di pagamento canone';history.replaceState(null,'',location.pathname+'#procedura-pagamento-canone');window.scrollTo({top:0,behavior:'smooth'})}
function showRegistrationConfirmation(result){$('paymentProcedure').hidden=true;$('auth').hidden=true;$('landing').hidden=true;$('registrationConfirmation').hidden=false;$('confirmationText').textContent=result==='email-confirmation'?'Grazie! La tua iscrizione come operatore BelìceCoin è stata registrata. Conferma la tua email, poi accedi: l’attività sarà in attesa di validazione.':'Grazie! La tua iscrizione come operatore BelìceCoin è stata registrata. L’attività è in attesa di validazione.';$('door').textContent='Iscrizione confermata';history.replaceState(null,'',location.pathname+'#iscrizione-confermata');window.scrollTo({top:0,behavior:'smooth'})}
$('registerBtn').onclick=async()=>{try{if(!validateRegistration())return;if(registrationRole==='operator'){showPaymentProcedure();return}const result=await completeRegistration();if(result==='email-confirmation')return msg('Registrazione ricevuta: conferma la tua email, poi accedi.');await load()}catch(e){msg(e.message)}};
$('confirmRegistrationBtn').onclick=async()=>{const btn=$('confirmRegistrationBtn');try{btn.disabled=true;$('paymentMsg').textContent='Conferma iscrizione in corso…';const result=await completeRegistration();showRegistrationConfirmation(result)}catch(e){$('paymentMsg').textContent=e.message}finally{btn.disabled=false}};
$('backRegistrationBtn').onclick=()=>{$('paymentProcedure').hidden=true;showRegistration('operator',true);window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>$('email').focus(),150)};
$('cancelRegistrationBtn').onclick=()=>{clearRegistrationForm();$('paymentProcedure').hidden=true;$('registrationConfirmation').hidden=true;$('auth').hidden=true;$('landing').hidden=false;registrationRole=null;document.body.className='login';door='login';paintDoor();history.replaceState(null,'',location.pathname);window.scrollTo({top:0,behavior:'smooth'})};
$('confirmationContinueBtn').onclick=async()=>{if(me&&profile){$('registrationConfirmation').hidden=true;await load()}else{$('registrationConfirmation').hidden=true;showLogin()}};
$('loginBtn').onclick=async()=>{try{const {data,error}=await sb.auth.signInWithPassword({email:$('email').value,password:$('password').value}); if(error)throw error;
 me=data.user; profile=await ensureProfile(me); await validateDoor(); await load()}catch(e){msg(e.message)}};
$('logout').onclick=async()=>{try{sessionStorage.removeItem('belicecoin_password_recovery')}catch(e){} await sb.auth.signOut();location.href=location.pathname};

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
   box.innerHTML=`<p>Wallet di:</p><h2>${esc(t.full_name||t.email)}</h2><p>Saldo: <strong>${bc(t.balance_bc)}</strong></p><div id="schedaQr"></div><p>${esc(t.qr_code||'')} (${esc(t.qr_status||'active')})</p><p>${esc(t.email)} · ${esc(t.phone||'')} · Provenienza ${esc(t.origin||'—')}<br>Consenso comunicazioni: ${t.marketing_consent?'sì':'no'} · Registrazione ${dstr(t.created_at)}${t.notes?`<br>Note: ${esc(t.notes)}`:''}</p><h3>Operatori attivi</h3>${(ops.data||[]).map(o=>`<div class="row"><strong>${esc(o.business_name)}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')}<br>Cashback ${o.cashback_pct}% · ${esc(o.address||'')} ${gpsBadge(o)}${mapLink(o)}</div>`).join('')||'Nessun operatore attivo'}<h3>Movimenti</h3>${(tx.data||[]).map(x=>`<div class="row">${dstr(x.created_at)} — ${eur(x.amount_eur)}, pagati ${bc(x.bc_paid)}, cashback ${bc(x.cashback_bc)}${x.note?`<br>${esc(x.note)}`:''}</div>`).join('')||'Nessun movimento'}`;
   if(t.qr_code)new QRCode($('schedaQr'),{text:t.qr_code,width:180,height:180});
  }else if(explicitPreview==='operatore'){
   const {data:o,error}=await sb.from('operators').select('*').eq('id',previewId).single();if(error)throw error;
   let owner=null;if(o.owner_id){const r=await sb.from('profiles').select('*').eq('id',o.owner_id).maybeSingle();owner=r.data}
   const tx=await sb.from('transactions').select('*').eq('operator_id',previewId).order('created_at',{ascending:false});
   const rows=tx.data||[],em=rows.filter(x=>!x.reversed_at).reduce((a,x)=>a+(+x.cashback_bc||0),0),red=rows.filter(x=>!x.reversed_at).reduce((a,x)=>a+(+x.bc_paid||0),0);
   box.innerHTML=`<p>Scheda Operatore:</p><h2>${esc(o.business_name)}</h2>${opDetails(o,owner)}${operatorReport(o,rows)}<h3>Posizione Network</h3><p>Movimenti ${rows.length} · volume ${eur(rows.reduce((a,x)=>a+(+x.amount_eur||0),0))} · emessi ${bc(em)} · riscattati ${bc(red)} · <strong>posizione netta ${bc(red-em)}</strong></p><h3>Movimenti</h3>${rows.map(x=>`<div class="row">${dstr(x.created_at)} — ${eur(x.amount_eur)}, pagati ${bc(x.bc_paid)}, cashback ${bc(x.cashback_bc)}${x.reversed_at?' · STORNATO':''}${x.note?`<br>${esc(x.note)}`:''}</div>`).join('')||'Nessun movimento'}`;
  }else return false;
 }catch(e){box.innerHTML='<p>Errore caricamento scheda: '+esc(e.message)+'</p>'}
 return true}
async function load(){await validateDoor();$('landing').hidden=true;$('auth').hidden=true;$('reset').hidden=true;$('app').hidden=false;$('logout').hidden=false;updateBackToAdmin();
 document.body.className=door;$('door').textContent=doorLabel(door);if(await renderScheda())return;
 const isAdmin=profile.role==='admin',isOperator=door==='operator',isTourist=door==='tourist';
 $('admin').hidden=!isAdmin||!!explicitPreview;
 $('wallet').hidden=!isTourist; // QR wallet solo Turista, mai Operatore/Admin.
 $('operatorsCard').hidden=!isTourist;
 $('myOperatorCard').hidden=!isOperator;
 $('txCard').hidden=isAdmin;
 if(isTourist){$('who').textContent=profile.full_name||profile.email; $('balance').textContent=(+profile.balance_bc||0).toFixed(2)+' BC';
 $('qrCode').textContent=profile.qr_code||''; $('qr').innerHTML=''; if(profile.qr_code)new QRCode($('qr'),{text:profile.qr_code,width:180,height:180})}
 const ops=await sb.from('operators').select('*').order('cashback_pct',{ascending:false}); myOps=(ops.data||[]).filter(o=>o.owner_id===me.id&&o.status==='active');
 touristOperators=ops.data||[];visibleOperatorCategories=uniqueCategories((ops.data||[]).filter(o=>profile.role==='admin'||o.status==='active'||o.owner_id===me.id).map(o=>o.category));refreshCategorySelects();renderTouristOperators();renderMyOperator(ops.data||[]); const cashOps=profile.role==='admin'?(ops.data||[]).filter(o=>o.status==='active'):myOps; $('cashierOperator').innerHTML=cashOps.map(o=>`<option value="${o.id}">${esc(o.business_name)} — ${esc(o.comune||'')} (${o.cashback_pct}%)</option>`).join('');
 $('cashier').hidden=!(profile.role==='admin'||(door==='operator'&&myOps.length));if(door==='operator'&&!myOps.length)$('myOperator').insertAdjacentHTML('beforeend','<p class="alert">Attività in attesa di validazione Admin: cassa non ancora attiva.</p>');
 const tx=await sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(50);
 $('txs').innerHTML=(tx.data||[]).map(t=>`<div class="row">${new Date(t.created_at).toLocaleString('it-IT')} — €${t.amount_eur}, pagati ${t.bc_paid} BC, cashback ${t.cashback_bc} BC</div>`).join('')||'Nessun movimento';
 if(door==='admin'){await loadAdmin()}}
let opMapObj=null;
function normalizeSearch(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()}
function renderTouristOperators(){const q=normalizeSearch($('opSearch').value),comune=normalizeSearch($('opComune').value);const filtered=q?touristOperators.filter(o=>normalizeSearch(o.business_name).includes(q)):comune?touristOperators.filter(o=>normalizeSearch(o.comune)===comune):touristOperators;renderOps(filtered,q||comune?'Nessun operatore trovato':'Nessun operatore attivo')}
$('opSearch').addEventListener('input',renderTouristOperators);$('opComune').addEventListener('change',renderTouristOperators);
function renderOps(list,emptyText='Nessun operatore attivo'){const act=list.filter(o=>o.status==='active');$('operators').innerHTML=act.map(o=>`<div class="row"><strong>${esc(o.business_name)}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')}<br>${esc(o.address||'')}<br>Cashback ${o.cashback_pct}% ${gpsBadge(o)}${mapLink(o)}</div>`).join('')||emptyText;
 const pins=act.filter(hasGps);const mapEl=$('opMap');if(mapEl&&window.L){if(opMapObj){opMapObj.remove();opMapObj=null}if(pins.length){opMapObj=L.map('opMap');L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(opMapObj);const bounds=[];pins.forEach(o=>{L.marker([+o.lat,+o.lng]).addTo(opMapObj).bindPopup(`<strong>${esc(o.business_name)}</strong><br>${esc(o.category||'')} · ${esc(o.comune||'')}<br>${esc(o.address||'')}<br>Cashback ${o.cashback_pct}%`);bounds.push([+o.lat,+o.lng])});opMapObj.fitBounds(bounds,{padding:[30,30]});setTimeout(()=>opMapObj&&opMapObj.invalidateSize(),200)}else mapEl.innerHTML='<p class="note">Mappa operatori: nessun operatore attivo con coordinate GPS.</p>'}}
async function renderMyOperator(ops){const mine=(ops||[]).filter(o=>o.owner_id===me.id);const card=$('myOperatorCard');if(!card)return;card.hidden=!(door==='operator'&&mine.length);if(card.hidden)return;$('myOperator').innerHTML=mine.map(o=>`<div class="row">${opDetails(o,profile)}<div id="operatorReport-${o.id}"><p class="note">Caricamento resoconto garanzia…</p></div><h3>Completa profilo e coordinate GPS</h3>${opForm(o,'myOp-'+o.id,false)}<button onclick="saveMyOperator('${o.id}')">Salva attività</button></div>`).join('');for(const o of mine){const tx=await sb.from('transactions').select('*').eq('operator_id',o.id).order('created_at',{ascending:false});const el=$('operatorReport-'+o.id);if(el)el.innerHTML=tx.error?'<p class="alert">Resoconto non disponibile: '+esc(tx.error.message)+'</p>':operatorReport(o,tx.data||[])}}
window.saveMyOperator=async id=>{try{const upd=readOpForm('myOp-'+id,false);let r=await sb.from('operators').update(upd).eq('id',id);if(r.error&&/column|schema cache/i.test(r.error.message)){['contact_name','email','phone','notes'].forEach(k=>delete upd[k]);r=await sb.from('operators').update(upd).eq('id',id);if(!r.error)alert('Salvato. Alcuni campi richiedono migrazione SQL operatori.')}if(r.error)throw r.error;alert('Attività aggiornata');load()}catch(e){alert(e.message)}};
function txTouristName(t){const x=allProfiles.find(p=>p.id===t.tourist_id)||demoTourists.find(p=>p.id===t.demo_tourist_id);return x?(x.full_name||x.email):'—'}
function txOperatorName(t){const x=allOperators.find(o=>o.id===t.operator_id);return x?x.business_name:'—'}
function renderKpis(){const circ=allTourists.reduce((a,t)=>a+(+t.balance_bc||0),0),em=allTx.reduce((a,t)=>a+(+t.cashback_bc||0),0),red=allTx.reduce((a,t)=>a+(+t.bc_paid||0),0),pend=allOperators.filter(o=>o.status==='pending').length;
 const cards=[['Crediti in circolazione',bc(circ)],['Crediti emessi (cashback)',bc(em)],['Crediti riscattati',bc(red)],['Turisti registrati',allTourists.length],['Operatori attivi',allOperators.filter(o=>o.status==='active').length+' / '+allOperators.length],['Operatori in attesa',pend],['Località attive',allLocations.filter(l=>l.stato==='Attiva').length+' / '+allLocations.length],['Movimenti ledger',allTx.length],['Volume operazioni',eur(allTx.reduce((a,t)=>a+(+t.amount_eur||0),0))]];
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
function filteredOps(){let f=allOperators.filter(o=>{const q=$('ofSearch').value.toLowerCase();return(!q||JSON.stringify(o).toLowerCase().includes(q))&&(!$('ofStatus').value||o.status===$('ofStatus').value)&&(!$('ofCategory').value||categoryKey(o.category)===categoryKey($('ofCategory').value))&&(!$('ofComune').value||o.comune===$('ofComune').value)&&(!$('ofModel').value||o.model===$('ofModel').value)&&(!$('ofCashMin').value||+o.cashback_pct>=+$('ofCashMin').value)});
 const s=$('ofSort').value;f.sort((a,b)=>s==='name'?a.business_name.localeCompare(b.business_name):s==='cashDesc'?b.cashback_pct-a.cashback_pct:s==='cashAsc'?a.cashback_pct-b.cashback_pct:new Date(b.created_at)-new Date(a.created_at));return f}
function renderAdminOperators(){const f=filteredOps();$('opCount').textContent=`Visualizzati ${f.length}/${allOperators.length}`;
 $('adminOperators').innerHTML=f.map(o=>{const owner=allProfiles.find(x=>x.id===o.owner_id);return `<div class="row">${opDetails(o,owner)}<br><button onclick="viewOperator('${o.id}')">Vedi scheda</button> <button type="button" onclick="toggleOperatorEdit('${o.id}')">Modifica operatore</button><div id="opEdit-${o.id}" hidden><h3>Modifica operatore</h3>${opForm(o,'op-'+o.id,true)}<button id="op-${o.id}-saveBtn" onclick="saveOperator('${o.id}')">${o.status==='pending'?'Valida':'Salva'}</button> <button type="button" class="secondary" onclick="toggleOperatorEdit('${o.id}',false)">Annulla</button></div></div>`}).join('')||'Nessun operatore con questi filtri'}
window.toggleOperatorEdit=(id,force)=>{const panel=$('opEdit-'+id);if(!panel)return;panel.hidden=typeof force==='boolean'?!force:!panel.hidden;if(!panel.hidden){panel.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('op-'+id+'-business_name')?.focus(),150)}};
['ofSearch','ofStatus','ofCategory','ofComune','ofModel','ofCashMin','ofSort'].forEach(id=>$(id).addEventListener('input',renderAdminOperators));
function clearNewOperatorForm(focus=true){const box=$('newOperatorForm');if(!box)return;box.innerHTML=opForm({business_name:'',category:'',comune:'',address:'',lat:null,lng:null,vat_number:'',contact_name:'',email:'',phone:'',cashback_pct:10,model:'consuntivo',deposit_eur:0,status:'pending',notes:''},'newOp',true);const msg=$('newOperatorMsg');if(msg)msg.textContent='Quadro pulito: inserire i dati del nuovo operatore.';if(focus){$('newOperatorBox')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('newOp-business_name')?.focus(),150)}}
$('newOperatorBtn').onclick=()=>clearNewOperatorForm(true);
$('createOperatorBtn').onclick=async()=>{const btn=$('createOperatorBtn'),msg=$('newOperatorMsg');try{const payload={owner_id:null,...readOpForm('newOp',true)};if(!payload.business_name)throw new Error('Inserire la ragione sociale');if(!payload.category)throw new Error('Inserire la categoria');if(!payload.comune)throw new Error('Inserire il Comune');if(payload.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email))throw new Error('Email attività non valida');btn.disabled=true;msg.textContent='Creazione operatore in corso…';let r=await sb.from('operators').insert(payload).select('id,business_name,status').single();if(r.error&&/column|schema cache/i.test(r.error.message)){['contact_name','email','phone','notes'].forEach(k=>delete payload[k]);r=await sb.from('operators').insert(payload).select('id,business_name,status').single()}if(r.error){if(/row-level security|policy/i.test(r.error.message))throw new Error('Salvataggio bloccato da RLS Supabase: eseguire supabase-migration-admin-operatori.sql, poi riprovare. Nessun operatore creato.');throw r.error}msg.textContent=`Operatore creato: ${r.data.business_name} (${r.data.status}). Quadro pronto per un nuovo inserimento.`;clearNewOperatorForm(false);msg.textContent=`Operatore creato: ${r.data.business_name} (${r.data.status}). Quadro pulito e pronto per un nuovo inserimento.`;await loadAdmin()}catch(e){msg.textContent=e.message;alert(e.message)}finally{btn.disabled=false}};
window.syncOperatorSaveButton=p=>{const s=$(p+'-status'),b=$(p+'-saveBtn');if(s&&b)b.textContent=s.value==='pending'?'Valida':'Salva'};
window.saveOperator=async id=>{try{const upd=readOpForm('op-'+id,true);if(upd.status==='pending')upd.status='active';let r=await sb.from('operators').update(upd).eq('id',id);if(r.error&&/column|schema cache/i.test(r.error.message)){['contact_name','email','phone','notes'].forEach(k=>delete upd[k]);r=await sb.from('operators').update(upd).eq('id',id);if(!r.error)alert('Salvato. Alcuni campi richiedono migrazione SQL operatori.')}if(r.error)throw r.error;toggleOperatorEdit(id,false);load()}catch(e){alert(e.message)}};
$('exportOps').onclick=()=>downloadCsv('operatori-filtrati.csv',[['ragione_sociale','categoria','comune','indirizzo','lat','lng','gps','partita_iva','referente','email','telefono','cashback_pct','modello','deposito_eur','stato','note','creazione'],...filteredOps().map(o=>{const ow=allProfiles.find(x=>x.id===o.owner_id);return[o.business_name,o.category,o.comune,o.address,o.lat,o.lng,hasGps(o)?'presente':'da completare',o.vat_number,o.contact_name||ow?.full_name,o.email||ow?.email,o.phone||ow?.phone,o.cashback_pct,o.model,o.deposit_eur,o.status,o.notes,o.created_at]})]);
function filteredTx(){return allTx.filter(t=>{const q=$('lfSearch').value.toLowerCase(),tour=$('lfTourist').value;return(!q||(txTouristName(t)+' '+txOperatorName(t)+' '+(t.note||'')).toLowerCase().includes(q))&&(!$('lfMonth').value||(t.created_at||'').startsWith($('lfMonth').value))&&(!tour||t.tourist_id===tour)&&(!$('lfOperator').value||t.operator_id===$('lfOperator').value)&&(!$('lfExcludeReversed').checked||!t.reversed_at)})}
function renderLedger(){const f=filteredTx();$('ledgerTotals').textContent=`Movimenti ${f.length}/${allTx.length} · volume ${eur(f.reduce((a,t)=>a+(+t.amount_eur||0),0))} · riscattati ${bc(f.reduce((a,t)=>a+(+t.bc_paid||0),0))} · cashback ${bc(f.reduce((a,t)=>a+(+t.cashback_bc||0),0))}`;
 $('ledger').innerHTML=f.map(t=>`<div class="row">${dstr(t.created_at)} — <strong>${esc(txTouristName(t))}</strong> presso <strong>${esc(txOperatorName(t))}</strong><br>${eur(t.amount_eur)} · pagati ${bc(t.bc_paid)} · cashback ${bc(t.cashback_bc)} · ${esc(t.type||'purchase')}${t.reversed_at?' · STORNATO':''}${t.note?`<br>${esc(t.note)}`:''}${!t.reversed_at?`<br><button class="secondary" onclick="reverseTx('${t.id}')">Storna movimento</button>`:''}</div>`).join('')||'Nessun movimento con questi filtri'}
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

$('applyTx').onclick=async()=>{try{let key=$('touristKey').value.trim();
 let q=sb.from('profiles').select('*'); q=key.includes('@')?q.eq('email',key):q.eq('qr_code',key);
 const {data:t,error}=await q.single(); if(error)throw new Error('Turista non trovato (Admin/operatore: verifica RLS/QR)');
 const opId=$('cashierOperator').value; if(!opId)throw new Error('Nessun operatore attivo selezionato'); const op={id:opId};
 const r=await sb.rpc('apply_transaction',{p_tourist:t.id,p_operator:op.id,p_amount:+$('amount').value,p_bc_paid:+$('bcPaid').value});
 if(r.error)throw r.error; alert('Operazione registrata'); load()}catch(e){alert(e.message)}};
// Helper condivisi e caricamento Admin (ripristinati: la loro assenza lasciava Quadro/operatori vuoti).
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function bc(v){return (+v||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' BC'}
function eur(v){return (+v||0).toLocaleString('it-IT',{style:'currency',currency:'EUR'})}
function operatorReport(o,rowsAll){const created=o.created_at?new Date(o.created_at):new Date();const promo2027=created<new Date('2028-01-01T00:00:00');const start=promo2027?new Date('2027-07-01T00:00:00'):created;const end=promo2027?new Date('2028-01-01T00:00:00'):new Date(created.getFullYear()+1,created.getMonth(),created.getDate());const threshold=promo2027?52.5:105;const rows=(rowsAll||[]).filter(x=>!x.reversed_at&&new Date(x.created_at)>=start&&new Date(x.created_at)<end);const sales=rows.reduce((a,x)=>a+(+x.amount_eur||0),0),issued=rows.reduce((a,x)=>a+(+x.cashback_bc||0),0),redeemed=rows.reduce((a,x)=>a+(+x.bc_paid||0),0);const byCustomer={};rows.forEach(x=>{const id=x.tourist_id||x.demo_tourist_id||'anonimo';byCustomer[id]=(byCustomer[id]||0)+1});const customers=Object.keys(byCustomer).length,returning=Object.values(byCustomer).filter(n=>n>1).length;const reached=sales>=threshold;const pct=Math.min(100,sales/threshold*100);return `<section class="operator-report"><h3>Resoconto BelìceCoin e garanzia</h3><p class="report-lead">Canone: <strong>gratuito fino al 30/06/2027</strong> per registrazioni entro il 30/06/2027; <strong>€52,50 oltre IVA</strong> dal 01/07/2027 al 31/12/2027; <strong>€105,00/anno oltre IVA</strong> dal 01/01/2028. ${promo2027?'Nel secondo semestre 2027':'Nei primi 12 mesi'} il circuito ha tracciato per la tua attività <strong>${eur(sales)}</strong> di vendite.</p><div class="guarantee-progress" aria-label="Avanzamento garanzia ${pct.toFixed(0)}%"><span style="width:${pct}%"></span></div><p><strong>${reached?promo2027?'Garanzia superata: vendite tracciate pari o superiori a €52,50.':'Garanzia superata: vendite tracciate pari o superiori al canone.':promo2027?'Garanzia in corso: se entro il 31/12/2027 le vendite tracciate resteranno sotto €52,50, tutto il 2028 sarà gratuito.':'Garanzia in corso: se a fine periodo le vendite tracciate resteranno sotto €105, il secondo anno sarà gratuito.'}</strong><br>Periodo garanzia: ${dstr(start.toISOString())} – ${dstr(end.toISOString())}</p><div class="report-grid"><div><span>Vendite tracciate</span><strong>${eur(sales)}</strong></div><div><span>Operazioni</span><strong>${rows.length}</strong></div><div><span>Clienti raggiunti</span><strong>${customers}</strong></div><div><span>Clienti ritornati</span><strong>${returning}</strong></div><div><span>Crediti emessi</span><strong>${bc(issued)}</strong></div><div><span>Crediti spesi da te</span><strong>${bc(redeemed)}</strong></div></div><p class="note">Vendite tracciate = totale degli scontrini registrati nel circuito quando il cliente riceve o spende BelìceCoin. Esclude operazioni stornate. Il resoconto è la base trasparente per valutare il rinnovo.</p></section>`}

function dstr(v){return v?new Date(v).toLocaleString('it-IT'):'—'}
function downloadCsv(name,rows){const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function hasGps(o){return o&&o.lat!==null&&o.lat!==undefined&&o.lat!==''&&o.lng!==null&&o.lng!==undefined&&o.lng!==''&&isFinite(+o.lat)&&isFinite(+o.lng)}
function gpsBadge(o){return hasGps(o)?'<span class="badge">GPS presente</span>':'<span class="badge warn">GPS da completare</span>'}
function mapLink(o){return hasGps(o)?` <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.lat+','+o.lng)}">Apri in mappa</a>`:''}
function parseGpsPair(v){const m=String(v||'').trim().match(/^(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)$/);if(!m)return null;const lat=+m[1].replace(',','.'),lng=+m[2].replace(',','.');return lat>=-90&&lat<=90&&lng>=-180&&lng<=180?[lat,lng]:null}
function readGps(latId,lngId,pairId){let lat=$(latId)?.value,lng=$(lngId)?.value;const p=pairId?parseGpsPair($(pairId)?.value):null;if(p&&(lat===''||lng===''))[lat,lng]=p;lat=lat===''||lat==null?null:+lat;lng=lng===''||lng==null?null:+lng;if((lat===null)!==(lng===null))throw new Error('Coordinate GPS: inserire latitudine e longitudine insieme');if(lat!==null&&(!(lat>=-90&&lat<=90)||!(lng>=-180&&lng<=180)))throw new Error('Coordinate GPS fuori intervallo');return{lat,lng}}
function useMyPosition(latId,lngId,pairId,msgId){const m=msgId?$(msgId):null;if(!navigator.geolocation){if(m)m.textContent='Geolocalizzazione non disponibile';return}if(m)m.textContent='Rilevamento posizione…';navigator.geolocation.getCurrentPosition(p=>{const lat=p.coords.latitude.toFixed(6),lng=p.coords.longitude.toFixed(6);$(latId).value=lat;$(lngId).value=lng;if(pairId&&$(pairId))$(pairId).value=lat+', '+lng;if(m)m.textContent='Posizione rilevata: '+lat+', '+lng},e=>{if(m)m.textContent='Posizione non rilevata: '+e.message},{enableHighAccuracy:true,timeout:10000})}

const NEW_CATEGORY_VALUE='__nuova_categoria__';
function cleanCategory(v){return String(v??'').trim().replace(/\s+/g,' ')}
function categoryKey(v){return cleanCategory(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('it-IT')}
function uniqueCategories(values,current=''){
 const map=new Map(),cur=cleanCategory(current);
 // La categoria corrente resta selezionabile con la sua grafia esatta, anche se varianti equivalenti esistono già.
 if(cur)map.set(categoryKey(cur),cur);
 [...(values||[]),...pendingOperatorCategories].forEach(v=>{const c=cleanCategory(v),k=categoryKey(c);if(c&&k&&!map.has(k))map.set(k,c)});
 return [...map.values()].sort((a,b)=>a.localeCompare(b,'it-IT',{sensitivity:'base'}));
}
function categoryOptions(current=''){
 const cur=cleanCategory(current),cats=uniqueCategories(visibleOperatorCategories,cur);
 return `<option value="" ${cur?'':'selected'}>Seleziona categoria</option>`+cats.map(c=>`<option value="${esc(c)}" ${c===cur?'selected':''}>${esc(c)}</option>`).join('')+`<option value="${NEW_CATEGORY_VALUE}">Nuova Categoria</option>`;
}
function categoryField(id,current=''){
 return `<label>Categoria <select id="${id}" data-category-select onchange="onCategorySelect('${id}')">${categoryOptions(current)}</select></label>
 <div id="${id}-newBox" class="new-category-box" hidden>
  <label>Nuova categoria <input id="${id}-newInput" autocomplete="off" placeholder="Scrivi la nuova categoria" onkeydown="if(event.key==='Enter'){event.preventDefault();confirmNewCategory('${id}')}"></label>
  <div class="new-category-actions"><button type="button" onclick="confirmNewCategory('${id}')">Conferma categoria</button><button type="button" class="secondary" onclick="cancelNewCategory('${id}')">Annulla</button></div>
  <p id="${id}-newMsg" class="note" role="status" aria-live="polite"></p>
 </div>`;
}
function refreshCategorySelects(selectedId='',selectedValue=''){
 document.querySelectorAll('select[data-category-select]').forEach(sel=>{
  const wasNew=sel.id!==selectedId&&sel.value===NEW_CATEGORY_VALUE;
  const current=sel.id===selectedId?selectedValue:(wasNew?'':sel.value);
  sel.innerHTML=categoryOptions(current);sel.value=wasNew?NEW_CATEGORY_VALUE:(current||'');
 });
}
window.onCategorySelect=id=>{
 const sel=$(id),box=$(id+'-newBox'),input=$(id+'-newInput'),msg=$(id+'-newMsg');if(!sel||!box)return;
 const isNew=sel.value===NEW_CATEGORY_VALUE;box.hidden=!isNew;
 if(isNew){box.querySelector('label')?.removeAttribute('hidden');box.querySelector('.new-category-actions')?.removeAttribute('hidden');if(msg)msg.textContent='Inserisci una categoria non presente in elenco, poi conferma.';setTimeout(()=>input?.focus(),50)}
};
window.cancelNewCategory=id=>{
 const sel=$(id),box=$(id+'-newBox'),input=$(id+'-newInput'),msg=$(id+'-newMsg');
 if(input)input.value='';if(msg)msg.textContent='';if(box)box.hidden=true;if(sel){sel.value='';sel.focus()}
};
window.confirmNewCategory=id=>{
 const sel=$(id),input=$(id+'-newInput'),msg=$(id+'-newMsg'),box=$(id+'-newBox');if(!sel||!input)return;
 const proposed=cleanCategory(input.value);
 if(!proposed){if(msg)msg.textContent='Inserisci il nome della nuova categoria.';input.focus();return}
 if(categoryKey(proposed)===categoryKey('Nuova Categoria')){if(msg)msg.textContent='“Nuova Categoria” è la voce di comando: scegli un nome diverso.';input.focus();return}
 const existing=uniqueCategories(visibleOperatorCategories).find(c=>categoryKey(c)===categoryKey(proposed));
 if(existing){
  refreshCategorySelects(id,existing);if(box)box.hidden=true;input.value='';
  if(msg)msg.textContent=`Categoria già presente: è stata selezionata “${existing}”.`;
  // Il messaggio resta leggibile anche chiudendo il box di inserimento.
  if(box){box.hidden=false;box.querySelector('label')?.setAttribute('hidden','');box.querySelector('.new-category-actions')?.setAttribute('hidden','')}
  return;
 }
 pendingOperatorCategories=uniqueCategories([...pendingOperatorCategories,proposed]);
 refreshCategorySelects(id,proposed);
 if(box)box.hidden=true;input.value='';if(msg)msg.textContent='';
};
function readCategory(id){
 const sel=$(id);if(!sel)throw new Error('Campo categoria non trovato');
 if(sel.value===NEW_CATEGORY_VALUE)throw new Error('Conferma la nuova categoria oppure annulla e seleziona una categoria esistente');
 return cleanCategory(sel.value);
}
async function loadVisibleOperatorCategories(){
 try{
  const r=await sb.from('operators').select('category,status').eq('status','active');
  if(!r.error)visibleOperatorCategories=uniqueCategories((r.data||[]).map(o=>o.category));
 }catch(e){}
 refreshCategorySelects();
}
function opDetails(o,owner){return `<strong>${esc(o.business_name||'')}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')}<br>${esc(o.address||'Indirizzo da completare')}<br>Coordinate GPS: ${hasGps(o)?esc(o.lat)+', '+esc(o.lng):'da completare'} ${gpsBadge(o)}${mapLink(o)}<br>Partita IVA: ${esc(o.vat_number||'—')} · Referente: ${esc(o.contact_name||owner?.full_name||'—')}<br>Email: ${esc(o.email||owner?.email||'—')} · Telefono: ${esc(o.phone||owner?.phone||'—')}<br>Cashback ${esc(o.cashback_pct)}% · Modello ${esc(o.model||'consuntivo')} · Deposito ${eur(o.deposit_eur||0)} · Stato ${esc(o.status||'pending')}${o.notes?`<br>Note: ${esc(o.notes)}`:''}`}
function opForm(o,p,admin){const v=k=>esc(o?.[k]??'');return `<div class="inline-form operator-form">
<label>Ragione sociale <input id="${p}-business_name" value="${v('business_name')}"></label>
${categoryField(p+'-category',o?.category||'')}
<label>Comune <input id="${p}-comune" value="${v('comune')}"></label>
<label class="op-span-2">Indirizzo attività <input id="${p}-address" value="${v('address')}"></label>
<label>GPS coppia lat, lng <input id="${p}-gpsPair" value="${hasGps(o)?esc(o.lat)+', '+esc(o.lng):''}" placeholder="37.650000, 12.830000"></label>
<label>Latitudine <input id="${p}-lat" type="number" step="any" value="${v('lat')}"></label>
<label>Longitudine <input id="${p}-lng" type="number" step="any" value="${v('lng')}"></label>
<label>Posizione rilevatore<button type="button" class="secondary position-btn" onclick="useMyPosition('${p}-lat','${p}-lng','${p}-gpsPair','${p}-gpsMsg')">Usa la mia posizione</button><span id="${p}-gpsMsg" class="note"></span></label>
<label>Partita IVA <input id="${p}-vat_number" value="${v('vat_number')}"></label>
<label>Referente <input id="${p}-contact_name" value="${v('contact_name')}"></label>
<label>Email attività <input id="${p}-email" type="email" value="${v('email')}"></label>
<label>Telefono attività <input id="${p}-phone" value="${v('phone')}"></label>
<label>Cashback % <input id="${p}-cashback_pct" type="number" min="5" step="0.01" value="${v('cashback_pct')||10}"></label>
<label>Modello <select id="${p}-model"><option ${o?.model==='consuntivo'?'selected':''}>consuntivo</option><option ${o?.model==='prefunding'?'selected':''}>prefunding</option></select></label>
<label>Deposito € <input id="${p}-deposit_eur" type="number" step="0.01" value="${v('deposit_eur')||0}"></label>
${admin?`<label>Stato <select id="${p}-status" onchange="syncOperatorSaveButton('${p}')"><option value="pending" ${o?.status==='pending'?'selected':''}>In attesa</option><option value="active" ${o?.status==='active'?'selected':''}>Attivo</option><option value="rejected" ${o?.status==='rejected'?'selected':''}>Rifiutato</option></select></label>`:''}
<label class="op-span-3">Note <textarea id="${p}-notes" rows="2">${v('notes')}</textarea></label></div>`}
function readOpForm(p,admin){const g=readGps(p+'-lat',p+'-lng',p+'-gpsPair');const upd={business_name:$(p+'-business_name').value.trim(),category:readCategory(p+'-category'),comune:$(p+'-comune').value.trim(),address:$(p+'-address').value.trim(),lat:g.lat,lng:g.lng,vat_number:$(p+'-vat_number').value.trim(),contact_name:$(p+'-contact_name').value.trim(),email:$(p+'-email').value.trim(),phone:$(p+'-phone').value.trim(),cashback_pct:Math.max(5,+$(p+'-cashback_pct').value||5),model:$(p+'-model').value,deposit_eur:+$(p+'-deposit_eur').value||0,notes:$(p+'-notes').value.trim()};if(admin)upd.status=$(p+'-status').value;return upd}
// Gestione Località (Area Admin)
const LOCATION_COMUNI=['Calatafimi-Segesta','Caltabellotta','Campobello di Mazara','Castelvetrano','Contessa Entellina','Gibellina','Menfi','Montevago','Partanna','Poggioreale','Salaparuta','Salemi','Sambuca di Sicilia','Santa Margherita di Belìce','Santa Ninfa','Sciacca','Vita'];
const LOCATION_TYPES=['Città','Paese','Circoscrizione','Frazione','Borgo agricolo','Borgo marinaro'];
const NEW_LOCATION_TYPE='__altra_tipologia__';
let pendingLocationTypes=[];
function locationTypes(current=''){const cur=cleanCategory(current);return uniqueCategories([...LOCATION_TYPES,...allLocations.map(l=>l.tipologia),...pendingLocationTypes],cur)}
function locationTypeOptions(current=''){const cur=cleanCategory(current);return `<option value="" ${cur?'':'selected'}>Seleziona tipologia</option>`+locationTypes(cur).map(t=>`<option value="${esc(t)}" ${t===cur?'selected':''}>${esc(t)}</option>`).join('')+`<option value="${NEW_LOCATION_TYPE}">Inserisci altra tipologia</option>`}
function locationTypeField(id,current=''){return `<label>Tipologia <select id="${id}" data-location-type-select onchange="onLocationTypeSelect('${id}')">${locationTypeOptions(current)}</select></label><div id="${id}-newBox" class="new-category-box" hidden><label>Altra tipologia <input id="${id}-newInput" autocomplete="off" placeholder="Scrivi la nuova tipologia" onkeydown="if(event.key==='Enter'){event.preventDefault();confirmNewLocationType('${id}')}"></label><div class="new-category-actions"><button type="button" onclick="confirmNewLocationType('${id}')">Conferma tipologia</button><button type="button" class="secondary" onclick="cancelNewLocationType('${id}')">Annulla</button></div><p id="${id}-newMsg" class="note" role="status" aria-live="polite"></p></div>`}
function refreshLocationTypeSelects(selectedId='',selectedValue=''){document.querySelectorAll('select[data-location-type-select]').forEach(sel=>{const wasNew=sel.id!==selectedId&&sel.value===NEW_LOCATION_TYPE;const current=sel.id===selectedId?selectedValue:(wasNew?'':sel.value);sel.innerHTML=locationTypeOptions(current);sel.value=wasNew?NEW_LOCATION_TYPE:(current||'')})}
window.onLocationTypeSelect=id=>{const sel=$(id),box=$(id+'-newBox'),input=$(id+'-newInput'),msg=$(id+'-newMsg');if(!sel||!box)return;const isNew=sel.value===NEW_LOCATION_TYPE;box.hidden=!isNew;if(isNew){box.querySelector('label')?.removeAttribute('hidden');box.querySelector('.new-category-actions')?.removeAttribute('hidden');if(msg)msg.textContent='Inserisci una tipologia non presente in elenco, poi conferma.';setTimeout(()=>input?.focus(),50)}};
window.cancelNewLocationType=id=>{const sel=$(id),box=$(id+'-newBox'),input=$(id+'-newInput'),msg=$(id+'-newMsg');if(input)input.value='';if(msg)msg.textContent='';if(box)box.hidden=true;if(sel){sel.value='';sel.focus()}};
window.confirmNewLocationType=id=>{const sel=$(id),input=$(id+'-newInput'),msg=$(id+'-newMsg'),box=$(id+'-newBox');if(!sel||!input)return;const proposed=cleanCategory(input.value);if(!proposed){if(msg)msg.textContent='Inserisci il nome della nuova tipologia.';input.focus();return}if(categoryKey(proposed)===categoryKey('Inserisci altra tipologia')){if(msg)msg.textContent='Scegli un nome diverso dalla voce di comando.';input.focus();return}const existing=locationTypes().find(t=>categoryKey(t)===categoryKey(proposed));if(existing){refreshLocationTypeSelects(id,existing);input.value='';if(box){box.hidden=false;box.querySelector('label')?.setAttribute('hidden','');box.querySelector('.new-category-actions')?.setAttribute('hidden','')}if(msg)msg.textContent=`Tipologia già presente: è stata selezionata “${existing}”.`;return}pendingLocationTypes=uniqueCategories([...pendingLocationTypes,proposed]);refreshLocationTypeSelects(id,proposed);if(box)box.hidden=true;input.value='';if(msg)msg.textContent=''};
function readLocationType(id){const sel=$(id);if(!sel)throw new Error('Campo tipologia non trovato');if(sel.value===NEW_LOCATION_TYPE)throw new Error('Conferma la nuova tipologia oppure annulla e seleziona una tipologia esistente');return cleanCategory(sel.value)}
function locationDetails(l){return `<strong>${esc(l.name||'')}</strong> — ${esc(l.tipologia||'Tipologia da completare')}<br>CAP ${esc(l.cap||'—')} · Comune ${esc(l.comune||'—')} · Provincia ${esc(l.provincia||'—')}<br>Stato ${esc(l.stato||'In adesione')} · Rete turistica ${l.rete_turistica?'Sì':'No'}${l.note_territoriali?`<br>Note territoriali: ${esc(l.note_territoriali)}`:''}`}
function locationForm(l,p){const v=k=>esc(l?.[k]??'');const comuni=uniqueCategories(LOCATION_COMUNI,l?.comune||'');return `<div class="inline-form location-form">
<label class="loc-span-2">Denominazione località <input id="${p}-name" value="${v('name')}"></label>
<label>CAP <input id="${p}-cap" inputmode="numeric" maxlength="5" value="${v('cap')}" placeholder="91022"></label>
<label>Comune <select id="${p}-comune"><option value="">Seleziona Comune</option>${comuni.map(c=>`<option value="${esc(c)}" ${c===l?.comune?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
<label>Provincia <select id="${p}-provincia"><option value="">Seleziona Provincia</option>${['Trapani','Agrigento','Palermo'].map(c=>`<option ${c===l?.provincia?'selected':''}>${c}</option>`).join('')}</select></label>
${locationTypeField(p+'-tipologia',l?.tipologia||'')}
<label>Stato <select id="${p}-stato">${['Attiva','In adesione','Sospesa'].map(c=>`<option ${c===(l?.stato||'In adesione')?'selected':''}>${c}</option>`).join('')}</select></label>
<label>Rete turistica <select id="${p}-rete_turistica"><option value="si" ${l?.rete_turistica?'selected':''}>Sì</option><option value="no" ${!l?.rete_turistica?'selected':''}>No</option></select></label>
<label class="loc-span-2">Foto (URL immagine) <input id="${p}-foto_url" type="url" value="${v('foto_url')}" placeholder="https://..."></label>
<label class="loc-span-2">Descrizione <textarea id="${p}-descrizione" rows="4">${v('descrizione')}</textarea></label>
<label class="loc-span-3">Punti di interesse (uno per riga) <textarea id="${p}-punti_interesse" rows="5">${v('punti_interesse')}</textarea></label>
<label>Longitudine centro località <input id="${p}-lng" type="number" step="any" value="${v('lng')}"></label>
<label>Latitudine centro località <input id="${p}-lat" type="number" step="any" value="${v('lat')}"></label>
<label class="loc-span-3">Note territoriali <textarea id="${p}-note_territoriali" rows="2">${v('note_territoriali')}</textarea></label></div>`}
function readLocationForm(p){const payload={name:$(p+'-name').value.trim(),cap:$(p+'-cap').value.trim(),comune:$(p+'-comune').value,provincia:$(p+'-provincia').value,tipologia:readLocationType(p+'-tipologia'),stato:$(p+'-stato').value,rete_turistica:$(p+'-rete_turistica').value==='si',foto_url:$(p+'-foto_url').value.trim()||null,descrizione:$(p+'-descrizione').value.trim(),punti_interesse:$(p+'-punti_interesse').value.trim(),lat:$(p+'-lat').value?+$(p+'-lat').value:null,lng:$(p+'-lng').value?+$(p+'-lng').value:null,note_territoriali:$(p+'-note_territoriali').value.trim()};if(!payload.name)throw new Error('Inserire la denominazione della località');if(payload.cap&&!/^\d{5}$/.test(payload.cap))throw new Error('CAP non valido: inserire 5 cifre');if(!payload.comune)throw new Error('Selezionare il Comune');if(!payload.provincia)throw new Error('Selezionare la Provincia');if(!payload.tipologia)throw new Error('Selezionare la tipologia');return payload}
function filteredLocations(){let f=allLocations.filter(l=>{const q=$('locfSearch').value.toLowerCase();return(!q||JSON.stringify(l).toLowerCase().includes(q))&&(!$('locfComune').value||l.comune===$('locfComune').value)&&(!$('locfProvincia').value||l.provincia===$('locfProvincia').value)&&(!$('locfTipologia').value||categoryKey(l.tipologia)===categoryKey($('locfTipologia').value))&&(!$('locfStato').value||l.stato===$('locfStato').value)&&(!$('locfRete').value||($('locfRete').value==='si')===!!l.rete_turistica)});const s=$('locfSort').value;f.sort((a,b)=>s==='comune'?(a.comune||'').localeCompare(b.comune||'','it-IT')||(a.name||'').localeCompare(b.name||'','it-IT'):s==='new'?new Date(b.created_at)-new Date(a.created_at):(a.name||'').localeCompare(b.name||'','it-IT'));return f}
function renderAdminLocations(){const f=filteredLocations();$('locCount').textContent=`Visualizzate ${f.length}/${allLocations.length}`;$('adminLocations').innerHTML=f.map(l=>`<div class="row">${locationDetails(l)}<br><button onclick="viewLocation('${l.id}')">Vedi scheda</button> <button type="button" onclick="toggleLocationEdit('${l.id}')">Modifica località</button><div id="locEdit-${l.id}" hidden><h3>Modifica località</h3>${locationForm(l,'loc-'+l.id)}<button onclick="saveLocation('${l.id}')">Salva</button> <button type="button" class="secondary" onclick="toggleLocationEdit('${l.id}',false)">Annulla</button></div></div>`).join('')||'Nessuna località con questi filtri'}
window.toggleLocationEdit=(id,force)=>{const panel=$('locEdit-'+id);if(!panel)return;panel.hidden=typeof force==='boolean'?!force:!panel.hidden;if(!panel.hidden){panel.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('loc-'+id+'-name')?.focus(),150)}};
['locfSearch','locfComune','locfProvincia','locfTipologia','locfStato','locfRete','locfSort'].forEach(id=>$(id).addEventListener('input',renderAdminLocations));
function clearNewLocationForm(focus=true){const box=$('newLocationForm');if(!box)return;box.innerHTML=locationForm({name:'',cap:'',comune:'',provincia:'',tipologia:'',stato:'In adesione',rete_turistica:false,note_territoriali:''},'newLoc');const msg=$('newLocationMsg');if(msg)msg.textContent='Quadro pulito: inserire i dati della nuova località.';if(focus){$('newLocationBox')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('newLoc-name')?.focus(),150)}}
$('newLocationBtn').onclick=()=>clearNewLocationForm(true);
$('createLocationBtn').onclick=async()=>{const btn=$('createLocationBtn'),msg=$('newLocationMsg');try{const payload=readLocationForm('newLoc');btn.disabled=true;msg.textContent='Creazione località in corso…';const r=await sb.from('locations').insert(payload).select('id,name,comune,stato').single();if(r.error){if(/relation|schema cache|does not exist/i.test(r.error.message))throw new Error('Tabella località non ancora creata: eseguire supabase-migration-localita.sql, poi riprovare. Nessuna località creata.');if(/row-level security|policy/i.test(r.error.message))throw new Error('Salvataggio bloccato da RLS Supabase: verificare migrazione località. Nessuna località creata.');throw r.error}clearNewLocationForm(false);msg.textContent=`Località creata: ${r.data.name} (${r.data.comune}, ${r.data.stato}). Quadro pulito e pronto per un nuovo inserimento.`;await loadAdmin()}catch(e){msg.textContent=e.message;alert(e.message)}finally{btn.disabled=false}};
window.saveLocation=async id=>{try{const upd=readLocationForm('loc-'+id);const r=await sb.from('locations').update({...upd,updated_at:new Date().toISOString()}).eq('id',id);if(r.error)throw r.error;toggleLocationEdit(id,false);alert('Località aggiornata');await loadAdmin()}catch(e){alert(e.message)}};
let locationMapObj=null;
function operatorMarkerKind(category){const c=normalizeSearch(category||'');if(/hotel|alberg|b&b|bed|ricett|allogg|agritur|residence|affittacamere|casa vacanze|ostello|camping/.test(c))return{label:'Ricettività',icon:'🏨',cls:'stay'};if(/ristor|pizzer|trattor|osteria|bar|caffe|enoteca|gelateria|pasticceria|panificio|forno/.test(c))return{label:'Ristorazione',icon:'🍽️',cls:'food'};if(/esperienz|tour|guida|escursion|attivit|museo|cantina|degustaz|oleificio|frantoio|noleggio|boat|barca/.test(c))return{label:'Esperienze',icon:'🎟️',cls:'exp'};if(/negozio|shop|commerc|artigian|prodott|alimentari|farmacia/.test(c))return{label:'Commercio',icon:'🛍️',cls:'shop'};return{label:'Altri operatori',icon:'📍',cls:'other'}}
window.viewLocation=id=>{const l=allLocations.find(x=>x.id===id);if(!l)return;const box=$('scheda');const poi=String(l.punti_interesse||'').split(/\n|;/).map(x=>x.trim()).filter(Boolean);const ops=allOperators.filter(o=>normalizeSearch(o.comune)===normalizeSearch(l.comune));const mapped=ops.filter(hasGps);box.hidden=false;box.innerHTML=`<h2>Scheda Località — ${esc(l.name||'')}</h2>${l.foto_url?`<img class="location-photo" src="${esc(l.foto_url)}" alt="Foto di ${esc(l.name||'località')}">`:''}<div class="row">${locationDetails(l)}</div>${l.descrizione?`<h3>Descrizione</h3><p>${esc(l.descrizione)}</p>`:''}${poi.length?`<h3>Punti di interesse</h3><ul>${poi.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<h3>Mappa operatori — ${esc(l.comune||'')}</h3><div class="map-legend"><span>🏨 Ricettività</span><span>🍽️ Ristorazione</span><span>🎟️ Esperienze</span><span>🛍️ Commercio</span><span>📍 Altri operatori</span></div><div id="locationMap" class="location-map"></div><p class="note">Operatori nel Comune: ${ops.length}; con segnaposto GPS in mappa: ${mapped.length}${ops.length>mapped.length?`; senza coordinate GPS: ${ops.length-mapped.length}`:''}.</p>${ops.length?`<div>${ops.map(o=>{const k=operatorMarkerKind(o.category);return `<div class="row">${k.icon} <strong>${esc(o.business_name||'')}</strong> — ${esc(o.category||k.label)} · ${esc(o.address||'Indirizzo da completare')} · Stato ${esc(o.status||'pending')}${hasGps(o)?'':' · GPS da completare'}</div>`}).join('')}</div>`:'<p>Nessun operatore ancora collegato a questo Comune.</p>'}<button onclick="document.getElementById('scheda').hidden=true">Chiudi scheda</button>`;box.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>{const el=$('locationMap');if(!el||!window.L)return;if(locationMapObj){locationMapObj.remove();locationMapObj=null}const center=(l.lat&&l.lng)?[+l.lat,+l.lng]:(mapped.length?[+mapped[0].lat,+mapped[0].lng]:[37.7,12.95]);locationMapObj=L.map(el).setView(center,12);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(locationMapObj);if(l.lat&&l.lng)L.marker(center).addTo(locationMapObj).bindPopup(`<strong>${esc(l.name||'')}</strong><br>${esc(l.comune||'')}`);const bounds=l.lat&&l.lng?[center]:[];mapped.forEach(o=>{const k=operatorMarkerKind(o.category);const icon=L.divIcon({className:'operator-marker '+k.cls,html:`<span>${k.icon}</span>`,iconSize:[34,34],iconAnchor:[17,17]});L.marker([+o.lat,+o.lng],{icon}).addTo(locationMapObj).bindPopup(`<strong>${k.icon} ${esc(o.business_name||'')}</strong><br>${esc(o.category||k.label)} · ${esc(o.comune||'')}<br>${esc(o.address||'')}<br>Cashback ${esc(o.cashback_pct)}% · Stato ${esc(o.status||'pending')}`);bounds.push([+o.lat,+o.lng])});if(bounds.length>1)locationMapObj.fitBounds(bounds,{padding:[30,30]});setTimeout(()=>locationMapObj&&locationMapObj.invalidateSize(),150)},80)};
$('exportLocations').onclick=()=>downloadCsv('localita-filtrate.csv',[['denominazione','cap','comune','provincia','tipologia','stato','rete_turistica','note_territoriali','creazione'],...filteredLocations().map(l=>[l.name,l.cap,l.comune,l.provincia,l.tipologia,l.stato,l.rete_turistica?'Sì':'No',l.note_territoriali,l.created_at])]);
function fillSelect(id,values,label){const el=$(id),cur=el.value;el.innerHTML=`<option value="">${label}</option>`+[...new Set(values.filter(Boolean))].sort().map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');el.value=cur}
function initAdminTabs(){document.querySelectorAll('[data-admin-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-admin-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('[data-admin-panel]').forEach(p=>p.hidden=p.dataset.adminPanel!==b.dataset.adminTab)});const first=document.querySelector('[data-admin-tab="quadro"]');if(first&&!document.querySelector('[data-admin-tab].active'))first.classList.add('active')}
async function loadAdmin(){
 initAdminTabs();
 const [pr,op,tx,dm,lc]=await Promise.all([
  sb.from('profiles').select('*').order('created_at',{ascending:false}),
  sb.from('operators').select('*').order('created_at',{ascending:false}),
  sb.from('transactions').select('*').order('created_at',{ascending:false}),
  sb.from('demo_tourists').select('*').order('created_at',{ascending:true}),
  sb.from('locations').select('*').order('name',{ascending:true})]);
 const errs=[pr,op,tx].filter(r=>r.error).map(r=>r.error.message);
 allProfiles=pr.data||[];allTourists=allProfiles.filter(p=>p.role==='tourist');
 allOperators=op.data||[];allLocations=lc.data||[];visibleOperatorCategories=uniqueCategories(allOperators.map(o=>o.category));allTx=tx.data||[];demoTourists=dm.data||[];migrationReady=!dm.error;
 fillSelect('fOrigin',allTourists.map(t=>t.origin),'Tutte le provenienze');
 fillSelect('ofCategory',uniqueCategories(allOperators.map(o=>o.category)),'Categorie: tutte');
 fillSelect('ofComune',allOperators.map(o=>o.comune),'Comuni: tutti');
 fillSelect('locfComune',allLocations.map(l=>l.comune),'Comuni: tutti');fillSelect('locfProvincia',allLocations.map(l=>l.provincia),'Province: tutte');fillSelect('locfTipologia',uniqueCategories(allLocations.map(l=>l.tipologia)),'Tipologie: tutte');
 $('lfTourist').innerHTML='<option value="">Turista: tutti</option>'+allTourists.map(t=>`<option value="${t.id}">${esc(t.full_name||t.email)}</option>`).join('');
 $('lfOperator').innerHTML='<option value="">Operatore: tutti</option>'+allOperators.map(o=>`<option value="${o.id}">${esc(o.business_name)}</option>`).join('');
 if(!$('newOperatorForm').innerHTML)clearNewOperatorForm(false);else refreshCategorySelects();
 if(!$('newLocationForm').innerHTML)clearNewLocationForm(false);else refreshLocationTypeSelects();
 $('locationsMsg').textContent=lc.error?'Gestione località non ancora attiva su Supabase: eseguire supabase-migration-localita.sql.':'Località censite:';
 renderKpis();renderTourists();renderAdminOperators();renderAdminLocations();renderLedger();renderCompensations();await loadRules();
 if(errs.length)$('adminAlert').textContent='Errore caricamento dati: '+errs.join(' · ');
}

loadVisibleOperatorCategories();
sb.auth.getSession().then(async({data})=>{if(isRecovery){showReset();return} if(data.session){try{me=data.session.user;profile=await ensureProfile(me);await load()}catch(e){msg(e.message)}}else if(['#admin','#operatore','#turista'].includes(location.hash))history.replaceState(null,'',location.pathname)}).catch(e=>msg(e.message));
if((cfg.supabaseAnonKey||cfg.anonKey||'').includes('INSERIRE'))msg('Configurazione incompleta: inserire chiave pubblica anon Supabase in config.js');
