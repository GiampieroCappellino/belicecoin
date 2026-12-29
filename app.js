// Cattura il recupero prima che Supabase consumi l'hash dell'URL.
try{const h0=new URLSearchParams(location.hash.replace(/^#/,'' )),q0=new URLSearchParams(location.search);
 if(h0.get('type')==='recovery'||q0.get('type')==='recovery'||h0.has('access_token'))sessionStorage.setItem('belicecoin_password_recovery','1')}catch(e){}
const cfg=window.BELICECOIN_CONFIG, sb=supabase.createClient(cfg.supabaseUrl||cfg.url,cfg.supabaseAnonKey||cfg.anonKey);
const $=id=>document.getElementById(id); let me=null,profile=null,myOps=[],allTourists=[];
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
let isRecovery=false; try{isRecovery=sessionStorage.getItem('belicecoin_password_recovery')==='1'}catch(e){}
isRecovery=isRecovery||hashParams.get('type')==='recovery'||queryParams.get('type')==='recovery'||hashParams.has('access_token');
let door=location.hash==='#operatore'?'operator':location.hash==='#admin'?'admin':'tourist';
function doorLabel(d){return d==='operator'?'Porta Operatore':d==='admin'?'Area Admin':'Scheda Turista'}
function paintDoor(){document.body.className=isRecovery?'admin':door;$('door').textContent=isRecovery?'Reimpostazione password Admin':doorLabel(door)}
paintDoor();
if(door==='operator')$('opFields').hidden=false;
window.addEventListener('hashchange',()=>{if(['#admin','#operatore','#turista'].includes(location.hash))location.reload()});
function showReset(){$('auth').hidden=true;$('app').hidden=true;$('logout').hidden=true;$('reset').hidden=false;document.body.className='admin';$('door').textContent='Reimpostazione password Admin'}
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
async function load(){await validateDoor();$('auth').hidden=true;$('reset').hidden=true;$('app').hidden=false;$('logout').hidden=false;
 document.body.className=door;$('door').textContent=doorLabel(door);
 $('wallet').hidden=door==='admin';$('admin').hidden=door!=='admin';
 $('who').textContent=profile.full_name||profile.email; $('balance').textContent=(+profile.balance_bc).toFixed(2)+' BC';
 $('qrCode').textContent=profile.qr_code; $('qr').innerHTML=''; new QRCode($('qr'),{text:profile.qr_code,width:180,height:180});
 const ops=await sb.from('operators').select('*').order('cashback_pct',{ascending:false}); myOps=(ops.data||[]).filter(o=>o.owner_id===me.id&&o.status==='active');
 renderOps(ops.data||[]); $('opSearch').oninput=()=>renderOps((ops.data||[]).filter(o=>(o.business_name+' '+o.comune).toLowerCase().includes($('opSearch').value.toLowerCase())));
 $('cashier').hidden=!(profile.role==='admin'||myOps.length);
 const tx=await sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(50);
 $('txs').innerHTML=(tx.data||[]).map(t=>`<div class="row">${new Date(t.created_at).toLocaleString('it-IT')} — €${t.amount_eur}, pagati ${t.bc_paid} BC, cashback ${t.cashback_bc} BC</div>`).join('')||'Nessun movimento';
 if(door==='admin'){await loadAdmin()}}
function renderOps(list){$('operators').innerHTML=list.filter(o=>o.status==='active').map(o=>`<div class="row"><strong>${o.business_name}</strong> — ${o.category||''}, ${o.comune||''}<br>Cashback ${o.cashback_pct}% ${o.lat?`· <a target="_blank" href="https://www.google.com/maps?q=${o.lat},${o.lng}">Apri in mappa</a>`:''}</div>`).join('')||'Nessun operatore attivo'}
async function loadAdmin(){const {data}=await sb.from('profiles').select('*').eq('role','tourist').order('created_at',{ascending:false}); allTourists=data||[]; renderTourists();
 const pend=await sb.from('operators').select('*').eq('status','pending');
 $('pendingOps').innerHTML=(pend.data||[]).map(o=>`<div class="row">${o.business_name} (${o.comune}) cashback ${o.cashback_pct}% <button onclick="approveOp('${o.id}')">Valida</button></div>`).join('')||'Nessuno in attesa';
 ['fSearch','fOrigin','fMin'].forEach(id=>$(id).oninput=renderTourists)}
window.approveOp=async id=>{await sb.from('operators').update({status:'active'}).eq('id',id);load()};
function filtered(){return allTourists.filter(t=>(!$('fSearch').value||JSON.stringify(t).toLowerCase().includes($('fSearch').value.toLowerCase()))&&(!$('fOrigin').value||(t.origin||'').toLowerCase().includes($('fOrigin').value.toLowerCase()))&&(!$('fMin').value||+t.balance_bc>=+$('fMin').value))}
function renderTourists(){const f=filtered();$('count').textContent=`Visualizzati ${f.length}/${allTourists.length}`;
 $('tourists').innerHTML=f.map(t=>`<div class="row"><strong>${t.full_name||''}</strong> ${t.email}<br>${t.phone||''} · ${t.origin||''} · saldo ${(+t.balance_bc).toFixed(2)} BC · ${t.qr_code} · ${new Date(t.created_at).toLocaleDateString('it-IT')}</div>`).join('')}
$('exportCsv').onclick=()=>{const rows=[['nome','email','telefono','provenienza','saldo_bc','qr','registrazione'],...filtered().map(t=>[t.full_name,t.email,t.phone,t.origin,t.balance_bc,t.qr_code,t.created_at])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(x=>`"${x??''}"`).join(';')).join('\n')],{type:'text/csv'}));a.download='turisti-filtrati.csv';a.click()};
$('applyTx').onclick=async()=>{try{let key=$('touristKey').value.trim();
 let q=sb.from('profiles').select('*'); q=key.includes('@')?q.eq('email',key):q.eq('qr_code',key);
 const {data:t,error}=await q.single(); if(error)throw new Error('Turista non trovato (Admin/operatore: verifica RLS/QR)');
 const op=myOps[0]||(await sb.from('operators').select('*').eq('status','active').limit(1)).data[0];
 const r=await sb.rpc('apply_transaction',{p_tourist:t.id,p_operator:op.id,p_amount:+$('amount').value,p_bc_paid:+$('bcPaid').value});
 if(r.error)throw r.error; alert('Operazione registrata'); load()}catch(e){alert(e.message)}};
sb.auth.getSession().then(async({data})=>{if(isRecovery){showReset();return} if(data.session){try{me=data.session.user;profile=await ensureProfile(me);await load()}catch(e){msg(e.message)}}}).catch(e=>msg(e.message));
if((cfg.supabaseAnonKey||cfg.anonKey||'').includes('INSERIRE'))msg('Configurazione incompleta: inserire chiave pubblica anon Supabase in config.js');
