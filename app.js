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
let door='login',registrationRole=null,smartOtpCode='',smartMobileVerified=false; // Hash legacy #admin/#operatore/#turista: solo indizio, decide il ruolo dopo login.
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
function clearRegistrationForm(strict=false){smartOtpCode='';smartMobileVerified=false;if($('otpProcedure'))$('otpProcedure').hidden=true;if($('otpSuccess'))$('otpSuccess').hidden=true;if($('otpActions'))$('otpActions').hidden=false;document.querySelectorAll('#auth input,#auth textarea').forEach(el=>{if(el.type==='checkbox'||el.type==='radio')el.checked=false;else el.value=''});document.querySelectorAll('#auth select').forEach(el=>{el.selectedIndex=0});if($('cashback'))$('cashback').value=strict?'':'10';if($('deposit'))$('deposit').value=strict?'':'0';document.querySelectorAll('.new-category-box').forEach(el=>el.hidden=true);['msg','gpsMsg','paymentMsg','category-newMsg'].forEach(id=>{if($(id))$(id).textContent=''})}
function showRegistration(role,preserve=false){if(!preserve)clearRegistrationForm();loadVisibleOperatorCategories();$('landing').hidden=true;$('paymentProcedure').hidden=true;$('otpProcedure').hidden=true;$('registrationConfirmation').hidden=true;$('auth').hidden=false;registrationRole=role;$('regFields').hidden=false;$('opFields').hidden=role!=='operator';$('originWrap').hidden=role==='operator';$('smartReferentWrap').hidden=role!=='operator';$('funnelConsentWrap').hidden=role!=='operator';$('smartOperatorNote').hidden=role!=='operator';$('marketingWrap').hidden=role==='operator';$('fullNameLabel').textContent=role==='operator'?'Insegna attività *':'Nome e cognome *';$('phoneLabel').textContent=role==='operator'?'Cellulare *':'Telefono';$('consentLabel').textContent=role==='operator'?'Accetto privacy e condizioni registrazione smart *':'Accetto privacy e regolamento *';$('registerBtn').hidden=false;$('backLogin').hidden=false;$('loginBtn').hidden=true;$('regLinks').hidden=true;$('registerBtn').textContent=role==='operator'?'Registrati e verifica cellulare':'Completa registrazione';$('authTitle').textContent=role==='operator'?'Registrazione smart Operatore':'Registrazione Turista';$('authIntro').textContent=role==='operator'?'Pochi dati obbligatori: crei ID e password, verifichi il cellulare e accedi a un’utenza In corso di attivazione.':'Crea account Turista: wallet e QR attivi subito.';document.body.className=role;$('door').textContent='Registrazione '+(role==='operator'?'Operatore':'Turista');history.replaceState(null,'',location.pathname+(role==='operator'?'#registrazione-operatore':'#registrazione-turista'))}
function showLogin(){$('landing').hidden=true;$('paymentProcedure').hidden=true;$('otpProcedure').hidden=true;$('registrationConfirmation').hidden=true;$('auth').hidden=false;registrationRole=null;$('regFields').hidden=true;$('registerBtn').hidden=true;$('backLogin').hidden=true;$('loginBtn').hidden=false;$('regLinks').hidden=false;$('authTitle').textContent='Accesso BelìceCoin';$('authIntro').textContent='Pagina di login unica: dopo email e password il sistema riconosce Admin, Operatore o Turista.';door='login';paintDoor();history.replaceState(null,'',location.pathname)}
$('regTourist').onclick=()=>showRegistration('tourist');$('regOperator').onclick=()=>showRegistration('operator');$('backLogin').onclick=showLogin;['ctaLogin','ctaLogin2'].forEach(id=>$(id).onclick=showLogin);['ctaRegTourist','ctaRegTourist2'].forEach(id=>$(id).onclick=()=>showRegistration('tourist'));['ctaRegOperator','ctaRegOperator2'].forEach(id=>$(id).onclick=()=>showRegistration('operator'));
if(location.hash==='#registrazione-turista')showRegistration('tourist');else if(location.hash==='#registrazione-operatore')showRegistration('operator');
function qr(){return 'BC-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase().match(/.{4}/g).join('-')}
let lastOperatorId='';
async function ensureOperatorRecord(user){
 const own=await sb.from('operators').select('*').eq('owner_id',user.id).order('created_at',{ascending:false}).limit(1);
 if(own.data&&own.data.length){lastOperatorId=own.data[0].id;return own.data[0]}
 const payload={owner_id:user.id,business_name:$('fullName').value.trim(),category:readCategory('category'),comune:$('comune').value,address:'',lat:null,lng:null,vat_number:'',contact_name:$('smartReferent').value.trim(),email:user.email,phone:$('phone').value.trim(),cashback_pct:Math.max(5,+$('cashback').value),model:'consuntivo',deposit_eur:0,notes:'',status:'pending'};
 let o=await sb.from('operators').insert(payload).select('*').single();
 if(o.error&&/column|schema cache/i.test(o.error.message)){delete payload.contact_name;delete payload.email;delete payload.phone;delete payload.notes;o=await sb.from('operators').insert(payload).select('*').single()}
 if(o.error)throw o.error;
 lastOperatorId=o.data.id;
 const initial=defaultFunnelState(o.data);initial.mobile_verified=smartMobileVerified;initial.mobile_verified_at=smartMobileVerified?new Date().toISOString():null;initial.funnel_consent=$('funnelConsent').checked;initial.smart={insegna:payload.business_name,categoria:payload.category,comune:payload.comune,referente:payload.contact_name,email:user.email,cellulare:payload.phone,cashback_pct:payload.cashback_pct,registered_at:new Date().toISOString()};
 await saveFunnel(o.data,initial,{status:'pending'});return o.data}
async function ensureProfile(user){
 let {data}=await sb.from('profiles').select('*').eq('id',user.id).single();
 if(!data){const p={id:user.id,email:user.email,full_name:(registrationRole==='operator'?$('smartReferent').value:$('fullName').value)||user.email,phone:$('phone').value,origin:$('origin').value,role:registrationRole==='operator'?'operator':'tourist',qr_code:qr(),marketing_consent:registrationRole==='operator'?$('funnelConsent').checked:$('marketing').checked};
  const r=await sb.from('profiles').insert(p).select().single(); if(r.error)throw r.error; data=r.data;
  if(registrationRole==='operator'){const payload={owner_id:user.id,business_name:$('fullName').value.trim(),category:readCategory('category'),comune:$('comune').value,address:'',lat:null,lng:null,vat_number:'',contact_name:$('smartReferent').value.trim(),email:user.email,phone:$('phone').value.trim(),cashback_pct:Math.max(5,+$('cashback').value),model:'consuntivo',deposit_eur:0,notes:'',status:'pending'};let o=await sb.from('operators').insert(payload).select('*').single();if(o.error&&/column|schema cache/i.test(o.error.message)){delete payload.contact_name;delete payload.email;delete payload.phone;delete payload.notes;o=await sb.from('operators').insert(payload).select('*').single()} if(o.error)throw o.error;const initial=defaultFunnelState(o.data);initial.mobile_verified=smartMobileVerified;initial.mobile_verified_at=smartMobileVerified?new Date().toISOString():null;initial.funnel_consent=$('funnelConsent').checked;initial.smart={insegna:payload.business_name,categoria:payload.category,comune:payload.comune,referente:payload.contact_name,email:user.email,cellulare:payload.phone,cashback_pct:payload.cashback_pct,registered_at:new Date().toISOString()};await saveFunnel(o.data,initial,{status:'pending'});lastOperatorId=o.data.id;}}
 if(data&&registrationRole==='operator')await ensureOperatorRecord(user);
 return data}
function validateRegistration(){if(registrationRole==='operator'){const e=BeliceCoinTappa1.validateSmart({insegna:$('fullName').value,categoria:readCategory('category'),comune:$('comune').value,referente:$('smartReferent').value,email:$('email').value,password:$('password').value,cellulare:$('phone').value,cashback:$('cashback').value,privacy:$('consent').checked});if(e)return msg(e),false;return true}if(!$('email').value.trim())return msg('Inserisci email *'),false;if($('password').value.length<6)return msg('Password obbligatoria: almeno 6 caratteri'),false;if(!$('consent').checked)return msg('Accetta privacy e regolamento *'),false;return true}
async function completeRegistration(){const email=$('email').value.trim(),password=$('password').value;const {data,error}=await sb.auth.signUp({email,password});if(error){if(/already registered|already exists|user already/i.test(error.message)){const login=await sb.auth.signInWithPassword({email,password});if(login.error)throw new Error('Email già registrata: usa la password esistente oppure accedi dal login.');me=login.data.user;profile=await ensureProfile(me);return 'ready'}throw error}if(!data.session)return 'email-confirmation';me=data.user;profile=await ensureProfile(me);return 'ready'}
function showPaymentProcedure(){$('landing').hidden=true;$('auth').hidden=true;$('registrationConfirmation').hidden=true;$('paymentProcedure').hidden=false;document.body.className='operator';$('door').textContent='Procedura di pagamento canone';history.replaceState(null,'',location.pathname+'#procedura-pagamento-canone');window.scrollTo({top:0,behavior:'smooth'})}
function showRegistrationConfirmation(result){$('paymentProcedure').hidden=true;$('auth').hidden=true;$('landing').hidden=true;$('registrationConfirmation').hidden=false;$('confirmationText').textContent=result==='email-confirmation'?'Registrazione smart ricevuta. Conferma la tua email, poi accedi: la tua utenza sarà In corso di attivazione e potrai completare il funnel.':'Registrazione smart ricevuta: la tua utenza è In corso di attivazione. Entra e completa verifica email, visura, anagrafiche, contratto e mandato.';$('door').textContent='Iscrizione confermata';history.replaceState(null,'',location.pathname+'#iscrizione-confermata');window.scrollTo({top:0,behavior:'smooth'})}
$('registerBtn').onclick=async()=>{try{if(!validateRegistration())return;if(registrationRole==='operator'){smartOtpCode=String(Math.floor(100000+Math.random()*900000));smartMobileVerified=false;$('auth').hidden=true;$('otpProcedure').hidden=false;$('otpDemoCode').textContent=smartOtpCode;$('otpCode').value='';$('otpCode').disabled=false;$('otpMsg').textContent='';$('otpSuccess').hidden=true;$('otpActions').hidden=false;$('otpIntro').textContent='Codice simulato per '+$('phone').value.trim()+'. Nessun SMS reale, nessun costo.';$('door').textContent='Verifica cellulare simulata';history.replaceState(null,'',location.pathname+'#verifica-cellulare');window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>$('otpCode').focus(),150);return}const result=await completeRegistration();if(result==='email-confirmation')return msg('Registrazione ricevuta: conferma la tua email, poi accedi.');await load()}catch(e){msg(e.message)}};
let otpRegistrationResult='';$('otpConfirmBtn').onclick=async()=>{const btn=$('otpConfirmBtn');try{if($('otpCode').value.trim()!==smartOtpCode)throw new Error('Codice non corretto: usa il codice dimostrativo mostrato in questa pagina di collaudo.');smartMobileVerified=true;btn.disabled=true;$('otpMsg').textContent='Cellulare verificato in simulazione. Creazione utenza In corso di attivazione…';otpRegistrationResult=await completeRegistration();$('otpMsg').textContent='';$('otpCode').disabled=true;$('otpActions').hidden=true;$('otpSuccessText').textContent=otpRegistrationResult==='email-confirmation'?'Registrazione ricevuta. Conferma la tua email, poi accedi alla tua utenza In corso di attivazione.':'La tua utenza è stata creata ed è In corso di attivazione.';$('otpSuccess').hidden=false;$('door').textContent='Cellulare verificato';history.replaceState(null,'',location.pathname+'#cellulare-verificato');window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>$('otpGoAccountBtn').focus(),150)}catch(e){$('otpMsg').textContent=e.message}finally{btn.disabled=false}};
$('otpGoAccountBtn').onclick=async()=>{const ready=otpRegistrationResult==='ready'&&me&&profile;clearRegistrationForm(true);$('otpProcedure').hidden=true;registrationRole=null;if(ready&&profile.role==='admin'&&lastOperatorId){location.href=location.pathname+'?v=20270102-funnel7&preview=operatore&id='+encodeURIComponent(lastOperatorId)}else if(ready){await load()}else{showLogin()}};
$('otpBackBtn').onclick=()=>{$('otpProcedure').hidden=true;showRegistration('operator',true);window.scrollTo({top:0,behavior:'smooth'})};
$('otpCancelBtn').onclick=()=>{clearRegistrationForm();$('otpProcedure').hidden=true;$('auth').hidden=true;$('landing').hidden=false;registrationRole=null;document.body.className='login';door='login';paintDoor();history.replaceState(null,'',location.pathname);window.scrollTo({top:0,behavior:'smooth'})};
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
   box.innerHTML=`<p>Scheda Operatore:</p><h2>${esc(o.business_name)}</h2>${opDetails(o,owner)}${funnelPanel(o,getFunnelState(o))}${['attivo','attivo_promo','sospeso_emissione'].includes(BeliceCoinTappa1.onboardingOf(o,getFunnelState(o)))?operatorReport(o,rows):'<p class="note">Resoconto e cassa saranno disponibili dopo attivazione. Ora completa il funnel qui sopra, partendo da “Simula verifica email”.</p>'}<h3>Posizione Network</h3><p>Movimenti ${rows.length} · volume ${eur(rows.reduce((a,x)=>a+(+x.amount_eur||0),0))} · emessi ${bc(em)} · riscattati ${bc(red)} · <strong>posizione netta ${bc(red-em)}</strong></p><h3>Movimenti</h3>${rows.map(x=>`<div class="row">${dstr(x.created_at)} — ${eur(x.amount_eur)}, pagati ${bc(x.bc_paid)}, cashback ${bc(x.cashback_bc)}${x.reversed_at?' · STORNATO':''}${x.note?`<br>${esc(x.note)}`:''}</div>`).join('')||'Nessun movimento'}`;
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
 const ops=await sb.from('operators').select('*').order('cashback_pct',{ascending:false}); myOps=(ops.data||[]).filter(o=>o.owner_id===me.id&&BeliceCoinTappa1.canCashier(o,getFunnelState(o)));
 touristOperators=ops.data||[];visibleOperatorCategories=uniqueCategories((ops.data||[]).filter(o=>profile.role==='admin'||o.status==='active'||o.owner_id===me.id).map(o=>o.category));refreshCategorySelects();renderTouristOperators();renderMyOperator(ops.data||[]); const cashOps=profile.role==='admin'?(ops.data||[]).filter(o=>BeliceCoinTappa1.canCashier(o,getFunnelState(o))):myOps; $('cashierOperator').innerHTML=cashOps.map(o=>`<option value="${o.id}">${esc(o.business_name)} — ${esc(o.comune||'')} (${o.cashback_pct}%)</option>`).join('');
 $('cashier').hidden=!(profile.role==='admin'||(door==='operator'&&myOps.length));if(door==='operator'&&!myOps.length)$('myOperator').insertAdjacentHTML('beforeend','<p class="alert">Cassa non attiva finché lo stato non è Attivo promo o Attivo. Se sei Sospeso emissione, l’accettazione resta concettualmente attiva ma l’emissione è bloccata.</p>');
 const tx=await sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(50);
 $('txs').innerHTML=(tx.data||[]).map(t=>`<div class="row">${new Date(t.created_at).toLocaleString('it-IT')} — €${t.amount_eur}, pagati ${t.bc_paid} BC, cashback ${t.cashback_bc} BC</div>`).join('')||'Nessun movimento';
 if(door==='admin'){await loadAdmin()}}
let opMapObj=null;
function normalizeSearch(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()}
function renderTouristOperators(){const q=normalizeSearch($('opSearch').value),comune=normalizeSearch($('opComune').value);const filtered=q?touristOperators.filter(o=>normalizeSearch(o.business_name).includes(q)):comune?touristOperators.filter(o=>normalizeSearch(o.comune)===comune):touristOperators;renderOps(filtered,q||comune?'Nessun operatore trovato':'Nessun operatore attivo')}
$('opSearch').addEventListener('input',renderTouristOperators);$('opComune').addEventListener('change',renderTouristOperators);
function renderOps(list,emptyText='Nessun operatore attivo'){const act=list.filter(o=>o.status==='active');$('operators').innerHTML=act.map(o=>`<div class="row"><strong>${esc(o.business_name)}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')}<br>${esc(o.address||'')}<br>Cashback ${o.cashback_pct}% ${gpsBadge(o)}${mapLink(o)}</div>`).join('')||emptyText;
 const pins=act.filter(hasGps);const mapEl=$('opMap');if(mapEl&&window.L){if(opMapObj){opMapObj.remove();opMapObj=null}if(pins.length){opMapObj=L.map('opMap');L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(opMapObj);const bounds=[];pins.forEach(o=>{L.marker([+o.lat,+o.lng]).addTo(opMapObj).bindPopup(`<strong>${esc(o.business_name)}</strong><br>${esc(o.category||'')} · ${esc(o.comune||'')}<br>${esc(o.address||'')}<br>Cashback ${o.cashback_pct}%`);bounds.push([+o.lat,+o.lng])});opMapObj.fitBounds(bounds,{padding:[30,30]});setTimeout(()=>opMapObj&&opMapObj.invalidateSize(),200)}else mapEl.innerHTML='<p class="note">Mappa operatori: nessun operatore attivo con coordinate GPS.</p>'}}
async function renderMyOperator(ops){const mine=(ops||[]).filter(o=>o.owner_id===me.id);const card=$('myOperatorCard');if(!card)return;card.hidden=!(door==='operator'&&mine.length);if(card.hidden)return;$('myOperator').innerHTML=mine.map(o=>{const st=getFunnelState(o),onb=BeliceCoinTappa1.onboardingOf(o,st),active=['attivo','attivo_promo','sospeso_emissione'].includes(onb);return `<div class="row">${opDetails(o,profile)}${funnelPanel(o,st)}<div id="operatorReport-${o.id}">${active?'<p class="note">Caricamento resoconto garanzia…</p>':'<p class="note">Resoconto e cassa saranno disponibili dopo attivazione.</p>'}</div>${active?`<h3>Profilo attività e coordinate GPS</h3>${opForm(o,'myOp-'+o.id,false)}<button onclick="saveMyOperator('${o.id}')">Salva attività</button>`:''}</div>`}).join('');for(const o of mine){const st=getFunnelState(o),onb=BeliceCoinTappa1.onboardingOf(o,st);if(!['attivo','attivo_promo','sospeso_emissione'].includes(onb))continue;const tx=await sb.from('transactions').select('*').eq('operator_id',o.id).order('created_at',{ascending:false});const el=$('operatorReport-'+o.id);if(el)el.innerHTML=tx.error?'<p class="alert">Resoconto non disponibile: '+esc(tx.error.message)+'</p>':operatorReport(o,tx.data||[])}}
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
 $('adminOperators').innerHTML=f.map(o=>{const owner=allProfiles.find(x=>x.id===o.owner_id);return `<div class="row">${opDetails(o,owner)}${adminFunnelSummary(o)}<br><button onclick="viewOperator('${o.id}')">Vedi scheda</button> <button type="button" onclick="toggleOperatorEdit('${o.id}')">Modifica operatore</button><div id="opEdit-${o.id}" hidden><h3>Modifica operatore</h3>${opForm(o,'op-'+o.id,true)}<button id="op-${o.id}-saveBtn" onclick="saveOperator('${o.id}')">${o.status==='pending'?'Valida':'Salva'}</button> <button type="button" class="secondary" onclick="toggleOperatorEdit('${o.id}',false)">Annulla</button></div></div>`}).join('')||'Nessun operatore con questi filtri'}
window.toggleOperatorEdit=(id,force)=>{const panel=$('opEdit-'+id);if(!panel)return;panel.hidden=typeof force==='boolean'?!force:!panel.hidden;if(!panel.hidden){panel.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('op-'+id+'-business_name')?.focus(),150)}};
['ofSearch','ofStatus','ofCategory','ofComune','ofModel','ofCashMin','ofSort'].forEach(id=>$(id).addEventListener('input',renderAdminOperators));
function clearNewOperatorForm(focus=true){const box=$('newOperatorForm');if(!box)return;box.innerHTML=opForm({business_name:'',category:'',comune:'',address:'',lat:null,lng:null,vat_number:'',contact_name:'',email:'',phone:'',cashback_pct:10,model:'consuntivo',deposit_eur:0,status:'pending',notes:''},'newOp',true);const msg=$('newOperatorMsg');if(msg)msg.textContent='Quadro pulito: inserire i dati del nuovo operatore.';if(focus){$('newOperatorBox')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('newOp-business_name')?.focus(),150)}}
$('newOperatorBtn').onclick=()=>clearNewOperatorForm(true);
$('createOperatorBtn').onclick=async()=>{const btn=$('createOperatorBtn'),msg=$('newOperatorMsg');try{const payload={owner_id:null,...readOpForm('newOp',true)};if(!payload.business_name)throw new Error('Inserire la ragione sociale');if(!payload.category)throw new Error('Inserire la categoria');if(!payload.comune)throw new Error('Inserire il Comune');if(payload.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email))throw new Error('Email attività non valida');btn.disabled=true;msg.textContent='Creazione operatore in corso…';let r=await sb.from('operators').insert(payload).select('id,business_name,status').single();if(r.error&&/column|schema cache/i.test(r.error.message)){['contact_name','email','phone','notes'].forEach(k=>delete payload[k]);r=await sb.from('operators').insert(payload).select('id,business_name,status').single()}if(r.error){if(/row-level security|policy/i.test(r.error.message))throw new Error('Salvataggio bloccato da RLS Supabase: eseguire supabase-migration-admin-operatori.sql, poi riprovare. Nessun operatore creato.');throw r.error}msg.textContent=`Operatore creato: ${r.data.business_name} (${r.data.status}). Quadro pronto per un nuovo inserimento.`;clearNewOperatorForm(false);msg.textContent=`Operatore creato: ${r.data.business_name} (${r.data.status}). Quadro pulito e pronto per un nuovo inserimento.`;await loadAdmin()}catch(e){msg.textContent=e.message;alert(e.message)}finally{btn.disabled=false}};
window.syncOperatorSaveButton=p=>{const s=$(p+'-status'),b=$(p+'-saveBtn');if(s&&b)b.textContent=s.value==='pending'?'Valida':'Salva'};
window.saveOperator=async id=>{try{const upd=readOpForm('op-'+id,true);const existing=allOperators.find(o=>o.id===id),fst=existing?getFunnelState(existing):null;if(upd.status==='pending'&&!(existing?.owner_id&&fst?.onboarding_status==='in_verifica_admin'))upd.status='active';else if(upd.status==='pending')alert('Operatore in verifica Tappa 1: usa “Verifica ADMIN / positiva”, non validazione generica.');let r=await sb.from('operators').update(upd).eq('id',id);if(r.error&&/column|schema cache/i.test(r.error.message)){['contact_name','email','phone','notes'].forEach(k=>delete upd[k]);r=await sb.from('operators').update(upd).eq('id',id);if(!r.error)alert('Salvato. Alcuni campi richiedono migrazione SQL operatori.')}if(r.error)throw r.error;toggleOperatorEdit(id,false);load()}catch(e){alert(e.message)}};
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
function opDetails(o,owner){return `<strong>${esc(o.business_name||'')}</strong> — ${esc(o.category||'')}, ${esc(o.comune||'')}<br>${esc(o.address||'Indirizzo da completare')}<br>Coordinate GPS: ${hasGps(o)?esc(o.lat)+', '+esc(o.lng):'da completare'} ${gpsBadge(o)}${mapLink(o)}<br>Partita IVA: ${esc(o.vat_number||'—')} · Referente: ${esc(o.contact_name||owner?.full_name||'—')}<br>Email: ${esc(o.email||owner?.email||'—')} · Telefono: ${esc(o.phone||owner?.phone||'—')}<br>Cashback ${esc(o.cashback_pct)}% · Modello ${esc(o.model||'consuntivo')} · Deposito ${eur(o.deposit_eur||0)} · Stato ${esc(o.status||'pending')} · Tappa 1: <strong>${esc(BeliceCoinTappa1.LABELS[BeliceCoinTappa1.onboardingOf(o,getFunnelState(o))]||BeliceCoinTappa1.onboardingOf(o,getFunnelState(o)))}</strong>${o.notes?`<br>Note: ${esc(o.notes)}`:''}`}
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

// ===== Tappa 1 operatori: funnel collaudo sicuro =====
// Simulazioni dichiarate: SMS, email, estrazione visura e Stripe non sono reali.
// Nel funnel_state/localStorage salviamo solo metadati e riferimenti mascherati:
// mai password, IBAN completi, numeri carta completi o contenuto documenti.
const FUNNEL_DOC_VERSIONS={contratto:'contratto-v2027-01-02-demo',regolamento:'regolamento-v2027-01-02-demo',condizioni:'condizioni-economiche-v2027-01-02-demo',privacy:'privacy-v2027-01-02-demo'};
function funnelKey(id){return 'belicecoin-tappa1-funnel-'+id}
function defaultFunnelState(o){
 const mode=BeliceCoinTappa1.modeForDate(o?.created_at||new Date());
 return {version:1,mode,onboarding_status:o?.status==='active'?'attivo':o?.status==='rejected'?'cessato':'in_corso_attivazione',
  mobile_verified:false,email_verified:false,funnel_consent:false,
  visura:{status:'not_uploaded',file_name:'',file_size:0,extraction:'simulata_non_avviata'},
  anagrafiche:{ragione_sociale:'',piva_cf:'',sede_legale:'',sede_operativa:'',legale_rappresentante:'',referente:o?.contact_name||'',email_amministrativa:o?.email||'',cellulare_referente:o?.phone||'',sdi_pec:'',iban_accrediti_masked:'',intestatario_accrediti:'',orari:'',gps:'',sito_social:'',descrizione:'',poteri_firma:false,source:'da_compilare'},
  contract:{accepted:{},signed_at:null,versions:FUNNEL_DOC_VERSIONS},
  payment:{method:'sepa',mandate_status:'not_started',mandate_holder:'',iban_masked:'',card_reserve:false,card_last4:'',payment_status:mode==='promo'?'da_convalidare_entro_2027-07-15':'da_convalidare_entro_15_giorni',due_at:null,validated_at:null,simulation:true},
  admin:{review_due_business_days:5,note:'',reviewed_at:null},history:[],updated_at:new Date().toISOString()};
}
function getFunnelState(o){
 let local=null;try{local=JSON.parse(localStorage.getItem(funnelKey(o.id))||'null')}catch(e){}
 const db=o&&o.funnel_state&&typeof o.funnel_state==='object'&&Object.keys(o.funnel_state).length?o.funnel_state:null;
 const base=defaultFunnelState(o);
 const chosen=local&&db?(new Date(local.updated_at||0)>new Date(db.updated_at||0)?local:db):(local||db||base);
 const st={...base,...chosen,visura:{...base.visura,...(chosen.visura||{})},anagrafiche:{...base.anagrafiche,...(chosen.anagrafiche||{})},contract:{...base.contract,...(chosen.contract||{}),accepted:{...(chosen.contract?.accepted||{})}},payment:{...base.payment,...(chosen.payment||{})},admin:{...base.admin,...(chosen.admin||{})}};
 if(o.onboarding_status)st.onboarding_status=o.onboarding_status;
 return st;
}
function funnelHistory(st,event){st.history=[...(st.history||[]),{event,at:new Date().toISOString()}].slice(-50);st.updated_at=new Date().toISOString()}
async function saveFunnel(o,st,core={}){
 funnelHistory(st,core._event||'salvataggio_funnel');delete core._event;
 try{localStorage.setItem(funnelKey(o.id),JSON.stringify(st))}catch(e){}
 const payload={...core,onboarding_status:st.onboarding_status,funnel_state:st,funnel_updated_at:st.updated_at,
  contract_signed_at:st.contract?.signed_at||null,payment_due_at:st.payment?.due_at||null,
  payment_validated_at:st.payment?.validated_at||null,emission_suspended:st.onboarding_status==='sospeso_emissione'};
 let r=await sb.from('operators').update(payload).eq('id',o.id).select('*').single();
 if(r.error&&/column|schema cache/i.test(r.error.message)){
  st.db_fallback='Migrazione Tappa 1 non ancora applicata: funnel salvato in questo browser; account/operatore restano su Supabase.';
  try{localStorage.setItem(funnelKey(o.id),JSON.stringify(st))}catch(e){}
  const coreOnly={...core};delete coreOnly.onboarding_status;
  if(Object.keys(coreOnly).length){r=await sb.from('operators').update(coreOnly).eq('id',o.id).select('*').single();if(r.error)throw r.error;return {...r.data,funnel_state:st,onboarding_status:st.onboarding_status}}
  return {...o,funnel_state:st,onboarding_status:st.onboarding_status};
 }
 if(r.error)throw r.error;
 return r.data;
}
function funnelProgress(st){
 const checks=[st.mobile_verified,st.email_verified,['uploaded','manual'].includes(st.visura.status),!!st.anagrafiche.ragione_sociale&&!!st.anagrafiche.piva_cf,!!st.contract.signed_at,st.payment.mandate_status==='valid_simulated'];
 return Math.round(checks.filter(Boolean).length/checks.length*100);
}
function funnelStep(label,done,detail){return `<div class="funnel-step ${done?'done':''}"><strong>${done?'✓':'○'} ${esc(label)}</strong><span>${esc(detail||'')}</span></div>`}
function missingFunnelAnagrafiche(a){
 const req=[['ragione_sociale','Ragione sociale'],['piva_cf','P.IVA / CF'],['sede_legale','Sede legale'],['sede_operativa','Sede operativa'],['legale_rappresentante','Legale rappresentante'],['referente','Referente operativo'],['email_amministrativa','Email amministrativa'],['cellulare_referente','Cellulare referente'],['sdi_pec','Codice SDI oppure PEC'],['orari','Orari apertura'],['gps','GPS attività']];
 const missing=req.filter(([k])=>!String(a[k]||'').trim()).map(([,label])=>label);
 if(!a.poteri_firma)missing.push('Conferma dati, sede operativa e poteri di firma');
 return missing;
}
function funnelPhase(operatorId,number,title,status,done,open,content){
 return `<section class="funnel-phase ${done?'done':''} ${open?'open':''}" data-funnel-operator="${operatorId}" data-funnel-phase="${number}">
 <button type="button" class="funnel-phase-head" aria-expanded="${open?'true':'false'}" onclick="toggleFunnelPhase('${operatorId}',${number})">
 <span>${done?'✓':'○'} ${number}. ${esc(title)}</span><strong>${esc(status)}</strong>
 </button>
 <div class="funnel-phase-body" ${open?'':'hidden'}>${content}</div>
 </section>`;
}
window.toggleFunnelPhase=(operatorId,number)=>{
 document.querySelectorAll(`[data-funnel-operator="${operatorId}"]`).forEach(section=>{
  const isTarget=+section.dataset.funnelPhase===number;
  const body=section.querySelector('.funnel-phase-body');
  const head=section.querySelector('.funnel-phase-head');
  const willOpen=isTarget&&body.hidden;
  body.hidden=!willOpen;
  section.classList.toggle('open',willOpen);
  head.setAttribute('aria-expanded',willOpen?'true':'false');
 });
};
const FUNNEL_SECTIONS={1:'Verifica email',2:'Visura camerale',3:'Anagrafiche',4:'Contratto',5:'Dati finanziari sicuri',6:'Riepilogo e invio Admin'};
function integrationsOf(st){return Array.isArray(st.integrations)?st.integrations:[]}
function openIntegrations(st,section=null){return integrationsOf(st).filter(x=>['richiesta','risposta_da_verificare','respinta'].includes(x.status)&&(!section||+x.section===+section))}
function integrationStatusLabel(status){return {richiesta:'Integrazione richiesta',risposta_da_verificare:'Risposta da verificare Admin',approvata:'Integrazione approvata',respinta:'Risposta respinta — nuova integrazione richiesta'}[status]||status}
function integrationBox(o,st,section){
 const items=integrationsOf(st).filter(x=>+x.section===+section);
 if(!items.length)return '';
 return `<div class="integration-box"><h4>Integrazioni Admin — sezione ${section}</h4>${items.map(x=>`<div class="integration-item ${esc(x.status)}">
 <p><strong>${esc(x.title)}</strong><br>Stato: <strong>${esc(integrationStatusLabel(x.status))}</strong> · richiesta ${esc(dstr(x.requested_at))}${x.admin_note?`<br>Nota Admin: ${esc(x.admin_note)}`:''}</p>
 ${x.response_text?`<p><strong>Risposta operatore:</strong> ${esc(x.response_text)}</p>`:''}
 ${x.file_name?`<p><strong>Documento caricato in collaudo:</strong> ${esc(x.file_name)} (${Math.ceil((x.file_size||0)/1024)} KB) — solo metadati, file non caricato su server.</p>`:''}
 ${['richiesta','respinta'].includes(x.status)?`<label>Risposta operatore<textarea id="integration-response-${x.id}" rows="3" placeholder="Scrivi risposta o descrivi documento allegato"></textarea></label>
 <label>Documento integrazione (PDF/immagine, solo metadati in collaudo)<input id="integration-file-${x.id}" type="file" accept="application/pdf,image/*,.pdf,.jpg,.jpeg,.png"></label>
 <div class="funnel-actions"><button type="button" onclick="respondIntegration('${o.id}','${x.id}')">Invia risposta/documento ad Admin</button></div>`:''}
 </div>`).join('')}</div>`;
}
window.respondIntegration=async(operatorId,integrationId)=>{try{const o=await funnelOperator(operatorId),st=getFunnelState(o);st.integrations=integrationsOf(st);const item=st.integrations.find(x=>x.id===integrationId);if(!item)throw new Error('Richiesta integrazione non trovata.');const response=$('integration-response-'+integrationId)?.value.trim()||'',file=$('integration-file-'+integrationId)?.files?.[0];if(!response&&!file)throw new Error('Scrivi una risposta oppure seleziona un documento.');item.response_text=response;item.file_name=file?file.name:'';item.file_size=file?file.size:0;item.responded_at=new Date().toISOString();item.status='risposta_da_verificare';st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'integrazione_risposta_operatore',status:'pending'});await load()}catch(e){funnelMsg(operatorId,e.message);alert(e.message)}};
function funnelPanel(o,st){
 if(o.status==='active'&&!st.smart&&!st.contract?.signed_at&&BeliceCoinTappa1.onboardingOf(o,st)==='attivo')return `<section class="funnel-panel"><span class="badge">Attivo</span><h3>Operatore attivo (scheda esistente)</h3><p>Questa attività era già attiva prima della Tappa 1: funnel non richiesto retroattivamente in collaudo.</p></section>`;
 const onb=BeliceCoinTappa1.onboardingOf(o,st),a=st.anagrafiche,p=st.payment,c=st.contract;
 const modeLabel=st.mode==='promo'?'Prima applicazione / promozione':'Regime dal 01/07/2027';
 const rule=st.mode==='promo'
  ?'NON ATTIVO finché contratto e mandato Stripe validi non sono completati e verificati. Poi Attivo promo fino alla convalida del canone II semestre e comunque non oltre il 15/07/2027.'
  :'NON ATTIVO in attesa convalida pagamento. Attivo solo dopo canone convalidato entro 15 giorni dalla sottoscrizione del contratto.';
 const fid='f-'+o.id;
 return `<section class="funnel-panel" aria-label="Funnel attivazione operatore">
 <span class="badge warn">Tappa 1 collaudo — simulazioni dichiarate</span>
 <h3>${esc(BeliceCoinTappa1.LABELS[onb]||onb)}</h3>
 <p><strong>${esc(modeLabel)}.</strong> ${esc(rule)}</p>
 <div class="guarantee-progress"><span style="width:${funnelProgress(st)}%"></span></div><p>Completamento funnel: <strong>${funnelProgress(st)}%</strong>${st.db_fallback?`<br><span class="note">${esc(st.db_fallback)}</span>`:''}</p>
 <div class="funnel-steps">
 ${funnelStep('Cellulare',st.mobile_verified,st.mobile_verified?'Verificato in simulazione':'Da verificare')}
 ${funnelStep('Email',st.email_verified,st.email_verified?'Verificata in simulazione':'Primo passaggio funnel')}
 ${funnelStep('Visura',st.visura.status==='uploaded'||st.visura.status==='manual',st.visura.file_name||(st.visura.status==='manual'?'Percorso manuale':'Da caricare o manuale'))}
 ${funnelStep('Anagrafiche',!!a.ragione_sociale&&!!a.piva_cf,a.source||'Da confermare')}
 ${funnelStep('Contratto',!!c.signed_at,c.signed_at?dstr(c.signed_at):'Accettazioni separate')}
 ${funnelStep('Mandato Stripe',p.mandate_status==='valid_simulated',p.mandate_status==='valid_simulated'?'Valido in simulazione':'SEPA e/o carta riserva')}
 </div>
 <div class="simulation-note"><strong>Simulazioni collaudo:</strong> nessun SMS/email reale, nessuna estrazione OCR reale, nessun pagamento Stripe reale. La visura non viene caricata su server: registriamo solo nome/dimensione file in questo browser/Supabase se migrazione applicata.</div>
 ${(()=>{const openInt=section=>openIntegrations(st,section).length>0;const doneEmail=!!st.email_verified&&!openInt(1),doneVisura=['uploaded','manual'].includes(st.visura.status)&&!openInt(2),missingAnag=missingFunnelAnagrafiche(a),doneAnag=(!!a.saved_at||!!c.signed_at)&&!missingAnag.length&&!openInt(3),doneContract=!!c.signed_at&&!openInt(4),donePayment=p.mandate_status==='valid_simulated'&&!openInt(5),doneSubmit=['in_verifica_admin','attivo_promo','attesa_pagamento','attivo','sospeso_emissione'].includes(onb)&&!openIntegrations(st).length;const phases=[
 ['Verifica email simulata',doneEmail?'Completata':'Da completare',doneEmail,`<p>Email ID: <strong>${esc(profile?.email||o.email||'')}</strong> — ${st.email_verified?'verificata':'non ancora verificata'}.</p><div class="funnel-actions"><button type="button" onclick="funnelVerifyEmail('${o.id}')" ${st.email_verified?'disabled':''}>Simula verifica email</button></div>`],
 ['Visura camerale',doneVisura?(st.visura.status==='manual'?'Completata — percorso manuale':'Completata — visura caricata'):'Da completare',doneVisura,`<label>File visura PDF (solo metadati in collaudo) <input id="${fid}-visura" type="file" accept="application/pdf,.pdf"></label><div class="funnel-actions"><button type="button" onclick="funnelVisura('${o.id}')">Carica metadati e simula estrazione</button><button type="button" class="secondary" onclick="funnelManualVisura('${o.id}')">Non ho la visura: percorso manuale</button></div>`],
 ['Anagrafiche precompilate da confermare',doneAnag?'Completata':(missingAnag.length?'Da completare — mancano '+missingAnag.length+' dati':'Da salvare e confermare'),doneAnag,`${missingAnag.length?`<p class="alert"><strong>Per chiudere questa fase mancano:</strong> ${esc(missingAnag.join(', '))}.</p>`:'<p class="note">Dati presenti: premi “Salva anagrafiche e continua” per confermarli e chiudere la fase.</p>'}<div class="funnel-grid">
 <label>Ragione sociale *<input id="${fid}-ragione" value="${esc(a.ragione_sociale)}"></label>
 <label>P.IVA / CF *<input id="${fid}-piva" value="${esc(a.piva_cf)}"></label>
 <label>Sede legale *<input id="${fid}-sedeLegale" value="${esc(a.sede_legale)}"></label>
 <label>Sede operativa *<input id="${fid}-sedeOperativa" value="${esc(a.sede_operativa)}"></label>
 <label>Legale rappresentante *<input id="${fid}-legale" value="${esc(a.legale_rappresentante)}"></label>
 <label>Referente operativo *<input id="${fid}-referente" value="${esc(a.referente)}"></label>
 <label>Email amministrativa *<input id="${fid}-emailAmm" type="email" value="${esc(a.email_amministrativa)}"></label>
 <label>Cellulare referente *<input id="${fid}-cellulare" value="${esc(a.cellulare_referente)}"></label>
 <label>Codice SDI oppure PEC *<input id="${fid}-sdiPec" value="${esc(a.sdi_pec)}"></label>
 <p class="note funnel-wide">IBAN e carta di credito non si inseriscono in questa sezione: saranno acquisiti una sola volta, in sicurezza, nella fase 5.</p>
 <label>Orari apertura *<input id="${fid}-orari" value="${esc(a.orari)}"></label>
 <label>GPS attività (lat, lng) *<input id="${fid}-gps" value="${esc(a.gps)}" placeholder="37.678000, 12.791000"></label>
 <label>Sito / social<input id="${fid}-sito" value="${esc(a.sito_social)}"></label>
 <label class="funnel-wide">Descrizione attività<textarea id="${fid}-descrizione" rows="3">${esc(a.descrizione)}</textarea></label>
 </div>
 <label class="check"><input id="${fid}-poteri" type="checkbox" ${a.poteri_firma?'checked':''}> Confermo dati, sede operativa e poteri di firma del legale rappresentante *</label>
 <div class="funnel-actions"><button type="button" onclick="funnelSaveAnagrafiche('${o.id}')">Salva anagrafiche e continua</button></div><p id="${fid}-anagrafiche-msg" class="alert" role="status" aria-live="polite"></p>`],
 ['Contratto e accettazioni separate',doneContract?'Completata':'Da completare',doneContract,`<p>Gestore: <strong>THERREO S.r.l., Capofila A.T.S. Club di Prodotto Terre della Valle del Belìce</strong>. Canone gratuito fino 30/06/2027 in promozione; €52,50+IVA secondo semestre 2027; €105+IVA/anno dal 2028. Garanzia €52,50 secondo semestre 2027. Cashback minimo 5%, modifiche dal giorno 1 del mese successivo, accettazione fino 100%, crediti scadono dopo 12 mesi, compensazione netta estratto giorno 1/regolamento giorno 10.</p>
 ${[['contratto','Contratto di servizio e foglio anagrafiche'],['regolamento','Regolamento circuito BelìceCoin'],['condizioni','Condizioni economiche, canone e garanzia'],['privacy','Informativa privacy']].map(([k,label])=>`<label class="check"><input id="${fid}-acc-${k}" type="checkbox" ${c.accepted?.[k]?'checked':''}> Accetto: ${label} * <span class="note">(${esc(FUNNEL_DOC_VERSIONS[k])})</span></label>`).join('')}
 <div class="funnel-actions"><button type="button" onclick="funnelSignContract('${o.id}')">Sottoscrivi in collaudo</button><button type="button" class="secondary" onclick="funnelDownloadPdf('${o.id}')">Scarica PDF riepilogativo</button></div>`],
 ['Dati finanziari sicuri: IBAN, mandato SEPA e carta facoltativa',donePayment?'Completata':'Da completare',donePayment,`<p class="simulation-note"><strong>Acquisizione sicura simulata:</strong> in produzione IBAN e carta saranno raccolti una sola volta tramite campi sicuri Stripe/tokenizzazione. In questa scheda resteranno visibili solo dati parziali: intestatario, ultime 4 cifre, scadenza/circuito carta e stato verifica. Nessun numero carta completo o CVV sarà salvato da BelìceCoin.</p>
 <h4>IBAN per accrediti compensazioni</h4><div class="funnel-grid">
 <label>Intestatario IBAN accrediti *<input id="${fid}-payoutHolder" value="${esc(p.payout_holder||a.intestatario_accrediti||'')}"></label>
 <label>IBAN accrediti compensazioni *<input id="${fid}-payoutIban" value="${esc(p.payout_iban_masked||a.iban_accrediti_masked||'')}" placeholder="Campo sicuro Stripe in produzione; qui salvato solo mascherato"></label>
 </div>
 <h4>Mandato SEPA per canone</h4><div class="funnel-grid">
 <label>Intestatario conto SEPA *<input id="${fid}-sepaHolder" value="${esc(p.mandate_holder)}"></label>
 <label>IBAN mandato SEPA *<input id="${fid}-sepaIban" value="${esc(p.iban_masked)}" placeholder="Campo sicuro Stripe in produzione; qui salvato solo mascherato"></label>
 <label class="check funnel-wide"><input id="${fid}-sepaConsent" type="checkbox" ${p.mandate_status==='valid_simulated'?'checked':''}> Accetto mandato SEPA simulato e preavviso almeno 2 giorni prima *</label>
 </div>
 <h4>Carta di credito di riserva (facoltativa)</h4><div class="funnel-grid">
 <label class="check funnel-wide"><input id="${fid}-cardReserve" type="checkbox" ${p.card_reserve?'checked':''}> Voglio registrare una carta di riserva, utilizzabile solo in casi estremi dopo SEPA non perfezionato</label>
 <label>Intestatario carta (facoltativo)<input id="${fid}-cardHolder" value="${esc(p.card_holder||a.carta_intestatario||'')}"></label>
 <label>Ultime 4 cifre carta (facoltativo)<input id="${fid}-cardLast4" maxlength="4" inputmode="numeric" value="${esc(p.card_last4||a.carta_ultime4||'')}" placeholder="4242"></label>
 <label>Scadenza carta MM/AA (facoltativo)<input id="${fid}-cardExpiry" maxlength="5" inputmode="numeric" value="${esc(p.card_expiry||a.carta_scadenza||'')}" placeholder="12/28"></label>
 <label>Circuito carta (facoltativo)<input id="${fid}-cardBrand" value="${esc(p.card_brand||a.carta_circuito||'')}" placeholder="Visa, Mastercard…"></label>
 </div>
 <p class="note">Stato pagamento: ${esc(p.payment_status)}${p.due_at?' · scadenza '+esc(dstr(p.due_at)):''}. Nessun addebito reale.</p>
 <div class="funnel-actions"><button type="button" onclick="funnelSavePayment('${o.id}')">Simula acquisizione sicura e mandato valido</button></div>`],
 ['Riepilogo e invio a verifica Admin',doneSubmit?'Completata — in verifica Admin':'Da completare',doneSubmit,`<p>Controlla che tutte le fasi precedenti risultino completate, poi invia la pratica al controllo Admin entro 5 giorni lavorativi.</p><div class="funnel-actions"><button type="button" onclick="funnelSubmitAdmin('${o.id}')">Invia a verifica Admin</button><button type="button" class="secondary" onclick="funnelDownloadPdf('${o.id}')">Scarica PDF riepilogativo</button></div>`]
 ];const current=phases.findIndex(x=>!x[2]);return phases.map((ph,i)=>funnelPhase(o.id,i+1,ph[0],openIntegrations(st,i+1).length?'Integrazione richiesta':ph[1],ph[2],i===current,ph[3]+integrationBox(o,st,i+1))).join('')})()}
 <p id="${fid}-msg" role="status" aria-live="polite"></p>
 </section>`;
}
async function funnelOperator(id){
 const r=await sb.from('operators').select('*').eq('id',id).single();if(r.error)throw r.error;return r.data;
}
function funnelMsg(id,t){const el=$('f-'+id+'-msg');if(el)el.textContent=t;const phaseEl=$('f-'+id+'-anagrafiche-msg');if(phaseEl)phaseEl.textContent=t}
window.funnelVerifyEmail=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o);st.email_verified=true;st.email_verified_at=new Date().toISOString();st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'email_verificata_simulata'});await load()}catch(e){funnelMsg(id,e.message)}};
window.funnelVisura=async id=>{try{const input=$('f-'+id+'-visura'),file=input?.files?.[0];if(!file)throw new Error('Seleziona un PDF visura oppure scegli percorso manuale.');const o=await funnelOperator(id),st=getFunnelState(o);st.email_verified=true;st.visura={status:'uploaded',file_name:file.name,file_size:file.size,extraction:'simulata_demo',uploaded_at:new Date().toISOString()};const comune=o.comune||'Castelvetrano';st.anagrafiche={...st.anagrafiche,ragione_sociale:(o.business_name||'Attività')+' S.r.l. (demo)',piva_cf:'01234567890',sede_legale:'Via Esempio 1, '+comune+' (TP)',sede_operativa:'Via Esempio 1, '+comune+' (TP)',legale_rappresentante:o.contact_name||profile?.full_name||'',referente:o.contact_name||st.anagrafiche.referente,email_amministrativa:o.email||profile?.email||'',cellulare_referente:o.phone||profile?.phone||'',intestatario_accrediti:(o.business_name||'Attività')+' S.r.l. (demo)',source:'Estrazione visura SIMULATA da confermare/correggere'};st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'visura_metadati_estrazione_simulata'});await load()}catch(e){funnelMsg(id,e.message)}};
window.funnelManualVisura=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o);st.email_verified=true;st.visura={status:'manual',file_name:'',file_size:0,extraction:'manuale_dati_da_verificare'};st.anagrafiche.source='Compilazione manuale: dati da verificare, controllo Admin rafforzato';st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'visura_percorso_manuale'});await load()}catch(e){funnelMsg(id,e.message)}};
function readFunnelAnagrafiche(id,st){const g=k=>$('f-'+id+'-'+k)?.value.trim()||'';
 return {...st.anagrafiche,ragione_sociale:g('ragione'),piva_cf:g('piva'),sede_legale:g('sedeLegale'),sede_operativa:g('sedeOperativa'),legale_rappresentante:g('legale'),referente:g('referente'),email_amministrativa:g('emailAmm'),cellulare_referente:g('cellulare'),sdi_pec:g('sdiPec'),orari:g('orari'),gps:g('gps'),sito_social:g('sito'),descrizione:g('descrizione'),poteri_firma:!!$('f-'+id+'-poteri')?.checked};
}
function validateFunnelAnagrafiche(a){
 const req=[['ragione_sociale','ragione sociale'],['piva_cf','P.IVA/CF'],['sede_legale','sede legale'],['sede_operativa','sede operativa'],['legale_rappresentante','legale rappresentante'],['referente','referente'],['email_amministrativa','email amministrativa'],['cellulare_referente','cellulare referente'],['sdi_pec','SDI o PEC'],['orari','orari'],['gps','GPS']];
 for(const [k,label] of req)if(!String(a[k]||'').trim())return 'Completa campo obbligatorio: '+label;
 if(!a.poteri_firma)return 'Conferma dati, sede operativa e poteri di firma.';
 return '';
}
window.funnelSaveAnagrafiche=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o);st.anagrafiche=readFunnelAnagrafiche(id,st);const err=validateFunnelAnagrafiche(st.anagrafiche);if(err)throw new Error(err);st.anagrafiche.saved_at=new Date().toISOString();const gps=parseGpsPair(st.anagrafiche.gps);st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'anagrafiche_salvate',business_name:st.anagrafiche.ragione_sociale.replace(/\s*\(demo\)$/,''),address:st.anagrafiche.sede_operativa,vat_number:st.anagrafiche.piva_cf,contact_name:st.anagrafiche.referente,email:st.anagrafiche.email_amministrativa,phone:st.anagrafiche.cellulare_referente,lat:gps?gps[0]:o.lat,lng:gps?gps[1]:o.lng});await load()}catch(e){funnelMsg(id,e.message)}};
window.funnelSignContract=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o);st.anagrafiche=readFunnelAnagrafiche(id,st);const err=validateFunnelAnagrafiche(st.anagrafiche);if(err)throw new Error(err);const accepted={};for(const k of Object.keys(FUNNEL_DOC_VERSIONS)){accepted[k]=!!$('f-'+id+'-acc-'+k)?.checked;if(!accepted[k])throw new Error('Accettazione separata mancante: '+k)}st.contract={accepted,signed_at:new Date().toISOString(),versions:FUNNEL_DOC_VERSIONS};st.payment.due_at=BeliceCoinTappa1.paymentDue(st.mode,st.contract.signed_at);st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'contratto_sottoscritto_collaudo'});await load()}catch(e){funnelMsg(id,e.message)}};
window.funnelSavePayment=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o);const payoutHolder=$('f-'+id+'-payoutHolder').value.trim(),payoutIban=$('f-'+id+'-payoutIban').value.trim(),holder=$('f-'+id+'-sepaHolder').value.trim(),iban=$('f-'+id+'-sepaIban').value.trim(),cardReserve=!!$('f-'+id+'-cardReserve').checked,cardHolder=$('f-'+id+'-cardHolder').value.trim(),cardLast4=$('f-'+id+'-cardLast4').value.replace(/\D/g,'').slice(-4),cardExpiry=$('f-'+id+'-cardExpiry').value.trim(),cardBrand=$('f-'+id+'-cardBrand').value.trim();if(!payoutHolder)throw new Error('Inserisci intestatario IBAN accrediti compensazioni.');if(payoutIban.replace(/\D/g,'').length<8&&!payoutIban.includes('••••'))throw new Error('Inserisci IBAN accrediti compensazioni di collaudo.');if(!holder)throw new Error('Inserisci intestatario conto SEPA.');if(iban.replace(/\D/g,'').length<8&&!iban.includes('••••'))throw new Error('Inserisci IBAN mandato SEPA di collaudo.');if(!$('f-'+id+'-sepaConsent').checked)throw new Error('Accetta mandato SEPA simulato.');if(cardReserve&&(!cardHolder||cardLast4.length!==4||!/^\d{2}\/\d{2}$/.test(cardExpiry)))throw new Error('Carta facoltativa: completa intestatario, ultime 4 cifre e scadenza MM/AA, oppure deseleziona carta di riserva.');st.payment={...st.payment,method:'sepa',mandate_status:'valid_simulated',mandate_holder:holder,iban_masked:BeliceCoinTappa1.maskIban(iban),payout_holder:payoutHolder,payout_iban_masked:BeliceCoinTappa1.maskIban(payoutIban),payout_status:'verifica_simulata',card_reserve:cardReserve,card_holder:cardReserve?cardHolder:'',card_last4:cardReserve?cardLast4:'',card_expiry:cardReserve?cardExpiry:'',card_brand:cardReserve?cardBrand:'',secure_collection:'stripe_simulata',simulation:true};if(!st.payment.due_at)st.payment.due_at=BeliceCoinTappa1.paymentDue(st.mode,st.contract.signed_at);st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'mandato_stripe_simulato_valido'});await load()}catch(e){funnelMsg(id,e.message)}};
window.funnelSubmitAdmin=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o);if(!st.email_verified)throw new Error('Prima verifica email simulata.');if(!['uploaded','manual'].includes(st.visura.status))throw new Error('Prima visura o percorso manuale.');st.anagrafiche=readFunnelAnagrafiche(id,st);const err=validateFunnelAnagrafiche(st.anagrafiche);if(err)throw new Error(err);if(!st.contract.signed_at)throw new Error('Prima sottoscrivi contratto in collaudo.');if(openIntegrations(st).length)throw new Error('Prima rispondi a tutte le integrazioni Admin e attendi approvazione.');if(st.payment.mandate_status!=='valid_simulated'||!st.payment.payout_iban_masked)throw new Error('Prima completa fase 5: IBAN accrediti, mandato SEPA e carta facoltativa in sicurezza simulata.');st.onboarding_status='in_verifica_admin';st.admin.submitted_at=new Date().toISOString();await saveFunnel(o,st,{_event:'inviato_verifica_admin',status:'pending'});await load()}catch(e){funnelMsg(id,e.message)}};
function pdfEscape(t){return String(t||'').replace(/[^\x20-\x7EÀ-ÿ]/g,'?').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')}
window.funnelDownloadPdf=async id=>{try{const o=await funnelOperator(id),st=getFunnelState(o),a=st.anagrafiche;const lines=['BeliceCoin - PDF riepilogativo Tappa 1 (collaudo)','Gestore: THERREO S.r.l., Capofila ATS Club di Prodotto Terre della Valle del Belice','Operatore: '+(a.ragione_sociale||o.business_name||''),'Comune: '+(o.comune||''),'Stato: '+(BeliceCoinTappa1.LABELS[BeliceCoinTappa1.onboardingOf(o,st)]||''),'Modalita: '+st.mode,'Canone: gratuito fino 30/06/2027 promo; 52,50+IVA II sem. 2027; 105+IVA/anno dal 2028','Garanzia: vendite tracciate sotto 52,50 nel II sem. 2027 = 2028 gratuito','Contratto firmato: '+(st.contract.signed_at||'non ancora'),'Versioni: '+Object.values(FUNNEL_DOC_VERSIONS).join(', '),'Mandato Stripe: simulato, nessun pagamento reale','Scadenza pagamento: '+(st.payment.due_at||'da definire')];const stream='BT /F1 12 Tf 50 800 Td '+lines.map((l,i)=>(i?'0 -22 Td ':'')+'('+pdfEscape(l)+') Tj').join(' ')+' ET';const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];let pdf='%PDF-1.4\n',offsets=[];objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});const xref=pdf.length;pdf+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n'+offsets.map(x=>String(x).padStart(10,'0')+' 00000 n ').join('\n')+'\ntrailer << /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';const aEl=document.createElement('a');aEl.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));aEl.download='belicecoin-tappa1-riepilogo.pdf';aEl.click();setTimeout(()=>URL.revokeObjectURL(aEl.href),1000)}catch(e){funnelMsg(id,e.message)}};
function adminFunnelSummary(o){
 const st=getFunnelState(o),onb=BeliceCoinTappa1.onboardingOf(o,st),ints=integrationsOf(st);
 return `<div class="simulation-note"><strong>Tappa 1:</strong> ${esc(BeliceCoinTappa1.LABELS[onb]||onb)} · modo ${esc(st.mode)} · funnel ${funnelProgress(st)}% · email ${st.email_verified?'✓':'○'} · visura ${esc(st.visura.status)} · contratto ${st.contract.signed_at?'✓':'○'} · mandato ${esc(st.payment.mandate_status)} · pagamento ${esc(st.payment.payment_status)}${st.payment.due_at?' · scadenza '+esc(dstr(st.payment.due_at)):''}${st.admin.note?`<br>Nota Admin: ${esc(st.admin.note)}`:''}</div>
 <div class="integration-admin">
 <h4>Richieste integrazioni per sezione</h4>
 <div class="funnel-grid">
 <label>Sezione funnel<select id="integration-section-${o.id}">${Object.entries(FUNNEL_SECTIONS).map(([n,label])=>`<option value="${n}" ${n==='3'?'selected':''}>${n}. ${esc(label)}</option>`).join('')}</select></label>
 <label>Documento / integrazione richiesta<input id="integration-title-${o.id}" placeholder="Es. Certificato attribuzione P.IVA"></label>
 <label class="funnel-wide">Nota per operatore<textarea id="integration-note-${o.id}" rows="2" placeholder="Spiega cosa deve caricare o correggere"></textarea></label>
 </div>
 <div class="funnel-actions"><button type="button" onclick="adminRequestIntegration('${o.id}')">Chiedi integrazioni</button></div>
 ${ints.length?ints.map(x=>`<div class="integration-item ${esc(x.status)}"><p><strong>Sezione ${esc(x.section)} — ${esc(FUNNEL_SECTIONS[x.section]||'')}</strong><br>${esc(x.title)}<br>Stato: <strong>${esc(integrationStatusLabel(x.status))}</strong> · richiesta ${esc(dstr(x.requested_at))}${x.admin_note?`<br>Nota: ${esc(x.admin_note)}`:''}</p>
 ${x.response_text?`<p><strong>Risposta operatore:</strong> ${esc(x.response_text)}</p>`:''}
 ${x.file_name?`<p><strong>Documento:</strong> ${esc(x.file_name)} (${Math.ceil((x.file_size||0)/1024)} KB) — metadati collaudo.</p>`:''}
 ${x.status==='risposta_da_verificare'?`<div class="funnel-actions"><button type="button" onclick="adminReviewIntegration('${o.id}','${x.id}',true)">Approva integrazione</button><button type="button" class="danger-outline" onclick="adminReviewIntegration('${o.id}','${x.id}',false)">Respingi e chiedi nuova integrazione</button></div>`:''}
 </div>`).join(''):'<p class="note">Nessuna integrazione richiesta.</p>'}
 </div>
 <div class="admin-funnel-actions">
 <button type="button" onclick="adminFunnelAction('${o.id}','verify')">Verifica ADMIN / positiva</button>
 <button type="button" class="secondary" onclick="adminFunnelAction('${o.id}','paid')">Simula pagamento convalidato</button>
 <button type="button" class="secondary" onclick="adminFunnelAction('${o.id}','failed')">Simula pagamento fallito/scaduto</button>
 <button type="button" class="secondary" onclick="adminFunnelAction('${o.id}','suspendEmission')">Sospendi emissione</button>
 <button type="button" class="danger-outline" onclick="adminFunnelAction('${o.id}','suspend')">Sospendi totale</button>
 <button type="button" class="danger-outline" onclick="adminFunnelAction('${o.id}','cease')">Cessa</button>
 </div>`;
}
window.adminRequestIntegration=async id=>{try{const section=+$('integration-section-'+id).value,title=$('integration-title-'+id).value.trim(),note=$('integration-note-'+id).value.trim();if(!title)throw new Error('Indica documento o integrazione richiesta.');const o=await funnelOperator(id),st=getFunnelState(o);st.integrations=integrationsOf(st);st.integrations.push({id:crypto.randomUUID(),section,title,admin_note:note,status:'richiesta',requested_at:new Date().toISOString(),response_text:'',file_name:'',file_size:0});st.admin.note='Integrazione richiesta sezione '+section+': '+title;st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:'integrazione_richiesta_admin',status:'pending'});await load()}catch(e){alert(e.message)}};
window.adminReviewIntegration=async(operatorId,integrationId,approved)=>{try{const o=await funnelOperator(operatorId),st=getFunnelState(o);st.integrations=integrationsOf(st);const item=st.integrations.find(x=>x.id===integrationId);if(!item)throw new Error('Integrazione non trovata.');item.status=approved?'approvata':'respinta';item.reviewed_at=new Date().toISOString();if(!approved){const note=prompt('Motivo respingimento / nuova integrazione richiesta:','Documento non sufficiente: caricare versione corretta');if(note===null)return;item.admin_note=note}st.onboarding_status='documentazione_in_completamento';await saveFunnel(o,st,{_event:approved?'integrazione_approvata_admin':'integrazione_respinta_admin',status:'pending'});await load()}catch(e){alert(e.message)}};
window.adminFunnelAction=async(id,action)=>{try{const o=await funnelOperator(id),st=getFunnelState(o);let core={_event:'admin_'+action};
 if(action==='verify'){if(openIntegrations(st).length)throw new Error('Ci sono integrazioni aperte: approvale prima della Verifica ADMIN / positiva.');if(!st.contract.signed_at||st.payment.mandate_status!=='valid_simulated')throw new Error('Contratto e mandato valido simulato sono necessari prima della verifica/attivazione.');const next=BeliceCoinTappa1.adminActivation(st.mode);st.onboarding_status=next.onboarding_status;core.status=next.status;st.admin.reviewed_at=new Date().toISOString();st.admin.note=st.mode==='promo'?'Attivo promo fino convalida entro 15/07/2027':'Non attivo: attesa convalida pagamento entro 15 giorni dalla firma'}
 else if(action==='paid'){st.payment.payment_status='convalidato_simulato';st.payment.validated_at=new Date().toISOString();st.onboarding_status='attivo';core.status='active'}
 else if(action==='failed'){st.payment.payment_status='fallito_o_scaduto_simulato';if(st.mode==='promo'||o.status==='active'){st.onboarding_status='sospeso_emissione';core.status='active'}else{st.onboarding_status='attesa_pagamento';core.status='pending'}}
 else if(action==='suspendEmission'){st.onboarding_status='sospeso_emissione';core.status='active';st.admin.note='Emissione bloccata, accettazione attiva'}
 else if(action==='suspend'){const note=prompt('Motivazione sospensione totale:','Verifica Admin');if(note===null)return;st.admin.note=note;st.onboarding_status='sospeso';core.status='rejected'}
 else if(action==='cease'){st.onboarding_status='cessato';core.status='rejected'}
 await saveFunnel(o,st,core);await load()}catch(e){alert(e.message)}};
// ===== Fine Tappa 1 operatori =====

loadVisibleOperatorCategories();
sb.auth.getSession().then(async({data})=>{if(isRecovery){showReset();return} if(data.session){try{me=data.session.user;profile=await ensureProfile(me);await load()}catch(e){msg(e.message)}}else if(['#admin','#operatore','#turista'].includes(location.hash))history.replaceState(null,'',location.pathname)}).catch(e=>msg(e.message));
if((cfg.supabaseAnonKey||cfg.anonKey||'').includes('INSERIRE'))msg('Configurazione incompleta: inserire chiave pubblica anon Supabase in config.js');
