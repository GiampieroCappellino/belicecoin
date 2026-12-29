-- BeliceCoin: migrazione Area Admin completa. Eseguire una volta in Supabase SQL Editor.
alter table public.operators add column if not exists deposit_eur numeric(12,2) not null default 0;
alter table public.operators add column if not exists vat_number text;
alter table public.transactions add column if not exists demo_tourist_id uuid;
alter table public.transactions add column if not exists example_step int;
alter table public.transactions add column if not exists reversed_at timestamptz;
alter table public.transactions add column if not exists reversal_of uuid references public.transactions(id);
create table if not exists public.demo_tourists(
 id uuid primary key default gen_random_uuid(), full_name text not null, origin text,
 balance_bc numeric(12,2) not null default 0, qr_code text unique, created_at timestamptz default now());
do $$ begin
 if not exists(select 1 from pg_constraint where conname='transactions_demo_tourist_fk') then
  alter table public.transactions add constraint transactions_demo_tourist_fk foreign key(demo_tourist_id) references public.demo_tourists(id) on delete set null;
 end if;
end $$;
create table if not exists public.program_settings(
 id int primary key, cashback_min_pct numeric(5,2) not null default 5,
 expiry_months int not null default 12, bc_value_eur numeric(12,2) not null default 1,
 rules_text text, updated_at timestamptz default now());
insert into public.program_settings(id,rules_text) values(1,'1 BelìceCoin = 1 € di credito promozionale, non convertibile in contante, spendibile solo presso operatori aderenti. Cashback minimo 5%.') on conflict(id) do nothing;
alter table public.demo_tourists enable row level security;
alter table public.program_settings enable row level security;
drop policy if exists d_admin on public.demo_tourists;
create policy d_admin on public.demo_tourists for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists s_select on public.program_settings;
create policy s_select on public.program_settings for select to anon,authenticated using(true);
drop policy if exists s_admin on public.program_settings;
create policy s_admin on public.program_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
create or replace function public.admin_adjust_balance(p_tourist uuid,p_delta numeric,p_note text)
returns void language plpgsql security definer as $$
begin
 if not public.is_admin() then raise exception 'Non autorizzato'; end if;
 update public.profiles set balance_bc=greatest(0,balance_bc+p_delta) where id=p_tourist;
 if not found then raise exception 'Turista non trovato'; end if;
 insert into public.transactions(tourist_id,amount_eur,bc_paid,cashback_bc,type,note)
 values(p_tourist,0,case when p_delta<0 then -p_delta else 0 end,case when p_delta>0 then p_delta else 0 end,'adjustment',p_note);
end $$;
create or replace function public.reverse_transaction(p_tx uuid)
returns void language plpgsql security definer as $$
declare t public.transactions;
begin
 if not public.is_admin() then raise exception 'Non autorizzato'; end if;
 select * into t from public.transactions where id=p_tx for update;
 if not found or t.reversed_at is not null then raise exception 'Movimento non stornabile'; end if;
 if t.tourist_id is not null then update public.profiles set balance_bc=greatest(0,balance_bc+t.bc_paid-t.cashback_bc) where id=t.tourist_id; end if;
 if t.demo_tourist_id is not null then update public.demo_tourists set balance_bc=greatest(0,balance_bc+t.bc_paid-t.cashback_bc) where id=t.demo_tourist_id; end if;
 update public.transactions set reversed_at=now() where id=p_tx;
 insert into public.transactions(tourist_id,demo_tourist_id,operator_id,amount_eur,bc_paid,cashback_bc,type,note,reversal_of)
 values(t.tourist_id,t.demo_tourist_id,t.operator_id,-t.amount_eur,-t.bc_paid,-t.cashback_bc,'reversal','Storno movimento '||p_tx,p_tx);
end $$;
create or replace function public.example_reset()
returns void language plpgsql security definer as $$
begin
 if not public.is_admin() then raise exception 'Non autorizzato'; end if;
 delete from public.transactions where example_step is not null;
 update public.demo_tourists set balance_bc=0 where full_name in('Turista Tizio','Turista Caio');
end $$;
create or replace function public.example_insert_step(p_step int)
returns void language plpgsql security definer as $$
declare tizio uuid; caio uuid; hotel uuid; caffe uuid; done int;
begin
 if not public.is_admin() then raise exception 'Non autorizzato'; end if;
 select count(distinct example_step) into done from public.transactions where example_step is not null;
 if p_step<>done+1 or p_step not in(1,2) then raise exception 'Ordine esempio non valido'; end if;
 insert into public.demo_tourists(full_name,origin,qr_code) values('Turista Tizio','Italia','BC-ESEMPIO-TIZIO') on conflict(qr_code) do nothing;
 insert into public.demo_tourists(full_name,origin,qr_code) values('Turista Caio','Germania','BC-ESEMPIO-CAIO') on conflict(qr_code) do nothing;
 select id into tizio from public.demo_tourists where qr_code='BC-ESEMPIO-TIZIO';
 select id into caio from public.demo_tourists where qr_code='BC-ESEMPIO-CAIO';
 if p_step=1 then
  insert into public.operators(business_name,category,comune,cashback_pct,model,status,deposit_eur)
  select 'Albergo di prova Hotel Belìce','Albergo','Selinunte',10,'prefunding','active',500
  where not exists(select 1 from public.operators where business_name='Albergo di prova Hotel Belìce');
  select id into hotel from public.operators where business_name='Albergo di prova Hotel Belìce' limit 1;
  insert into public.transactions(demo_tourist_id,operator_id,amount_eur,bc_paid,cashback_bc,type,note,example_step) values
   (tizio,hotel,3500,0,350,'example','Esempio circuito operazione 1: soggiorno 7 notti, cashback 10%',1),
   (caio,hotel,4000,0,400,'example','Esempio circuito operazione 1: soggiorno 7 notti, cashback 10%',1);
  update public.demo_tourists set balance_bc=balance_bc+350 where id=tizio;
  update public.demo_tourists set balance_bc=balance_bc+400 where id=caio;
 else
  insert into public.operators(business_name,category,comune,cashback_pct,model,status)
  select 'Bar di prova Caffè del Centro','Bar','Selinunte',5,'consuntivo','active'
  where not exists(select 1 from public.operators where business_name='Bar di prova Caffè del Centro');
  select id into caffe from public.operators where business_name='Bar di prova Caffè del Centro' limit 1;
  insert into public.transactions(demo_tourist_id,operator_id,amount_eur,bc_paid,cashback_bc,type,note,example_step) values
   (tizio,caffe,5,5,0.25,'example','Esempio circuito operazione 2: colazione pagata 100% BC, cashback 5%',2),
   (caio,caffe,8.50,8.50,0.43,'example','Esempio circuito operazione 2: colazione pagata 100% BC, cashback 5%',2);
  update public.demo_tourists set balance_bc=balance_bc-5+0.25 where id=tizio;
  update public.demo_tourists set balance_bc=balance_bc-8.50+0.43 where id=caio;
 end if;
end $$;
