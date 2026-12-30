-- BelìceCoin: consentire all'Admin di creare operatori dal quadro "Nuovo operatore".
-- Eseguire una volta in Supabase SQL Editor, progetto belicecoin.
-- L'operatore creato dall'Admin può avere owner_id null finché non viene collegato
-- a un account Operatore; resta soggetto a stato pending/active/rejected scelto in scheda.
drop policy if exists o_insert on public.operators;
create policy o_insert on public.operators
for insert to authenticated
with check (owner_id = auth.uid() or public.is_admin());
