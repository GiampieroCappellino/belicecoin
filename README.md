# BelìceCoin — collaudo GitHub Pages + Supabase

WebApp statica Admin / Operatore / Turista collegata a Supabase database unico.
Porte: link base o `#turista` = Scheda Turista; `#operatore` = Porta Operatore.
Registrazione turista immediata senza autorizzazione Admin; operatore in attesa validazione Admin.

## Setup
1. Supabase progetto `belicecoin`: eseguire `supabase-schema.sql` in SQL Editor.
2. Copiare chiave pubblica anon/publishable (Settings > API) in `config.js`. Mai service_role nel repository.
3. GitHub Settings > Pages: deploy da branch `main`, root.
4. Registrare Giampiero, poi promuovere Admin via SQL commentato nello schema.

Limiti collaudo: password minimo 6 da decisione da confermare; mappa tramite link esterni/pin operatori; compensazioni reali, notifiche, catalogo acquisti e sicurezza produzione fuori da questo MVP.

## Area Admin completa
Sviluppo e collaudo avvengono su GitHub Pages + Supabase. Area Admin `#admin`: Quadro KPI, Turisti registrati con filtri/export/QR/rettifiche, Operatori con filtri/validazione/modifica, Ledger con filtri/export/storni, Compensazioni posizioni nette, Regole programma, Esempio circuito Hotel/Caffè, Cambia password con Mostra/Nascondi, ESCI.
Per regole salvate, esempio circuito, storni e rettifiche con ledger eseguire una volta `supabase-migration-admin.sql` in Supabase SQL Editor. Senza migrazione le altre sezioni funzionano e l'interfaccia segnala la migrazione necessaria.

## Tappa 1 operatori (collaudo 2 gennaio 2027)

Registrazione smart operatore: insegna, categoria, Comune, referente, email-ID, password, cellulare, cashback minimo 5%, privacy e consenso funnel separato. Verifica cellulare simulata in pagina (nessun SMS reale/costo), utenza **In corso di attivazione** con accesso limitato.

Funnel riprendibile: verifica email simulata, visura con soli metadati file ed estrazione simulata dichiarata oppure percorso manuale, anagrafiche precompilate da confermare (sede operativa = sede legale se non indicata), contratto con accettazioni separate/versioni/PDF riepilogativo, Stripe test simulata SEPA e/o carta di riserva. Nessun pagamento/email/SMS reale.

Stati: prima applicazione NON ATTIVO fino contratto+mandato validi e verifica Admin, poi **Attivo promo** fino convalida canone entro 15/07/2027; regime **In attesa convalida pagamento – NON ATTIVO**, attivo solo a canone convalidato entro 15 giorni dalla firma. Morosità: **Sospeso emissione**, accettazione attiva.

Migrazione `supabase-migration-tappa1-operatori.sql` versionata ma **non applicata automaticamente**: aggiunge onboarding/funnel JSON non sensibile. Senza migrazione, account/operatore pending sono su Supabase e il funnel è salvato nel browser dell'operatore/Admin; applicarla dopo revisione per ripresa cross-device. Non salvare mai IBAN completi, carte, password o documenti in `funnel_state`.
