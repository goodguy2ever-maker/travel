-- Tourism Agency — Separated CRM Workspace, Tourvisor Sync, Deal Finance/Travelers & Geo Visitor Analytics
-- Migration: 202612210001_crm_and_visitor_analytics.sql

-- =============================================================================
-- 1. EXTEND STAFF USERS WITH CRM ACCESS & BRANCH SCOPING
-- =============================================================================
alter table public.users
  add column if not exists crm_enabled boolean not null default false,
  add column if not exists crm_role text not null default 'manager'
    check (crm_role in ('director', 'branch_head', 'manager', 'none')),
  add column if not exists branch_code text not null default 'all'
    check (branch_code in ('all', 'fergana', 'tashkent', 'andijan', 'namangan', 'kokand', 'jizzakh')),
  add column if not exists can_export_crm boolean not null default false;

-- Backfill existing admins & managers so current staff keep seamless access
update public.users u
set
  crm_enabled = case when ur.role in ('admin', 'manager') then true else false end,
  crm_role = case
    when ur.role = 'admin' then 'director'
    when ur.role = 'manager' then 'manager'
    else 'none'
  end,
  branch_code = case when ur.role = 'admin' then 'all' else 'tashkent' end,
  can_export_crm = case when ur.role = 'admin' then true else false end
from public.user_roles ur
where ur.user_id = u.id;

-- =============================================================================
-- 2. EXTEND REQUESTS FOR FULL DEAL / CRM PIPELINE & TOURVISOR SYNC
-- =============================================================================
alter table public.requests
  add column if not exists lead_source text not null default 'website_b2c'
    check (lead_source in ('website_b2c', 'website_b2b', 'tourvisor', 'telegram', 'instagram', 'phone', 'walk_in')),
  add column if not exists branch_code text not null default 'tashkent'
    check (branch_code in ('all', 'fergana', 'tashkent', 'andijan', 'namangan', 'kokand', 'jizzakh')),
  add column if not exists tourvisor_order_id text unique,
  add column if not exists tourvisor_payload jsonb,
  add column if not exists sale_price numeric(12,2) not null default 0 check (sale_price >= 0),
  add column if not exists cost_price numeric(12,2) not null default 0 check (cost_price >= 0),
  add column if not exists paid_amount numeric(12,2) not null default 0 check (paid_amount >= 0),
  add column if not exists currency text not null default 'USD',
  add column if not exists payment_method text
    check (payment_method is null or payment_method in ('ipak_yoli', 'cash', 'card', 'transfer', 'mixed')),
  add column if not exists departure_date date,
  add column if not exists next_follow_up_at timestamptz,
  add column if not exists contract_number text;

create index if not exists idx_requests_branch_status on public.requests(branch_code, status, created_at desc);
create index if not exists idx_requests_departure_date on public.requests(departure_date);
create index if not exists idx_requests_lead_source on public.requests(lead_source);

-- Keep public insert strict: public visitors cannot inject fake prices or tourvisor IDs
drop policy if exists "public_submit_requests" on public.requests;
create policy "public_submit_requests" on public.requests
for insert to anon, authenticated
with check (
  status = 'new'
  and assigned_to is null
  and sale_price = 0
  and cost_price = 0
  and paid_amount = 0
  and tourvisor_order_id is null
  and lead_source in ('website_b2c', 'website_b2b')
  and (
    tour_id is null
    or exists (
      select 1 from public.tours t where t.id = tour_id and t.status = 'published'
    )
  )
);

-- =============================================================================
-- 3. DEAL TRAVELERS & PASSPORT CONTROL
-- =============================================================================
create table if not exists public.deal_travelers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  full_name_latin text not null,
  passport_number text,
  birth_date date,
  passport_expires_at date,
  nationality text not null default 'UZ',
  created_at timestamptz not null default now()
);

create index if not exists idx_deal_travelers_request on public.deal_travelers(request_id);

alter table public.deal_travelers enable row level security;

create policy "crm_staff_read_travelers" on public.deal_travelers
for select to authenticated
using (
  exists (
    select 1 from public.users u
    join public.user_roles ur on ur.user_id = u.id
    where u.id = (select auth.uid())
      and u.is_active = true
      and u.crm_enabled = true
      and ur.role in ('admin', 'manager')
  )
);

create policy "crm_staff_manage_travelers" on public.deal_travelers
for all to authenticated
using (
  exists (
    select 1 from public.users u
    join public.user_roles ur on ur.user_id = u.id
    where u.id = (select auth.uid())
      and u.is_active = true
      and u.crm_enabled = true
      and ur.role in ('admin', 'manager')
  )
)
with check (
  exists (
    select 1 from public.users u
    join public.user_roles ur on ur.user_id = u.id
    where u.id = (select auth.uid())
      and u.is_active = true
      and u.crm_enabled = true
      and ur.role in ('admin', 'manager')
  )
);

-- =============================================================================
-- 4. PRIVATE CRM INTEGRATIONS TABLE (TOURVISOR API KEY, ADMIN-ONLY RLS)
-- =============================================================================
create table if not exists public.crm_integrations (
  key text primary key,
  config jsonb not null default '{}'::jsonb,
  updated_by uuid references public.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_crm_integrations_updated_at
before update on public.crm_integrations
for each row execute function public.set_updated_at();

alter table public.crm_integrations enable row level security;

create policy "admins_manage_crm_integrations" on public.crm_integrations
for all to authenticated
using (private.has_any_role(array['admin']::public.app_role[]))
with check (private.has_any_role(array['admin']::public.app_role[]));

-- =============================================================================
-- 5. PRIVACY-SAFE VISITOR GEO ANALYTICS (COUNTRY / REGION / CITY / LOCALE)
-- =============================================================================
create table if not exists public.visitor_events (
  id uuid primary key default gen_random_uuid(),
  country_code text not null default 'UNKNOWN',
  country_name text,
  region text,
  city text,
  locale text,
  path text not null,
  device_type text not null default 'desktop',
  referrer_host text,
  created_at timestamptz not null default now()
);

create index if not exists idx_visitor_events_created_at on public.visitor_events(created_at desc);
create index if not exists idx_visitor_events_country_region on public.visitor_events(country_code, region);

alter table public.visitor_events enable row level security;

create policy "staff_read_visitor_events" on public.visitor_events
for select to authenticated
using (private.is_staff());

create policy "public_insert_visitor_events" on public.visitor_events
for insert to anon, authenticated
with check (char_length(path) <= 300 and char_length(country_code) <= 16);

grant insert on public.visitor_events to anon, authenticated;
grant select on public.visitor_events to authenticated;
