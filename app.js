const cfg=window.BELICECOIN_CONFIG, sb=supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
const $=id=>document.getElementById(id); let me=null,profile=null,myOps=[],allTourists=[];
const door=location.hash==='#operatore'?'operator':location.hash==='#turista'?'tourist':'tourist';
document.body.className=door; $('door').textContent=door==='operator'?'Porta Operatore':'Scheda Turista';
if(door==='operator')$('opFields').hidden=false;
const msg=t=>$('msg').textContent=t;
$('toggleReg').onclick=()=>{$('regFields').hidden=false;$('registerBtn').hidden=false;$('loginBtn').hidden=true;$('authTitle').textContent='Registrazione '+(door==='operator'?'Operatore':'Turista')};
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
 me=data.user; profile=await ensureProfile(me);
 if(door==='operator'&&profile.role==='tourist')throw new Error('Credenziali Turista non valide per Porta Operatore');
 if(door==='tourist'&&profile.role==='operator')throw new Error('Credenziali Operatore: usa link #operatore');
 await load()}catch(e){msg(e.message)}};
$('logout').onclick=async()=>{await sb.auth.signOut();location.reload()};
async function load(){$('auth').hidden=true;$('app').hidden=false;$('logout').hidden=false;
 document.body.className=profile.role==='admin'?'admin':profile.role;
 $('who').textContent=profile.full_name||profile.email; $('balance').textContent=(+profile.balance_bc).toFixed(2)+' BC';
 $('qrCode').textContent=profile.qr_code; $('qr').innerHTML=''; new QRCode($('qr'),{text:profile.qr_code,width:180,height:180});
 const ops=await sb.from('operators').select('*').order('cashback_pct',{ascending:false}); myOps=(ops.data||[]).filter(o=>o.owner_id===me.id&&o.status==='active');
 renderOps(ops.data||[]); $('opSearch').oninput=()=>renderOps((ops.data||[]).filter(o=>(o.business_name+' '+o.comune).toLowerCase().includes($('opSearch').value.toLowerCase())));
 $('cashier').hidden=!(profile.role==='admin'||myOps.length);
 const tx=await sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(50);
 $('txs').innerHTML=(tx.data||[]).map(t=>`<div class="row">${new Date(t.created_at).toLocaleString('it-IT')} — €${t.amount_eur}, pagati ${t.bc_paid} BC, cashback ${t.cashback_bc} BC</div>`).join('')||'Nessun movimento';
 if(profile.role==='admin'){ $('admin').hidden=false; await loadAdmin(); }}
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
sb.auth.getSession().then(async({data})=>{if(data.session){me=data.session.user;profile=await ensureProfile(me);load()}});
if(cfg.supabaseAnonKey.includes('INSERIRE'))msg('Configurazione incompleta: inserire chiave pubblica anon Supabase in config.js');
