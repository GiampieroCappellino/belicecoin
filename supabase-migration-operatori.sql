-- BeliceCoin: scheda Operatore completa. Eseguire una volta in Supabase SQL Editor.
alter table public.operators add column if not exists lat double precision;
alter table public.operators add column if not exists lng double precision;
alter table public.operators add column if not exists vat_number text;
alter table public.operators add column if not exists contact_name text;
alter table public.operators add column if not exists email text;
alter table public.operators add column if not exists phone text;
alter table public.operators add column if not exists deposit_eur numeric(12,2) not null default 0;
alter table public.operators add column if not exists notes text;
do $$ begin
 if not exists(select 1 from pg_constraint where conname='operators_gps_pair_check') then
  alter table public.operators add constraint operators_gps_pair_check check((lat is null and lng is null) or (lat between -90 and 90 and lng between -180 and 180));
 end if;
end $$;
