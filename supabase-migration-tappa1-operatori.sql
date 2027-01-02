-- BelìceCoin Tappa 1 operatori — migrazione NON distruttiva.
-- Da eseguire una sola volta in Supabase SQL Editor dopo revisione.
-- Non contiene dati reali, segreti, IBAN completi o documenti.
alter table public.operators add column if not exists onboarding_status text;
alter table public.operators add column if not exists funnel_state jsonb not null default '{}'::jsonb;
alter table public.operators add column if not exists funnel_updated_at timestamptz;
alter table public.operators add column if not exists contract_signed_at timestamptz;
alter table public.operators add column if not exists payment_due_at timestamptz;
alter table public.operators add column if not exists payment_validated_at timestamptz;
alter table public.operators add column if not exists emission_suspended boolean not null default false;

update public.operators
set onboarding_status = case
  when status = 'active' then 'attivo'
  when status = 'rejected' then 'cessato'
  else 'in_corso_attivazione'
end
where onboarding_status is null;

alter table public.operators alter column onboarding_status set default 'in_corso_attivazione';
alter table public.operators alter column onboarding_status set not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='operators_onboarding_status_check') then
    alter table public.operators add constraint operators_onboarding_status_check check (
      onboarding_status in (
        'in_corso_attivazione','documentazione_in_completamento','in_verifica_admin',
        'attivo_promo','attesa_pagamento','attivo','sospeso_emissione','sospeso','cessato'
      )
    );
  end if;
end $$;

create index if not exists operators_onboarding_status_idx
  on public.operators(onboarding_status);
create index if not exists operators_payment_due_idx
  on public.operators(payment_due_at)
  where payment_validated_at is null;

comment on column public.operators.funnel_state is
  'Stato funnel Tappa 1: solo metadati, versioni, timestamp e riferimenti mascherati. Mai IBAN completi, carte, password o documenti.';
comment on column public.operators.onboarding_status is
  'Promo: non attivo fino contratto+mandato, poi attivo_promo fino convalida entro 15/07/2027. Regime: attesa_pagamento non attivo, attivo solo a canone convalidato entro 15 giorni dalla firma.';

-- RLS esistenti restano invariate in questa migrazione:
-- owner/Admin possono aggiornare; anon/authenticated vedono operatori active.
-- Perciò funnel_state deve restare privo di dati sensibili finché non si
-- introduce una tabella privata separata con policy owner/Admin.
