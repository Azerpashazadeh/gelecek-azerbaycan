-- =============================================================================
-- Gələcək Azərbaycan · Supabase PostgreSQL Schema
-- Paste and run this once in Supabase Dashboard -> SQL Editor
-- =============================================================================

-- 1. Sequential Citizenship Number generator (GA-000001, GA-000002, ...)
create sequence if not exists public.citizen_number_seq start 1;

create or replace function public.next_citizen_number()
returns text
language sql
security definer
as $$
  select 'GA-' || lpad(nextval('public.citizen_number_seq')::text, 6, '0');
$$;

-- 2. Households table
create table if not exists public.households (
  id text primary key,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  family_name text not null,
  city_id text not null default 'baki',
  current_city_id text not null default 'baki',
  neighborhood_number integer not null default 1,
  house_number integer not null default 1,
  monthly_income_azn numeric(12, 2) not null default 0,
  is_renting boolean not null default true,
  monthly_rent_azn numeric(12, 2) not null default 0,
  total_bank_debt_azn numeric(14, 2) not null default 0,
  monthly_debt_payment_azn numeric(12, 2) not null default 0,
  monthly_living_expenses_azn numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_households_owner on public.households(owner_user_id);
create index if not exists idx_households_city on public.households(city_id);

-- 3. Citizens table (family members + aging avatars + digital passport)
create table if not exists public.citizens (
  id text primary key,
  household_id text not null references public.households(id) on delete cascade,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  citizen_number text not null,
  name text not null,
  role text not null check (role in ('self', 'spouse', 'child', 'parent')),
  gender text not null check (gender in ('male', 'female')),
  birth_year integer not null check (birth_year between 1920 and 2040),
  birth_month integer not null check (birth_month between 1 and 12),
  skin_tone text not null default '#F1C2A0',
  hair_color text not null default '#1E293B',
  created_at timestamptz not null default now()
);

create index if not exists idx_citizens_household on public.citizens(household_id);
create index if not exists idx_citizens_owner on public.citizens(owner_user_id);

-- 4. Row Level Security (RLS)
alter table public.households enable row level security;
alter table public.citizens enable row level security;

create policy "households_select_own"
  on public.households for select
  using ((select auth.uid()) = owner_user_id);

create policy "households_insert_own"
  on public.households for insert
  with check ((select auth.uid()) = owner_user_id);

create policy "households_update_own"
  on public.households for update
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy "households_delete_own"
  on public.households for delete
  using ((select auth.uid()) = owner_user_id);

create policy "citizens_select_own"
  on public.citizens for select
  using ((select auth.uid()) = owner_user_id);

create policy "citizens_insert_own"
  on public.citizens for insert
  with check ((select auth.uid()) = owner_user_id);

create policy "citizens_update_own"
  on public.citizens for update
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy "citizens_delete_own"
  on public.citizens for delete
  using ((select auth.uid()) = owner_user_id);

-- 5. Anonymous Public Barometer RPC (aggregate stats only, zero personal data)
create or replace function public.get_national_barometer()
returns jsonb
language sql
security definer
as $$
  select jsonb_build_object(
    'total_households', (select count(*) from public.households),
    'total_citizens', (select count(*) from public.citizens),
    'renting_households', (select count(*) from public.households where is_renting = true),
    'total_monthly_rent_azn', coalesce((select sum(monthly_rent_azn) from public.households where is_renting = true), 0),
    'total_bank_debt_azn', coalesce((select sum(total_bank_debt_azn) from public.households), 0)
  );
$$;
