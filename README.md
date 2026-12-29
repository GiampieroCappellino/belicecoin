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
