-- BelìceCoin: gestione Località Area Admin
create table if not exists public.locations(
 id uuid primary key default gen_random_uuid(),
 name text not null,
 cap text check(cap is null or cap ~ '^[0-9]{5}$'),
 comune text not null,
 provincia text not null,
 tipologia text not null,
 stato text not null default 'In adesione' check(stato in('Attiva','In adesione','Sospesa')),
 rete_turistica boolean not null default false,
 note_territoriali text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create unique index if not exists locations_name_comune_unique
 on public.locations(lower(name), lower(comune));
alter table public.locations enable row level security;
drop policy if exists l_select on public.locations;
drop policy if exists l_insert on public.locations;
drop policy if exists l_update on public.locations;
drop policy if exists l_delete on public.locations;
create policy l_select on public.locations
 for select to anon,authenticated
 using(stato='Attiva' or public.is_admin());
create policy l_insert on public.locations
 for insert to authenticated
 with check(public.is_admin());
create policy l_update on public.locations
 for update to authenticated
 using(public.is_admin())
 with check(public.is_admin());
create policy l_delete on public.locations
 for delete to authenticated
 using(public.is_admin());
