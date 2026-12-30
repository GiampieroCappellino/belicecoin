-- BeliceCoin collaudo: eseguire in Supabase SQL Editor (progetto belicecoin)
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 email text unique not null, full_name text, phone text, origin text,
 role text not null default 'tourist' check(role in('admin','editor','operator','tourist')),
 balance_bc numeric(12,2) not null default 0, qr_code text unique,
 qr_status text not null default 'active', marketing_consent boolean default false,
 notes text, created_at timestamptz default now());
create table if not exists public.operators(
 id uuid primary key default gen_random_uuid(), owner_id uuid references public.profiles(id),
 business_name text not null, category text, comune text, address text,
 lat double precision, lng double precision, cashback_pct numeric(5,2) default 5 check(cashback_pct>=5),
 model text default 'consuntivo', status text default 'pending' check(status in('pending','active','rejected')),
 created_at timestamptz default now());
create table if not exists public.transactions(
 id uuid primary key default gen_random_uuid(), tourist_id uuid references public.profiles(id),
 operator_id uuid references public.operators(id), amount_eur numeric(12,2) default 0,
 bc_paid numeric(12,2) default 0, cashback_bc numeric(12,2) default 0,
 type text default 'purchase', note text, created_at timestamptz default now());
alter table public.profiles enable row level security;
alter table public.operators enable row level security;
alter table public.transactions enable row level security;
create or replace function public.is_admin() returns boolean language sql security definer stable as
$$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;
drop policy if exists p_select on public.profiles; drop policy if exists p_insert on public.profiles; drop policy if exists p_update on public.profiles;
create policy p_select on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy p_insert on public.profiles for insert to authenticated with check(id=auth.uid());
create policy p_update on public.profiles for update to authenticated using(id=auth.uid() or public.is_admin()) with check(public.is_admin() or (id=auth.uid() and role='tourist'));
drop policy if exists o_select on public.operators; drop policy if exists o_insert on public.operators; drop policy if exists o_update on public.operators;
create policy o_select on public.operators for select to anon,authenticated using(status='active' or owner_id=auth.uid() or public.is_admin());
create policy o_insert on public.operators for insert to authenticated with check(owner_id=auth.uid() or public.is_admin());
create policy o_update on public.operators for update to authenticated using(owner_id=auth.uid() or public.is_admin()) with check(owner_id=auth.uid() or public.is_admin());
drop policy if exists t_select on public.transactions;
create policy t_select on public.transactions for select to authenticated using(tourist_id=auth.uid() or public.is_admin() or exists(select 1 from public.operators o where o.id=operator_id and o.owner_id=auth.uid()));
create or replace function public.apply_transaction(p_tourist uuid,p_operator uuid,p_amount numeric,p_bc_paid numeric)
returns public.transactions language plpgsql security definer as $$
declare v_cash numeric; v_tx public.transactions; v_bal numeric;
begin
 if not (public.is_admin() or exists(select 1 from public.operators where id=p_operator and owner_id=auth.uid() and status='active')) then raise exception 'Non autorizzato'; end if;
 select balance_bc into v_bal from public.profiles where id=p_tourist for update;
 if v_bal is null then raise exception 'Turista non trovato'; end if;
 if v_bal < p_bc_paid then raise exception 'Saldo insufficiente'; end if;
 select round(p_amount*cashback_pct/100,2) into v_cash from public.operators where id=p_operator;
 update public.profiles set balance_bc=balance_bc-p_bc_paid+v_cash where id=p_tourist;
 insert into public.transactions(tourist_id,operator_id,amount_eur,bc_paid,cashback_bc) values(p_tourist,p_operator,p_amount,p_bc_paid,v_cash) returning * into v_tx;
 return v_tx; end $$;
-- Dopo registrazione Giampiero con cappellino.mail@gmail.com, promuovere Admin:
-- update public.profiles set role='admin' where email='cappellino.mail@gmail.com';
-- Operatori prova opzionali (owner null, status active) da inserire da SQL editor se desiderati.
