(function(root){
'use strict';
const LABELS={
 in_corso_attivazione:'In corso di attivazione',
 documentazione_in_completamento:'Documentazione in completamento',
 in_verifica_admin:'In verifica Admin',
 attivo_promo:'Attivo promo – pagamento da convalidare',
 attesa_pagamento:'In attesa convalida pagamento – NON ATTIVO',
 attivo:'Attivo',
 sospeso_emissione:'Sospeso emissione – accettazione attiva',
 sospeso:'Sospeso',
 cessato:'Cessato'
};
function modeForDate(date){const d=date?new Date(date):new Date();return d<=new Date('2027-06-30T23:59:59+02:00')?'promo':'regime'}
function paymentDue(mode,contractSignedAt){
 if(mode==='promo')return '2027-07-15T23:59:59+02:00';
 const d=contractSignedAt?new Date(contractSignedAt):new Date();d.setDate(d.getDate()+15);return d.toISOString();
}
function onboardingOf(operator,state){
 if(operator&&operator.onboarding_status)return operator.onboarding_status;
 if(state&&state.onboarding_status)return state.onboarding_status;
 if(operator&&operator.status==='active')return 'attivo';
 if(operator&&operator.status==='rejected')return 'cessato';
 return 'in_corso_attivazione';
}
function canCashier(operator,state){
 const s=onboardingOf(operator,state);
 return !!operator&&operator.status==='active'&&['attivo','attivo_promo'].includes(s);
}
function adminActivation(mode){
 return mode==='promo'
  ?{status:'active',onboarding_status:'attivo_promo'}
  :{status:'pending',onboarding_status:'attesa_pagamento'};
}
function maskIban(value){
 const v=String(value||'').replace(/\s+/g,'').toUpperCase();
 if(v.length<8)return v?'••••':'';
 return v.slice(0,4)+' •••• •••• '+v.slice(-4);
}
function validateSmart(v){
 if(!v||!String(v.insegna||'').trim())return 'Inserisci insegna attività *';
 if(!String(v.categoria||'').trim())return 'Seleziona la categoria *';
 if(!String(v.comune||'').trim())return 'Seleziona Comune *';
 if(!String(v.referente||'').trim())return 'Inserisci nome referente *';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v.email||'').trim()))return 'Inserisci email / ID valida *';
 if(String(v.password||'').length<6)return 'Password obbligatoria: almeno 6 caratteri';
 if(String(v.cellulare||'').replace(/\D/g,'').length<8)return 'Inserisci cellulare valido *';
 if(!isFinite(+v.cashback)||+v.cashback<5)return 'Cashback minimo 5% *';
 if(!v.privacy)return 'Accetta privacy e condizioni registrazione smart *';
 return '';
}
const api={LABELS,modeForDate,paymentDue,onboardingOf,canCashier,adminActivation,maskIban,validateSmart};
root.BeliceCoinTappa1=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
