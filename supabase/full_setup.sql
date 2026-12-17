-- Tourism Agency вЂ” Web Platform & Admin CMS
-- Migration 0001: Core Schema, Constraints, Indexes, and Business-Rule Triggers
-- Postgres 15+ / Supabase

create extension if not exists pgcrypto;

-- =============================================================================
-- ENUMS
-- =============================================================================
do $$ begin
  create type public.app_role as enum ('admin', 'manager', 'content_manager');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.locale_code as enum ('ru', 'uz', 'en');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tour_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.price_type as enum ('per_person', 'per_package');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.request_type as enum ('b2c_tour', 'b2c_custom', 'b2b_corporate');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.request_status as enum (
    'new',
    'contacted',
    'in_progress',
    'offer_sent',
    'confirmed',
    'rejected',
    'completed'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.review_status as enum ('pending', 'published', 'hidden');
exception when duplicate_object then null; end $$;

-- =============================================================================
-- HELPER TRIGGER FUNCTION FOR updated_at
-- =============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 1. USERS & 2. USER ROLES
-- =============================================================================
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  role public.app_role not null,
  assigned_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_roles_user_id on public.user_roles(user_id);
create index if not exists idx_user_roles_role on public.user_roles(role);

create trigger trg_user_roles_updated_at
before update on public.user_roles
for each row execute function public.set_updated_at();

-- =============================================================================
-- 6. DESTINATIONS & 7. DESTINATION TRANSLATIONS
-- =============================================================================
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  country_code text,
  image_url text,
  gallery_urls text[] not null default '{}',
  is_popular boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_destinations_popular_sort
  on public.destinations(is_published, is_popular, sort_order);

create trigger trg_destinations_updated_at
before update on public.destinations
for each row execute function public.set_updated_at();

create table if not exists public.destination_translations (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  locale public.locale_code not null,
  name text not null,
  short_description text,
  description text,
  popular_cities text[] not null default '{}',
  country_info jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  unique (destination_id, locale)
);

create index if not exists idx_dest_trans_dest_locale
  on public.destination_translations(destination_id, locale);

-- =============================================================================
-- 8. CATEGORIES & 9. CATEGORY TRANSLATIONS
-- =============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  icon text not null default 'compass',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_active_sort
  on public.categories(is_active, sort_order);

create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create table if not exists public.category_translations (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  locale public.locale_code not null,
  name text not null,
  description text,
  unique (category_id, locale)
);

create index if not exists idx_cat_trans_cat_locale
  on public.category_translations(category_id, locale);

-- =============================================================================
-- 3. TOURS, 4. TOUR TRANSLATIONS, 5. TOUR IMAGES
-- =============================================================================
create table if not exists public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  destination_id uuid references public.destinations(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  tour_type text not null default 'international', -- 'international' | 'domestic' | 'corporate'
  travel_type text not null default 'group', -- 'group' | 'individual' | 'family' | 'vip'
  base_price numeric(12,2) not null check (base_price >= 0),
  old_price numeric(12,2) check (old_price is null or old_price >= 0),
  currency text not null default 'USD',
  price_type public.price_type not null default 'per_person',
  days integer not null check (days > 0),
  nights integer not null check (nights >= 0),
  start_date date,
  end_date date,
  available_seats integer check (available_seats is null or available_seats >= 0),
  hotel_name text,
  hotel_category text,
  room_type text,
  meal_plan text,
  status public.tour_status not null default 'draft',
  is_featured boolean not null default false,
  is_special_offer boolean not null default false,
  sort_order integer not null default 0,
  popularity_score integer not null default 0,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tours_status_sort
  on public.tours(status, is_featured, is_special_offer, sort_order);
create index if not exists idx_tours_destination_id on public.tours(destination_id);
create index if not exists idx_tours_category_id on public.tours(category_id);
create index if not exists idx_tours_price on public.tours(base_price);
create index if not exists idx_tours_days on public.tours(days);
create index if not exists idx_tours_created_at on public.tours(created_at desc);

create trigger trg_tours_updated_at
before update on public.tours
for each row execute function public.set_updated_at();

create table if not exists public.tour_translations (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  locale public.locale_code not null,
  title text not null,
  city text,
  short_description text,
  full_description text,
  included_items text[] not null default '{}',
  excluded_items text[] not null default '{}',
  itinerary jsonb not null default '[]'::jsonb, -- [{ day, title, description }]
  additional_conditions text,
  seo_title text,
  seo_description text,
  unique (tour_id, locale)
);

create index if not exists idx_tour_trans_tour_locale
  on public.tour_translations(tour_id, locale);

create table if not exists public.tour_images (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  storage_path text,
  url text not null,
  is_main boolean not null default false,
  sort_order integer not null default 0,
  alt_ru text,
  alt_uz text,
  alt_en text,
  created_at timestamptz not null default now()
);

create index if not exists idx_tour_images_tour_order
  on public.tour_images(tour_id, is_main desc, sort_order asc);

-- =============================================================================
-- 11. CUSTOMERS & 10. REQUESTS & 12. REQUEST NOTES
-- =============================================================================
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  phone_normalized text not null unique,
  email text,
  first_contact_at timestamptz not null default now(),
  manager_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_phone_norm on public.customers(phone_normalized);
create index if not exists idx_customers_email on public.customers(email);

create trigger trg_customers_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

create sequence if not exists public.request_ref_seq start 1001;

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  request_type public.request_type not null default 'b2c_tour',
  tour_id uuid references public.tours(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  full_name text not null,
  phone text not null,
  email text,
  tourists_count integer not null default 1 check (tourists_count > 0 and tourists_count <= 500),
  preferred_date date,
  preferred_contact text default 'phone', -- 'phone' | 'telegram' | 'whatsapp' | 'email'
  comment text,
  -- B2B corporate fields
  company_name text,
  target_destination text,
  desired_dates_text text,
  -- Workflow fields
  status public.request_status not null default 'new',
  assigned_to uuid references public.users(id) on delete set null,
  locale public.locale_code not null default 'ru',
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_requests_status_created on public.requests(status, created_at desc);
create index if not exists idx_requests_customer_id on public.requests(customer_id);
create index if not exists idx_requests_tour_id on public.requests(tour_id);
create index if not exists idx_requests_assigned_to on public.requests(assigned_to);
create index if not exists idx_requests_created_at on public.requests(created_at desc);

create trigger trg_requests_updated_at
before update on public.requests
for each row execute function public.set_updated_at();

-- Business rule trigger on request insert:
-- 1) Generate unique reference_code
-- 2) Ensure archived/draft tours cannot receive new requests
-- 3) Auto-create or update customer card by normalized phone without overwriting history
create or replace function public.handle_new_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_norm_phone text;
  v_customer_id uuid;
  v_tour_status public.tour_status;
begin
  if new.reference_code is null or btrim(new.reference_code) = '' then
    new.reference_code := 'REQ-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.request_ref_seq')::text, 4, '0');
  end if;

  if new.tour_id is not null then
    select status into v_tour_status from public.tours where id = new.tour_id;
    if v_tour_status is null then
      raise exception 'Referenced tour does not exist';
    end if;
    if v_tour_status <> 'published' then
      raise exception 'Requests are only allowed for published tours';
    end if;
  end if;

  v_norm_phone := regexp_replace(coalesce(new.phone, ''), '[^0-9+]', '', 'g');
  if v_norm_phone = '' then
    v_norm_phone := btrim(new.phone);
  end if;

  insert into public.customers (full_name, phone, phone_normalized, email, first_contact_at)
  values (
    new.full_name,
    new.phone,
    v_norm_phone,
    nullif(btrim(coalesce(new.email, '')), ''),
    now()
  )
  on conflict (phone_normalized) do update
    set full_name = coalesce(nullif(btrim(excluded.full_name), ''), public.customers.full_name),
        phone = excluded.phone,
        email = coalesce(nullif(btrim(excluded.email), ''), public.customers.email),
        updated_at = now()
  returning id into v_customer_id;

  new.customer_id := v_customer_id;
  return new;
end;
$$;

create trigger trg_requests_before_insert
before insert on public.requests
for each row execute function public.handle_new_request();

create table if not exists public.request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  author_id uuid references public.users(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_request_notes_request_id
  on public.request_notes(request_id, created_at desc);

-- =============================================================================
-- 13. REVIEWS & 14. REVIEWS TRANSLATIONS
-- =============================================================================
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid references public.tours(id) on delete set null,
  author_name text not null,
  author_location text,
  rating integer not null default 5 check (rating between 1 and 5),
  avatar_url text,
  status public.review_status not null default 'pending',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_status_featured
  on public.reviews(status, is_featured, created_at desc);
create index if not exists idx_reviews_tour_id on public.reviews(tour_id);

create trigger trg_reviews_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

create table if not exists public.reviews_translations (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  locale public.locale_code not null,
  content text not null,
  trip_label text,
  unique (review_id, locale)
);

create index if not exists idx_reviews_trans_review_locale
  on public.reviews_translations(review_id, locale);

-- =============================================================================
-- 15. PAGES & 16. PAGE TRANSLATIONS
-- =============================================================================
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger trg_pages_updated_at
before update on public.pages
for each row execute function public.set_updated_at();

create table if not exists public.page_translations (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  locale public.locale_code not null,
  title text not null,
  subtitle text,
  content jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  unique (page_id, locale)
);

create index if not exists idx_page_trans_page_locale
  on public.page_translations(page_id, locale);

-- =============================================================================
-- 17. BANNERS
-- =============================================================================
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  image_url text not null,
  link_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  title_ru text,
  title_uz text,
  title_en text,
  subtitle_ru text,
  subtitle_uz text,
  subtitle_en text,
  cta_ru text,
  cta_uz text,
  cta_en text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_banners_active_sort on public.banners(is_active, sort_order);

create trigger trg_banners_updated_at
before update on public.banners
for each row execute function public.set_updated_at();

-- =============================================================================
-- 18. SITE SETTINGS
-- =============================================================================
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- =============================================================================
-- 19. ACTIVITY LOGS
-- =============================================================================
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);
create index if not exists idx_activity_logs_entity on public.activity_logs(entity_type, entity_id);
create index if not exists idx_activity_logs_actor on public.activity_logs(actor_id);


-- Tourism Agency вЂ” Web Platform & Admin CMS
-- Migration 0002: Private RBAC Helpers, Row Level Security (RLS), and Storage Policies

-- =============================================================================
-- PRIVATE SCHEMA FOR NON-EXPOSED SECURITY HELPERS
-- =============================================================================
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.current_staff_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select ur.role
  from public.user_roles ur
  join public.users u on u.id = ur.user_id
  where ur.user_id = (select auth.uid())
    and u.is_active = true
  limit 1;
$$;

revoke all on function private.current_staff_role() from public;
grant execute on function private.current_staff_role() to authenticated;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.current_staff_role() is not null;
$$;

revoke all on function private.is_staff() from public;
grant execute on function private.is_staff() to authenticated;

create or replace function private.has_any_role(allowed public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.current_staff_role() = any(allowed);
$$;

revoke all on function private.has_any_role(public.app_role[]) from public;
grant execute on function private.has_any_role(public.app_role[]) to authenticated;

-- =============================================================================
-- ENABLE RLS ON ALL 19 PUBLIC TABLES
-- =============================================================================
alter table public.users enable row level security;
alter table public.user_roles enable row level security;
alter table public.tours enable row level security;
alter table public.tour_translations enable row level security;
alter table public.tour_images enable row level security;
alter table public.destinations enable row level security;
alter table public.destination_translations enable row level security;
alter table public.categories enable row level security;
alter table public.category_translations enable row level security;
alter table public.requests enable row level security;
alter table public.customers enable row level security;
alter table public.request_notes enable row level security;
alter table public.reviews enable row level security;
alter table public.reviews_translations enable row level security;
alter table public.pages enable row level security;
alter table public.page_translations enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

-- =============================================================================
-- GRANTS FOR DATA API ROLES
-- =============================================================================
grant select on public.tours, public.tour_translations, public.tour_images,
  public.destinations, public.destination_translations,
  public.categories, public.category_translations,
  public.reviews, public.reviews_translations,
  public.pages, public.page_translations,
  public.banners, public.site_settings
to anon, authenticated;

grant insert on public.requests to anon, authenticated;

grant select, insert, update, delete on
  public.users, public.user_roles,
  public.tours, public.tour_translations, public.tour_images,
  public.destinations, public.destination_translations,
  public.categories, public.category_translations,
  public.requests, public.customers, public.request_notes,
  public.reviews, public.reviews_translations,
  public.pages, public.page_translations,
  public.banners, public.site_settings,
  public.activity_logs
to authenticated;

grant usage, select on sequence public.request_ref_seq to anon, authenticated;

-- =============================================================================
-- USERS & USER ROLES POLICIES
-- =============================================================================
create policy "staff_read_users" on public.users
for select to authenticated
using (private.is_staff() or (select auth.uid()) = id);

create policy "admin_insert_users" on public.users
for insert to authenticated
with check (private.has_any_role(array['admin']::public.app_role[]));

create policy "admin_update_users" on public.users
for update to authenticated
using (private.has_any_role(array['admin']::public.app_role[]))
with check (private.has_any_role(array['admin']::public.app_role[]));

create policy "admin_delete_users" on public.users
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "staff_read_roles" on public.user_roles
for select to authenticated
using (private.is_staff() or (select auth.uid()) = user_id);

create policy "admin_manage_roles_insert" on public.user_roles
for insert to authenticated
with check (private.has_any_role(array['admin']::public.app_role[]));

create policy "admin_manage_roles_update" on public.user_roles
for update to authenticated
using (private.has_any_role(array['admin']::public.app_role[]))
with check (private.has_any_role(array['admin']::public.app_role[]));

create policy "admin_manage_roles_delete" on public.user_roles
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

-- =============================================================================
-- TOURS, TRANSLATIONS, IMAGES POLICIES
-- =============================================================================
create policy "public_read_published_tours" on public.tours
for select to anon, authenticated
using (status = 'published' or private.is_staff());

create policy "content_staff_insert_tours" on public.tours
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_tours" on public.tours
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "admin_delete_tours" on public.tours
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "public_read_published_tour_translations" on public.tour_translations
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.tours t where t.id = tour_id and t.status = 'published'
  )
);

create policy "content_staff_manage_tour_translations_insert" on public.tour_translations
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_tour_translations_update" on public.tour_translations
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_tour_translations_delete" on public.tour_translations
for delete to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "public_read_published_tour_images" on public.tour_images
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.tours t where t.id = tour_id and t.status = 'published'
  )
);

create policy "content_staff_manage_tour_images_insert" on public.tour_images
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_tour_images_update" on public.tour_images
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_tour_images_delete" on public.tour_images
for delete to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

-- =============================================================================
-- DESTINATIONS & CATEGORIES POLICIES
-- =============================================================================
create policy "public_read_destinations" on public.destinations
for select to anon, authenticated
using (is_published = true or private.is_staff());

create policy "content_staff_insert_destinations" on public.destinations
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_destinations" on public.destinations
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "admin_delete_destinations" on public.destinations
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "public_read_dest_translations" on public.destination_translations
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.destinations d where d.id = destination_id and d.is_published = true
  )
);

create policy "content_staff_insert_dest_trans" on public.destination_translations
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_dest_trans" on public.destination_translations
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_delete_dest_trans" on public.destination_translations
for delete to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "public_read_categories" on public.categories
for select to anon, authenticated
using (is_active = true or private.is_staff());

create policy "content_staff_insert_categories" on public.categories
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_categories" on public.categories
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "admin_delete_categories" on public.categories
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "public_read_cat_translations" on public.category_translations
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.categories c where c.id = category_id and c.is_active = true
  )
);

create policy "content_staff_insert_cat_trans" on public.category_translations
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_cat_trans" on public.category_translations
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_delete_cat_trans" on public.category_translations
for delete to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

-- =============================================================================
-- REQUESTS, CUSTOMERS & REQUEST NOTES POLICIES (STRICT PII PROTECTION)
-- =============================================================================
create policy "public_submit_requests" on public.requests
for insert to anon, authenticated
with check (
  status = 'new'
  and assigned_to is null
  and (
    tour_id is null
    or exists (
      select 1 from public.tours t where t.id = tour_id and t.status = 'published'
    )
  )
);

create policy "managers_admins_read_requests" on public.requests
for select to authenticated
using (private.has_any_role(array['admin', 'manager']::public.app_role[]));

create policy "managers_admins_update_requests" on public.requests
for update to authenticated
using (private.has_any_role(array['admin', 'manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'manager']::public.app_role[]));

create policy "admin_delete_requests" on public.requests
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "managers_admins_read_customers" on public.customers
for select to authenticated
using (private.has_any_role(array['admin', 'manager']::public.app_role[]));

create policy "managers_admins_update_customers" on public.customers
for update to authenticated
using (private.has_any_role(array['admin', 'manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'manager']::public.app_role[]));

create policy "admin_delete_customers" on public.customers
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "managers_admins_read_notes" on public.request_notes
for select to authenticated
using (private.has_any_role(array['admin', 'manager']::public.app_role[]));

create policy "managers_admins_insert_notes" on public.request_notes
for insert to authenticated
with check (
  private.has_any_role(array['admin', 'manager']::public.app_role[])
  and author_id = (select auth.uid())
);

create policy "admin_delete_notes" on public.request_notes
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

-- =============================================================================
-- REVIEWS, PAGES, BANNERS, SITE SETTINGS, ACTIVITY LOGS
-- =============================================================================
create policy "public_read_published_reviews" on public.reviews
for select to anon, authenticated
using (status = 'published' or private.is_staff());

create policy "content_staff_insert_reviews" on public.reviews
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_reviews" on public.reviews
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "admin_delete_reviews" on public.reviews
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "public_read_review_translations" on public.reviews_translations
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.reviews r where r.id = review_id and r.status = 'published'
  )
);

create policy "content_staff_manage_review_trans_insert" on public.reviews_translations
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_review_trans_update" on public.reviews_translations
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_review_trans_delete" on public.reviews_translations
for delete to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "public_read_pages" on public.pages
for select to anon, authenticated
using (is_published = true or private.is_staff());

create policy "content_staff_manage_pages_insert" on public.pages
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_pages_update" on public.pages
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "public_read_page_translations" on public.page_translations
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.pages p where p.id = page_id and p.is_published = true
  )
);

create policy "content_staff_manage_page_trans_insert" on public.page_translations
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_page_trans_update" on public.page_translations
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "public_read_banners" on public.banners
for select to anon, authenticated
using (is_active = true or private.is_staff());

create policy "content_staff_manage_banners_insert" on public.banners
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_manage_banners_update" on public.banners
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "admin_delete_banners" on public.banners
for delete to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "public_read_site_settings" on public.site_settings
for select to anon, authenticated
using (true);

create policy "admin_insert_site_settings" on public.site_settings
for insert to authenticated
with check (private.has_any_role(array['admin']::public.app_role[]));

create policy "admin_update_site_settings" on public.site_settings
for update to authenticated
using (private.has_any_role(array['admin']::public.app_role[]))
with check (private.has_any_role(array['admin']::public.app_role[]));

create policy "admin_read_activity_logs" on public.activity_logs
for select to authenticated
using (private.has_any_role(array['admin']::public.app_role[]));

create policy "staff_insert_activity_logs" on public.activity_logs
for insert to authenticated
with check (private.is_staff() and actor_id = (select auth.uid()));

-- =============================================================================
-- SUPABASE STORAGE BUCKET FOR MEDIA
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tour-media',
  'tour-media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

-- Public read + Staff INSERT/SELECT/UPDATE/DELETE (all three needed for upsert)
create policy "public_read_tour_media" on storage.objects
for select to anon, authenticated
using (bucket_id = 'tour-media');

create policy "staff_insert_tour_media" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'tour-media'
  and private.has_any_role(array['admin', 'content_manager']::public.app_role[])
);

create policy "staff_update_tour_media" on storage.objects
for update to authenticated
using (
  bucket_id = 'tour-media'
  and private.has_any_role(array['admin', 'content_manager']::public.app_role[])
)
with check (
  bucket_id = 'tour-media'
  and private.has_any_role(array['admin', 'content_manager']::public.app_role[])
);

create policy "staff_delete_tour_media" on storage.objects
for delete to authenticated
using (
  bucket_id = 'tour-media'
  and private.has_any_role(array['admin', 'content_manager']::public.app_role[])
);


-- Additive Migration 0003: SKR-style group sizes, single supplement & multi-date tour departures

alter table public.tours
  add column if not exists min_group_size integer not null default 2,
  add column if not exists max_group_size integer not null default 12,
  add column if not exists single_supplement numeric(12,2);

create table if not exists public.tour_departures (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  price numeric(12,2) not null check (price >= 0),
  seats_left integer not null default 8 check (seats_left >= 0),
  status text not null default 'guaranteed', -- 'guaranteed' | 'available' | 'limited'
  guide_name text,
  created_at timestamptz not null default now()
);

create index if not exists idx_tour_departures_tour_date
  on public.tour_departures(tour_id, start_date asc);

alter table public.tour_departures enable row level security;

grant select on public.tour_departures to anon, authenticated;
grant select, insert, update, delete on public.tour_departures to authenticated;

create policy "public_read_published_tour_departures" on public.tour_departures
for select to anon, authenticated
using (
  private.is_staff() or exists (
    select 1 from public.tours t where t.id = tour_id and t.status = 'published'
  )
);

create policy "content_staff_insert_tour_departures" on public.tour_departures
for insert to authenticated
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_update_tour_departures" on public.tour_departures
for update to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]))
with check (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));

create policy "content_staff_delete_tour_departures" on public.tour_departures
for delete to authenticated
using (private.has_any_role(array['admin', 'content_manager']::public.app_role[]));


-- Serverless fixed-window rate limiting backed by PostgreSQL
CREATE TABLE IF NOT EXISTS public.request_rate_limits (
  bucket_key text PRIMARY KEY,
  hits integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.request_rate_limits ENABLE ROW LEVEL SECURITY;

-- No direct table policies: access is mediated strictly through consume_request_rate_limit()
CREATE OR REPLACE FUNCTION public.consume_request_rate_limit(
  p_key text,
  p_limit integer DEFAULT 6,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_rec public.request_rate_limits%ROWTYPE;
  v_elapsed integer;
BEGIN
  -- Opportunistic cleanup of expired buckets (> 1 hour old)
  DELETE FROM public.request_rate_limits
  WHERE window_start < v_now - interval '1 hour';

  INSERT INTO public.request_rate_limits (bucket_key, hits, window_start)
  VALUES (p_key, 1, v_now)
  ON CONFLICT (bucket_key) DO UPDATE
  SET
    hits = CASE
      WHEN public.request_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now THEN 1
      ELSE public.request_rate_limits.hits + 1
    END,
    window_start = CASE
      WHEN public.request_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now THEN v_now
      ELSE public.request_rate_limits.window_start
    END
  RETURNING * INTO v_rec;

  IF v_rec.hits > p_limit THEN
    v_elapsed := GREATEST(0, floor(extract(epoch FROM (v_now - v_rec.window_start)))::integer);
    RETURN QUERY SELECT false, GREATEST(1, p_window_seconds - v_elapsed);
  ELSE
    RETURN QUERY SELECT true, 0;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_request_rate_limit(text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_request_rate_limit(text, integer, integer) TO anon, authenticated, service_role;


-- Dilrabo Travel (booking.dilrabo.com) вЂ” Seed Data (Trilingual: RU / UZ Latin / EN)
-- Auto-synced from dilrabo-real-data.ts & demo-store.ts. Safe to re-run (ON CONFLICT).

-- =============================================================================
-- CATEGORIES
-- =============================================================================
insert into public.categories (id, slug, icon, sort_order, is_active) values
  ('11111111-1111-4111-8111-111111111101', 'beach-holidays', 'umbrella-beach', 1, true),
  ('11111111-1111-4111-8111-111111111102', 'family-travel', 'users', 2, true),
  ('11111111-1111-4111-8111-111111111103', 'adventure', 'mountain', 3, true),
  ('11111111-1111-4111-8111-111111111104', 'cultural-tours', 'landmark', 4, true),
  ('11111111-1111-4111-8111-111111111105', 'luxury-travel', 'crown', 5, true),
  ('11111111-1111-4111-8111-111111111106', 'business-travel', 'briefcase', 6, true),
  ('11111111-1111-4111-8111-111111111107', 'weekend-tours', 'calendar-days', 7, true)
on conflict (slug) do update set icon = excluded.icon, sort_order = excluded.sort_order, is_active = excluded.is_active;

insert into public.category_translations (category_id, locale, name, description) values
  ('11111111-1111-4111-8111-111111111101', 'ru', 'РџР»СЏР¶РЅС‹Р№ РѕС‚РґС‹С…', 'Р›СѓС‡С€РёРµ РєСѓСЂРѕСЂС‚С‹ Сѓ С‚С‘РїР»РѕРіРѕ РјРѕСЂСЏ'),
  ('11111111-1111-4111-8111-111111111101', 'uz', 'Sohil dam olishi', 'Iliq dengiz bo''yidagi kurortlar'),
  ('11111111-1111-4111-8111-111111111101', 'en', 'Beach Holidays', 'Handpicked seaside resorts'),
  ('11111111-1111-4111-8111-111111111102', 'ru', 'РЎРµРјРµР№РЅС‹Рµ С‚СѓСЂС‹', 'РљРѕРјС„РѕСЂС‚РЅС‹Рµ РїСЂРѕРіСЂР°РјРјС‹ РґР»СЏ СЃРµРјРµР№ СЃ РґРµС‚СЊРјРё'),
  ('11111111-1111-4111-8111-111111111102', 'uz', 'Oilaviy sayohatlar', 'Bolalar bilan qulay dam olish'),
  ('11111111-1111-4111-8111-111111111102', 'en', 'Family Travel', 'Thoughtful itineraries for all ages'),
  ('11111111-1111-4111-8111-111111111103', 'ru', 'РџСЂРёРєР»СЋС‡РµРЅРёСЏ', 'Р“РѕСЂС‹, СЃР°С„Р°СЂРё Рё Р°РєС‚РёРІРЅС‹Рµ РјР°СЂС€СЂСѓС‚С‹'),
  ('11111111-1111-4111-8111-111111111103', 'uz', 'Sarguzashtlar', 'Tog''lar, safari va faol yo''nalishlar'),
  ('11111111-1111-4111-8111-111111111103', 'en', 'Adventure', 'Mountains, safaris, and active expeditions'),
  ('11111111-1111-4111-8111-111111111104', 'ru', 'РљСѓР»СЊС‚СѓСЂРЅС‹Рµ С‚СѓСЂС‹', 'РќР°СЃР»РµРґРёРµ, Р°СЂС…РёС‚РµРєС‚СѓСЂР° Рё РіР°СЃС‚СЂРѕРЅРѕРјРёСЏ'),
  ('11111111-1111-4111-8111-111111111104', 'uz', 'Madaniy turlar', 'Tarixiy meros va me''morchilik'),
  ('11111111-1111-4111-8111-111111111104', 'en', 'Cultural Tours', 'Heritage cities and curated routes'),
  ('11111111-1111-4111-8111-111111111105', 'ru', 'Luxury-С‚СѓСЂС‹', 'РџСЂРµРјРёР°Р»СЊРЅС‹Рµ РІРёР»Р»С‹ Рё РєРѕРЅСЃСЊРµСЂР¶'),
  ('11111111-1111-4111-8111-111111111105', 'uz', 'Luxury sayohatlar', 'Premium villalar va konsyerj'),
  ('11111111-1111-4111-8111-111111111105', 'en', 'Luxury Travel', 'Private villas and bespoke concierge'),
  ('11111111-1111-4111-8111-111111111106', 'ru', 'Р”РµР»РѕРІРѕР№ С‚СѓСЂРёР·Рј', 'РљРѕСЂРїРѕСЂР°С‚РёРІРЅС‹Рµ РІС‹РµР·РґС‹ Рё MICE'),
  ('11111111-1111-4111-8111-111111111106', 'uz', 'Biznes sayohatlar', 'Korporativ safarlar va MICE'),
  ('11111111-1111-4111-8111-111111111106', 'en', 'Business Travel', 'Corporate retreats and MICE'),
  ('11111111-1111-4111-8111-111111111107', 'ru', 'РўСѓСЂС‹ РІС‹С…РѕРґРЅРѕРіРѕ РґРЅСЏ', 'РљРѕСЂРѕС‚РєРёРµ РїРѕРµР·РґРєРё РЅР° 2вЂ“4 РґРЅСЏ'),
  ('11111111-1111-4111-8111-111111111107', 'uz', 'Dam olish kunlari turlari', '2вЂ“4 kunlik qisqa sayohatlar'),
  ('11111111-1111-4111-8111-111111111107', 'en', 'Weekend Tours', 'Effortless 2вЂ“4 day escapes')
on conflict (category_id, locale) do update set name = excluded.name, description = excluded.description;

-- =============================================================================
-- DESTINATIONS (20 countries)
-- =============================================================================
insert into public.destinations (id, slug, country_code, image_url, gallery_urls, is_popular, is_published, sort_order) values
  ('22222222-2222-4222-8222-222222222201', 'turkey', 'TR', 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=80','https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1400&q=80'], true, true, 1),
  ('22222222-2222-4222-8222-222222222202', 'uae', 'AE', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80','https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1400&q=80'], true, true, 2),
  ('22222222-2222-4222-8222-222222222203', 'uzbekistan', 'UZ', 'https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80'], true, true, 3),
  ('22222222-2222-4222-8222-222222222204', 'maldives', 'MV', 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80'], true, true, 4),
  ('22222222-2222-4222-8222-222222222205', 'thailand', 'TH', 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80'], true, true, 5),
  ('22222222-2222-4222-8222-222222222206', 'egypt', 'EG', 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1400&q=80'], true, true, 6),
  ('22222222-2222-4222-8222-222222222207', 'georgia', 'GE', 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1400&q=80'], true, true, 7),
  ('22222222-2222-4222-8222-222222222208', 'azerbaijan', 'AZ', 'https://images.unsplash.com/photo-1596306499398-8d88944a5ec4?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1596306499398-8d88944a5ec4?auto=format&fit=crop&w=1400&q=80'], false, true, 8),
  ('22222222-2222-4222-8222-222222222209', 'saudi-arabia', 'SA', 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1400&q=80'], false, true, 9),
  ('22222222-2222-4222-8222-222222222210', 'qatar', 'QA', 'https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1400&q=80'], false, true, 10),
  ('22222222-2222-4222-8222-222222222211', 'malaysia', 'MY', 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80'], false, true, 11),
  ('22222222-2222-4222-8222-222222222212', 'indonesia', 'ID', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80'], false, true, 12),
  ('22222222-2222-4222-8222-222222222213', 'vietnam', 'VN', 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80'], false, true, 13),
  ('22222222-2222-4222-8222-222222222214', 'italy', 'IT', 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1400&q=80'], false, true, 14),
  ('22222222-2222-4222-8222-222222222215', 'france', 'FR', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80'], false, true, 15),
  ('22222222-2222-4222-8222-222222222216', 'switzerland', 'CH', 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80'], false, true, 16),
  ('22222222-2222-4222-8222-222222222217', 'spain', 'ES', 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80'], false, true, 17),
  ('22222222-2222-4222-8222-222222222218', 'japan', 'JP', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80'], false, true, 18),
  ('22222222-2222-4222-8222-222222222219', 'south-korea', 'KR', 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=80'], false, true, 19),
  ('22222222-2222-4222-8222-222222222220', 'kazakhstan', 'KZ', 'https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1400&q=80'], false, true, 20)
on conflict (slug) do update set country_code = excluded.country_code, image_url = excluded.image_url, gallery_urls = excluded.gallery_urls, is_popular = excluded.is_popular, is_published = excluded.is_published, sort_order = excluded.sort_order;

insert into public.destination_translations (destination_id, locale, name, short_description, description, popular_cities, country_info, seo_title, seo_description) values
  ('22222222-2222-4222-8222-222222222201', 'ru', 'РўСѓСЂС†РёСЏ', 'РЎСЂРµРґРёР·РµРјРЅРѕРјРѕСЂСЃРєРёРµ РєСѓСЂРѕСЂС‚С‹, РЎС‚Р°РјР±СѓР» Рё РљР°РїРїР°РґРѕРєРёСЏ', 'РћС‚ РёР·С‹СЃРєР°РЅРЅС‹С… РѕС‚РµР»РµР№ РђРЅС‚Р°Р»СЊРё Рё Р‘РѕРґСЂСѓРјР° РґРѕ СѓС‚СЂРµРЅРЅРёС… РїРѕР»С‘С‚РѕРІ РЅР° РІРѕР·РґСѓС€РЅС‹С… С€Р°СЂР°С… РІ РљР°РїРїР°РґРѕРєРёРё Рё РёСЃС‚РѕСЂРёС‡РµСЃРєРѕРіРѕ РЎС‚Р°РјР±СѓР»Р°.', array['РђРЅС‚Р°Р»СЊСЏ','РЎС‚Р°РјР±СѓР»','Р‘РѕРґСЂСѓРј','РљР°РїРїР°РґРѕРєРёСЏ'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 90 РґРЅРµР№","flight":"~4 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РђРїСЂРµР»СЊ вЂ” РќРѕСЏР±СЂСЊ"}'::jsonb, 'РўСѓСЂС‹ РІ РўСѓСЂС†РёСЋ РёР· РўР°С€РєРµРЅС‚Р°', 'РџРѕРґР±РѕСЂ РїСЂРµРјРёР°Р»СЊРЅС‹С… С‚СѓСЂРѕРІ РІ РўСѓСЂС†РёСЋ: РЎС‚Р°РјР±СѓР», РђРЅС‚Р°Р»СЊСЏ, Р‘РѕРґСЂСѓРј Рё РљР°РїРїР°РґРѕРєРёСЏ.'),
  ('22222222-2222-4222-8222-222222222201', 'uz', 'Turkiya', 'O''rta yer dengizi kurortlari, Istanbul va Kapadokya', 'Antaliya va Bodrumning nufuzli mehmonxonalaridan tortib, Kapadokyada havo sharlari parvozi va tarixiy Istanbulgacha.', array['Antaliya','Istanbul','Bodrum','Kapadokya'], '{"visa":"90 kungacha vizasiz","flight":"Toshkentdan ~4 soat 30 daqiqa","season":"Aprel вЂ” Noyabr"}'::jsonb, 'Turkiyaga turlar вЂ” Dilrabo Travel', 'Istanbul, Antaliya, Bodrum va Kapadokyaga premium turlar.'),
  ('22222222-2222-4222-8222-222222222201', 'en', 'Turkey', 'Mediterranean resorts, Istanbul & Cappadocia', 'From Riviera retreats in Antalya and Bodrum to sunrise hot-air balloons over Cappadocia and timeless Istanbul.', array['Antalya','Istanbul','Bodrum','Cappadocia'], '{"visa":"Visa-free up to 90 days","flight":"~4h 30m from Tashkent","season":"April вЂ” November"}'::jsonb, 'Turkey Tours & Packages', 'Curated Turkey holidays covering Istanbul, Antalya, Bodrum, and Cappadocia.'),
  ('22222222-2222-4222-8222-222222222202', 'ru', 'РћРђР­', 'Р”СѓР±Р°Р№, РђР±Сѓ-Р”Р°Р±Рё Рё РєСѓСЂРѕСЂС‚С‹ РџРµСЂСЃРёРґСЃРєРѕРіРѕ Р·Р°Р»РёРІР°', 'РЈР»СЊС‚СЂР°СЃРѕРІСЂРµРјРµРЅРЅР°СЏ Р°СЂС…РёС‚РµРєС‚СѓСЂР°, Р±РµР·СѓРїСЂРµС‡РЅС‹Р№ СЃРµСЂРІРёСЃ, РїСѓСЃС‚С‹РЅРЅС‹Рµ СЂРµР·РѕСЂС‚С‹ Рё РїРµСЂРІРѕРєР»Р°СЃСЃРЅС‹Р№ С€РѕРїРёРЅРі РєСЂСѓРіР»С‹Р№ РіРѕРґ.', array['Р”СѓР±Р°Р№','РђР±Сѓ-Р”Р°Р±Рё','Р Р°СЃ-СЌР»СЊ-РҐР°Р№РјР°'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 30 РґРЅРµР№","flight":"~3 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РћРєС‚СЏР±СЂСЊ вЂ” РњР°Р№"}'::jsonb, 'РўСѓСЂС‹ РІ РћРђР­ Рё Р”СѓР±Р°Р№', 'РћС‚РґС‹С… Рё РґРµР»РѕРІС‹Рµ РїРѕРµР·РґРєРё РІ Р”СѓР±Р°Р№ Рё РђР±Сѓ-Р”Р°Р±Рё.'),
  ('22222222-2222-4222-8222-222222222202', 'uz', 'BAA', 'Dubay, Abu-Dabi va Fors ko''rfazi kurortlari', 'Zamonaviy arxitektura, yuqori darajadagi xizmat, cho''l resortlari va yil bo''yi qulay dam olish.', array['Dubay','Abu-Dabi','Ras-al-Xayma'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~3 soat 30 daqiqa","season":"Oktyabr вЂ” May"}'::jsonb, 'BAA va Dubayga turlar', 'Dubay va Abu-Dabiga dam olish hamda biznes safarlari.'),
  ('22222222-2222-4222-8222-222222222202', 'en', 'UAE', 'Dubai, Abu Dhabi & Arabian Gulf resorts', 'Iconic skylines, desert sanctuaries, Michelin dining, and effortless winter sunshine.', array['Dubai','Abu Dhabi','Ras Al Khaimah'], '{"visa":"Visa-free up to 30 days","flight":"~3h 30m from Tashkent","season":"October вЂ” May"}'::jsonb, 'UAE & Dubai Luxury Tours', 'Private and family journeys to Dubai and Abu Dhabi.'),
  ('22222222-2222-4222-8222-222222222203', 'ru', 'РЈР·Р±РµРєРёСЃС‚Р°РЅ', 'Р–РµРјС‡СѓР¶РёРЅС‹ РЁС‘Р»РєРѕРІРѕРіРѕ РїСѓС‚Рё Рё РіРѕСЂРЅС‹Рµ РєСѓСЂРѕСЂС‚С‹', 'РђРІС‚РѕСЂСЃРєРёРµ РєСѓР»СЊС‚СѓСЂРЅС‹Рµ РјР°СЂС€СЂСѓС‚С‹ РїРѕ РЎР°РјР°СЂРєР°РЅРґСѓ, Р‘СѓС…Р°СЂРµ, РҐРёРІРµ Рё СѓРёРєРµРЅРґС‹ РІ РіРѕСЂР°С… Р§РёРјРіР°РЅР° Рё РђРјРёСЂСЃРѕСЏ.', array['РЎР°РјР°СЂРєР°РЅРґ','Р‘СѓС…Р°СЂР°','РҐРёРІР°','РђРјРёСЂСЃРѕР№'], '{"visa":"Р’РЅСѓС‚СЂРµРЅРЅРёР№ С‚СѓСЂРёР·Рј","flight":"РЎРєРѕСЂРѕСЃС‚РЅРѕР№ РїРѕРµР·Рґ Afrosiyob","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ', 'РђРІС‚РѕСЂСЃРєРёРµ С‚СѓСЂС‹ РІ РЎР°РјР°СЂРєР°РЅРґ, Р‘СѓС…Р°СЂСѓ, РҐРёРІСѓ Рё РіРѕСЂРЅС‹Рµ СѓРёРєРµРЅРґС‹.'),
  ('22222222-2222-4222-8222-222222222203', 'uz', 'O''zbekiston', 'Ipak yo''li durdonalari va tog'' kurortlari', 'Samarqand, Buxoro, Xiva bo''ylab mualliflik madaniy turlari hamda Amirsoy tog'' dam olish dasturlari.', array['Samarqand','Buxoro','Xiva','Amirsoy'], '{"visa":"Ichki turizm","flight":"Afrosiyob tezyurar poyezdi","season":"Yil bo''yi"}'::jsonb, 'O''zbekiston bo''ylab turlar', 'Samarqand, Buxoro, Xiva va Amirsoyga eksklyuziv turlar.'),
  ('22222222-2222-4222-8222-222222222203', 'en', 'Uzbekistan', 'Silk Road heritage & alpine escapes', 'Bespoke heritage expeditions through Samarkand, Bukhara, and Khiva alongside Amirsoy mountain retreats.', array['Samarkand','Bukhara','Khiva','Amirsoy'], '{"visa":"Domestic & inbound","flight":"High-speed Afrosiyob rail","season":"Year-round"}'::jsonb, 'Uzbekistan Silk Road Tours', 'Curated cultural & luxury tours across Samarkand, Bukhara, and Khiva.'),
  ('22222222-2222-4222-8222-222222222204', 'ru', 'РњР°Р»СЊРґРёРІС‹', 'РЈРµРґРёРЅС‘РЅРЅС‹Рµ РІРѕРґРЅС‹Рµ РІРёР»Р»С‹ РІ РРЅРґРёР№СЃРєРѕРј РѕРєРµР°РЅРµ', 'Р‘РµР»РѕСЃРЅРµР¶РЅС‹Рµ Р°С‚РѕР»Р»С‹, РєСЂРёСЃС‚Р°Р»СЊРЅС‹Рµ Р»Р°РіСѓРЅС‹, РїСЂРёРІР°С‚РЅС‹Рµ СѓР¶РёРЅС‹ Рё Р±РµР·СѓРїСЂРµС‡РЅС‹Р№ СЃРµСЂРІРёСЃ РґР»СЏ СЂРѕРјР°РЅС‚РёС‡РµСЃРєРѕРіРѕ Рё СЃРµРјРµР№РЅРѕРіРѕ РѕС‚РґС‹С…Р°.', array['РњР°Р»Рµ','Р‘Р°Р° РђС‚РѕР»Р»','РђСЂРё РђС‚РѕР»Р»'], '{"visa":"Р’РёР·Р° РїРѕ РїСЂРёР»С‘С‚Рµ Р±РµСЃРїР»Р°С‚РЅРѕ","flight":"РЎС‚С‹РєРѕРІРѕС‡РЅС‹Р№ СЂРµР№СЃ ~8 С‡","season":"РќРѕСЏР±СЂСЊ вЂ” РђРїСЂРµР»СЊ"}'::jsonb, 'РўСѓСЂС‹ РЅР° РњР°Р»СЊРґРёРІС‹', 'РџСЂРµРјРёР°Р»СЊРЅС‹Рµ РІРѕРґРЅС‹Рµ РІРёР»Р»С‹ Рё РєСѓСЂРѕСЂС‚С‹ РЅР° РњР°Р»СЊРґРёРІР°С….'),
  ('22222222-2222-4222-8222-222222222204', 'uz', 'Maldiv orollari', 'Hind okeanidagi sokin suv usti villalari', 'Oppoq atollar, tiniq lagunalar, shaxsiy kechki ovqatlar va romantik hamda oilaviy hordiq.', array['Male','Baa Atolli','Ari Atolli'], '{"visa":"Kelishda bepul viza","flight":"Qulay reys ~8 soat","season":"Noyabr вЂ” Aprel"}'::jsonb, 'Maldiv orollariga turlar', 'Maldiv orollaridagi eng sara suv usti villalari.'),
  ('22222222-2222-4222-8222-222222222204', 'en', 'Maldives', 'Secluded overwater villas in the Indian Ocean', 'Turquoise lagoons, private reefs, and effortless barefoot luxury.', array['Male','Baa Atoll','Ari Atoll'], '{"visa":"Free visa on arrival","flight":"~8h connecting flight","season":"November вЂ” April"}'::jsonb, 'Maldives Luxury Escapes', 'Tailor-made overwater villa packages in the Maldives.'),
  ('22222222-2222-4222-8222-222222222205', 'ru', 'РўР°РёР»Р°РЅРґ', 'РўСЂРѕРїРёС‡РµСЃРєРёРµ РѕСЃС‚СЂРѕРІР° РџС…СѓРєРµС‚, РЎР°РјСѓРё Рё Р‘Р°РЅРіРєРѕРє', 'Р­РєР·РѕС‚РёС‡РµСЃРєР°СЏ РїСЂРёСЂРѕРґР°, SPA-СЂРёС‚СѓР°Р»С‹, Р¶РёРІРѕРїРёСЃРЅС‹Рµ Р±СѓС…С‚С‹ Рё РіР°СЃС‚СЂРѕРЅРѕРјРёС‡РµСЃРєРёРµ РѕС‚РєСЂС‹С‚РёСЏ.', array['РџС…СѓРєРµС‚','РЎР°РјСѓРё','Р‘Р°РЅРіРєРѕРє','РљСЂР°Р±Рё'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 60 РґРЅРµР№","flight":"~6 С‡ 40 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РќРѕСЏР±СЂСЊ вЂ” РњР°СЂС‚"}'::jsonb, 'РўСѓСЂС‹ РІ РўР°РёР»Р°РЅРґ', 'РџР»СЏР¶РЅС‹Р№ РѕС‚РґС‹С… РЅР° РџС…СѓРєРµС‚Рµ Рё РЎР°РјСѓРё СЃ РєРѕРјС„РѕСЂС‚РЅС‹Рј РїРµСЂРµР»С‘С‚РѕРј.'),
  ('22222222-2222-4222-8222-222222222205', 'uz', 'Tailand', 'Pxuket, Samui va Bangkokning tropik orollari', 'Ekzotik tabiat, SPA marosimlari, go''zal ko''rfazlar va gastronomik kashfiyotlar.', array['Pxuket','Samui','Bangkok','Krabi'], '{"visa":"60 kungacha vizasiz","flight":"Toshkentdan ~6 soat 40 daqiqa","season":"Noyabr вЂ” Mart"}'::jsonb, 'Tailandga turlar', 'Pxuket va Samuida unutilmas tropik dam olish.'),
  ('22222222-2222-4222-8222-222222222205', 'en', 'Thailand', 'Tropical islands of Phuket, Samui & Bangkok', 'Emerald limestone bays, holistic wellness retreats, and vibrant street-to-fine dining.', array['Phuket','Koh Samui','Bangkok','Krabi'], '{"visa":"Visa-free up to 60 days","flight":"~6h 40m from Tashkent","season":"November вЂ” March"}'::jsonb, 'Thailand Island & City Tours', 'Curated Phuket, Samui, and Bangkok travel packages.'),
  ('22222222-2222-4222-8222-222222222206', 'ru', 'Р•РіРёРїРµС‚', 'РЁР°СЂРј-СЌР»СЊ-РЁРµР№С…, РҐСѓСЂРіР°РґР° Рё РґСЂРµРІРЅРёРµ РїРёСЂР°РјРёРґС‹ Р“РёР·С‹', 'РљСЂР°СЃРЅРѕРµ РјРѕСЂРµ СЃ РєРѕСЂР°Р»Р»РѕРІС‹РјРё СЂРёС„Р°РјРё, РєСѓСЂРѕСЂС‚С‹ All Inclusive Рё РєСЂСѓРёР·С‹ РїРѕ РќРёР»Сѓ.', array['РЁР°СЂРј-СЌР»СЊ-РЁРµР№С…','РҐСѓСЂРіР°РґР°','РљР°РёСЂ','Р›СѓРєСЃРѕСЂ'], '{"visa":"РЎРёРЅР°Р№СЃРєРёР№ С€С‚Р°РјРї / РІРёР·Р° РїРѕ РїСЂРёР»С‘С‚Рµ","flight":"~5 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІ Р•РіРёРїРµС‚ вЂ” РЁР°СЂРј-СЌР»СЊ-РЁРµР№С… Рё РҐСѓСЂРіР°РґР°', 'РЎРµРјРµР№РЅС‹Р№ Рё РїР»СЏР¶РЅС‹Р№ РѕС‚РґС‹С… РІ Р•РіРёРїС‚Рµ СЃ РїСЂСЏРјС‹РјРё СЂРµР№СЃР°РјРё.'),
  ('22222222-2222-4222-8222-222222222206', 'uz', 'Misr', 'Sharm-el-Sheyx, Xurgada va qadimiy Giza ehromlari', 'Marjon riflariga boy Qizil dengiz, All Inclusive kurortlar va Nil daryosi bo''ylab sayohatlar.', array['Sharm-el-Sheyx','Xurgada','Qohira','Luksor'], '{"visa":"Kelishda viza / Sinay muhri","flight":"Toshkentdan ~5 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Misrga turlar вЂ” Sharm-el-Sheyx', 'Qizil dengiz sohillarida qulay oilaviy dam olish.'),
  ('22222222-2222-4222-8222-222222222206', 'en', 'Egypt', 'Sharm El-Sheikh, Hurghada & ancient Giza pyramids', 'Vibrant Red Sea coral reefs, All Inclusive resorts, and timeless Nile heritage.', array['Sharm El-Sheikh','Hurghada','Cairo','Luxor'], '{"visa":"Visa on arrival / Sinai stamp","flight":"~5h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Egypt Red Sea & Cairo Tours', 'Red Sea resort packages and Nile cultural journeys.'),
  ('22222222-2222-4222-8222-222222222207', 'ru', 'Р“СЂСѓР·РёСЏ', 'РўР±РёР»РёСЃРё, РљР°РІРєР°Р·СЃРєРёРµ РіРѕСЂС‹, РљР°С…РµС‚РёСЏ Рё Р‘Р°С‚СѓРјРё', 'РђС‚РјРѕСЃС„РµСЂРЅС‹Р№ СЃС‚Р°СЂС‹Р№ РўР±РёР»РёСЃРё, РіР°СЃС‚СЂРѕРЅРѕРјРёС‡РµСЃРєРёРµ РјР°СЂС€СЂСѓС‚С‹, РіРѕСЂРЅРѕР»С‹Р¶РЅС‹Р№ Р“СѓРґР°СѓСЂРё Рё РїРѕР±РµСЂРµР¶СЊРµ Р‘Р°С‚СѓРјРё.', array['РўР±РёР»РёСЃРё','Р‘Р°С‚СѓРјРё','Р“СѓРґР°СѓСЂРё','РљР°Р·Р±РµРіРё'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 365 РґРЅРµР№","flight":"~3 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІ Р“СЂСѓР·РёСЋ РёР· РўР°С€РєРµРЅС‚Р°', 'РђРІС‚РѕСЂСЃРєРёРµ Рё РіР°СЃС‚СЂРѕРЅРѕРјРёС‡РµСЃРєРёРµ С‚СѓСЂС‹ РїРѕ Р“СЂСѓР·РёРё.'),
  ('22222222-2222-4222-8222-222222222207', 'uz', 'Gruziya', 'Tbilisi, Kavkaz tog''lari, Kaxetiya va Batumi', 'Qadimiy Tbilisi ko''chalari, milliy taomlar, Gudauri tog''-chang''i kurorti va Batumi sohili.', array['Tbilisi','Batumi','Gudauri','Kazbegi'], '{"visa":"365 kungacha vizasiz","flight":"Toshkentdan ~3 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Gruziyaga turlar вЂ” Tbilisi va Batumi', 'Gruziya bo''ylab madaniy va tog'' sayohatlari.'),
  ('22222222-2222-4222-8222-222222222207', 'en', 'Georgia', 'Tbilisi, Caucasus peaks, Kakheti & Batumi', 'Historic Tbilisi charm, culinary heritage, Gudauri ski slopes, and Black Sea resorts.', array['Tbilisi','Batumi','Gudauri','Kazbegi'], '{"visa":"Visa-free up to 365 days","flight":"~3h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Georgia & Caucasus Tours', 'Curated Tbilisi, Kazbegi, and Batumi journeys.'),
  ('22222222-2222-4222-8222-222222222208', 'ru', 'РђР·РµСЂР±Р°Р№РґР¶Р°РЅ', 'Р‘Р°РєСѓ, РЎС‚Р°СЂС‹Р№ РіРѕСЂРѕРґ РС‡РµСЂРё-РЁРµС…РµСЂ Рё РіРѕСЂРЅС‹Р№ РєСѓСЂРѕСЂС‚ РЁР°С…РґР°Рі', 'РћРіРЅРё СЃРѕРІСЂРµРјРµРЅРЅРѕРіРѕ Р‘Р°РєСѓ, РєР°СЃРїРёР№СЃРєРёР№ Р±СѓР»СЊРІР°СЂ, РѕР·РґРѕСЂРѕРІРёС‚РµР»СЊРЅС‹Р№ РќР°С„С‚Р°Р»Р°РЅ Рё Р°Р»СЊРїРёР№СЃРєРёР№ РЁР°С…РґР°Рі.', array['Р‘Р°РєСѓ','РЁР°С…РґР°Рі','Р“Р°Р±Р°Р»Р°','РќР°С„С‚Р°Р»Р°РЅ'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 90 РґРЅРµР№","flight":"~3 С‡ РёР· РўР°С€РєРµРЅС‚Р°","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІ РђР·РµСЂР±Р°Р№РґР¶Р°РЅ Рё Р‘Р°РєСѓ', 'РЈРёРєРµРЅРґС‹ РІ Р‘Р°РєСѓ Рё РѕР·РґРѕСЂРѕРІРёС‚РµР»СЊРЅС‹Рµ С‚СѓСЂС‹ РІ РђР·РµСЂР±Р°Р№РґР¶Р°РЅ.'),
  ('22222222-2222-4222-8222-222222222208', 'uz', 'Ozarbayjon', 'Boku, Icheri-Sheher va Shaxdag tog'' kurorti', 'Zamonaviy Boku, Kaspiy bo''yi, Naftalan sanatoriylari va Shaxdag tog'' dam olish maskani.', array['Boku','Shaxdag','Gabala','Naftalan'], '{"visa":"90 kungacha vizasiz","flight":"Toshkentdan ~3 soat","season":"Yil bo''yi"}'::jsonb, 'Ozarbayjon va Bokuga turlar', 'Boku shahriga dam olish va sog''lomlashtirish turlari.'),
  ('22222222-2222-4222-8222-222222222208', 'en', 'Azerbaijan', 'Baku, Icherisheher Old City & Shahdag mountain resort', 'Caspian seafront elegance, historic Baku, wellness retreats, and mountain escapes.', array['Baku','Shahdag','Gabala','Naftalan'], '{"visa":"Visa-free up to 90 days","flight":"~3h from Tashkent","season":"Year-round"}'::jsonb, 'Azerbaijan & Baku Tours', 'Baku city breaks and Shahdag mountain retreats.'),
  ('22222222-2222-4222-8222-222222222209', 'ru', 'РЎР°СѓРґРѕРІСЃРєР°СЏ РђСЂР°РІРёСЏ', 'Р”Р¶РёРґРґР°, Р­СЂ-Р РёСЏРґ, РѕР°Р·РёСЃ РђР»СЊ-РЈР»Р° Рё РєРѕРјС„РѕСЂС‚РЅС‹Рµ РїСЂРѕРіСЂР°РјРјС‹', 'Р”СЂРµРІРЅРёР№ РѕР°Р·РёСЃ РђР»СЊ-РЈР»Р°, РєСѓСЂРѕСЂС‚С‹ РљСЂР°СЃРЅРѕРіРѕ РјРѕСЂСЏ, РґРµР»РѕРІРѕР№ Р­СЂ-Р РёСЏРґ Рё РїР°Р»РѕРјРЅРёС‡РµСЃРєРёРµ РїРѕРµР·РґРєРё.', array['Р”Р¶РёРґРґР°','Р­СЂ-Р РёСЏРґ','РђР»СЊ-РЈР»Р°','РњРµРґРёРЅР°'], '{"visa":"Р­Р»РµРєС‚СЂРѕРЅРЅР°СЏ РІРёР·Р° (eVisa)","flight":"~5 С‡ РёР· РўР°С€РєРµРЅС‚Р°","season":"РћРєС‚СЏР±СЂСЊ вЂ” РђРїСЂРµР»СЊ"}'::jsonb, 'РўСѓСЂС‹ РІ РЎР°СѓРґРѕРІСЃРєСѓСЋ РђСЂР°РІРёСЋ', 'РљСѓР»СЊС‚СѓСЂРЅС‹Рµ, РґРµР»РѕРІС‹Рµ Рё РїР°Р»РѕРјРЅРёС‡РµСЃРєРёРµ РїРѕРµР·РґРєРё.'),
  ('22222222-2222-4222-8222-222222222209', 'uz', 'Saudiya Arabistoni', 'Jidda, Ar-Riyod, Al-Ula va qulay safar dasturlari', 'Qadimiy Al-Ula vohasi, Qizil dengiz kurortlari, biznes Ar-Riyod va ziyorat dasturlari.', array['Jidda','Ar-Riyod','Al-Ula','Madina'], '{"visa":"Elektron viza (eVisa)","flight":"Toshkentdan ~5 soat","season":"Oktyabr вЂ” Aprel"}'::jsonb, 'Saudiya Arabistoniga turlar', 'Al-Ula, Jidda va Ar-Riyod bo''ylab sayohatlar.'),
  ('22222222-2222-4222-8222-222222222209', 'en', 'Saudi Arabia', 'Jeddah, Riyadh, AlUla heritage & Red Sea sanctuaries', 'Monumental desert canyons of AlUla, cosmopolitan Riyadh, and pristine Red Sea resorts.', array['Jeddah','Riyadh','AlUla','Madinah'], '{"visa":"eVisa available","flight":"~5h from Tashkent","season":"October вЂ” April"}'::jsonb, 'Saudi Arabia & AlUla Tours', 'Luxury heritage and business journeys across Saudi Arabia.'),
  ('22222222-2222-4222-8222-222222222210', 'ru', 'РљР°С‚Р°СЂ', 'Р”РѕС…Р°, РїР»СЏР¶РЅС‹Рµ РєСѓСЂРѕСЂС‚С‹ Рё РІРѕСЃС‚РѕС‡РЅР°СЏ С„СѓС‚СѓСЂРёСЃС‚РёРєР°', 'РњСѓР·РµР№ РёСЃР»Р°РјСЃРєРѕРіРѕ РёСЃРєСѓСЃСЃС‚РІР°, РѕСЃС‚СЂРѕРІ Р–РµРјС‡СѓР¶РёРЅР° РљР°С‚Р°СЂР° Рё РєСѓСЂРѕСЂС‚С‹ РІС‹СЃС€РµРіРѕ СѓСЂРѕРІРЅСЏ РІ Р”РѕС…Рµ.', array['Р”РѕС…Р°','Р›СѓСЃР°РёР»'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 30 РґРЅРµР№","flight":"~3 С‡ 45 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РћРєС‚СЏР±СЂСЊ вЂ” РђРїСЂРµР»СЊ"}'::jsonb, 'РўСѓСЂС‹ РІ РљР°С‚Р°СЂ вЂ” Р”РѕС…Р° 5*', 'РџСЂРµРјРёР°Р»СЊРЅС‹Р№ РѕС‚РґС‹С… Рё СЃС‚РѕРїРѕРІРµСЂ-РїСЂРѕРіСЂР°РјРјС‹ РІ Р”РѕС…Рµ.'),
  ('22222222-2222-4222-8222-222222222210', 'uz', 'Qatar', 'Doha, sohil kurortlari va zamonaviy sharqona shahar', 'Dohadagi hashamatli mehmonxonalar, Pearl-Qatar oroli va cho''l safarilari.', array['Doha','Lusail'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~3 soat 45 daqiqa","season":"Oktyabr вЂ” Aprel"}'::jsonb, 'Qatarga turlar вЂ” Doha', 'Doha shahrida premium dam olish.'),
  ('22222222-2222-4222-8222-222222222210', 'en', 'Qatar', 'Doha, waterfront resorts & Arabian hospitality', 'World-class museums, The Pearl-Qatar, and serene beach resorts in Doha.', array['Doha','Lusail'], '{"visa":"Visa-free up to 30 days","flight":"~3h 45m from Tashkent","season":"October вЂ” April"}'::jsonb, 'Qatar & Doha Luxury Tours', 'Curated city and beach escapes in Doha.'),
  ('22222222-2222-4222-8222-222222222211', 'ru', 'РњР°Р»Р°Р№Р·РёСЏ', 'РљСѓР°Р»Р°-Р›СѓРјРїСѓСЂ, Р±Р°С€РЅРё РџРµС‚СЂРѕРЅР°СЃ Рё РѕСЃС‚СЂРѕРІ Р›Р°РЅРіРєР°РІРё', 'Р“Р°СЂРјРѕРЅРёСЏ С‚СЂРѕРїРёС‡РµСЃРєРёС… РѕСЃС‚СЂРѕРІРѕРІ Р›Р°РЅРіРєР°РІРё Рё РґРёРЅР°РјРёС‡РЅРѕР№ СЃС‚РѕР»РёС†С‹ РљСѓР°Р»Р°-Р›СѓРјРїСѓСЂР°.', array['РљСѓР°Р»Р°-Р›СѓРјРїСѓСЂ','Р›Р°РЅРіРєР°РІРё','РџРµРЅР°РЅРі'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 30 РґРЅРµР№","flight":"~7 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІ РњР°Р»Р°Р№Р·РёСЋ', 'РљРѕРјР±РёРЅРёСЂРѕРІР°РЅРЅС‹Рµ С‚СѓСЂС‹ РљСѓР°Р»Р°-Р›СѓРјРїСѓСЂ + Р›Р°РЅРіРєР°РІРё.'),
  ('22222222-2222-4222-8222-222222222211', 'uz', 'Malayziya', 'Kuala-Lumpur, Petronas minoralari va Langkavi oroli', 'Langkavining tropik sohillari va zamonaviy Kuala-Lumpur shahrining uyg''unligi.', array['Kuala-Lumpur','Langkavi','Penang'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~7 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Malayziyaga turlar', 'Kuala-Lumpur va Langkaviga sayohat paketlari.'),
  ('22222222-2222-4222-8222-222222222211', 'en', 'Malaysia', 'Kuala Lumpur skyline & Langkawi island retreats', 'Twin-center holidays pairing cosmopolitan Kuala Lumpur with Langkawi beaches.', array['Kuala Lumpur','Langkawi','Penang'], '{"visa":"Visa-free up to 30 days","flight":"~7h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Malaysia Tours & Island Escapes', 'Kuala Lumpur and Langkawi luxury travel packages.'),
  ('22222222-2222-4222-8222-222222222212', 'ru', 'РРЅРґРѕРЅРµР·РёСЏ (Р‘Р°Р»Рё)', 'Р”Р¶СѓРЅРіР»Рё РЈР±СѓРґР°, РІРёР»Р»С‹ РќСѓСЃР°-Р”СѓР° Рё Р·Р°РєР°С‚С‹ РЈР»СѓРІР°С‚Сѓ', 'Р­РєСЃРєР»СЋР·РёРІРЅС‹Рµ РІРёР»Р»С‹ СЃСЂРµРґРё СЂРёСЃРѕРІС‹С… С‚РµСЂСЂР°СЃ РЈР±СѓРґР° Рё РѕРєРµР°РЅСЃРєРёРµ РєСѓСЂРѕСЂС‚С‹ Р‘Р°Р»Рё.', array['Р‘Р°Р»Рё (РЈР±СѓРґ)','РќСѓСЃР°-Р”СѓР°','РЎРµРјРёРЅСЊСЏРє','РЈР»СѓРІР°С‚Сѓ'], '{"visa":"Р’РёР·Р° РїРѕ РїСЂРёР»С‘С‚Рµ","flight":"РЎС‚С‹РєРѕРІРѕС‡РЅС‹Р№ СЂРµР№СЃ ~10 С‡","season":"РђРїСЂРµР»СЊ вЂ” РћРєС‚СЏР±СЂСЊ"}'::jsonb, 'РўСѓСЂС‹ РЅР° Р‘Р°Р»Рё (РРЅРґРѕРЅРµР·РёСЏ)', 'Р’РёР»Р»С‹, СЂРµС‚СЂРёС‚С‹ Рё РїР»СЏР¶РЅС‹Р№ РѕС‚РґС‹С… РЅР° РѕСЃС‚СЂРѕРІРµ Р‘Р°Р»Рё.'),
  ('22222222-2222-4222-8222-222222222212', 'uz', 'Indoneziya (Bali)', 'Ubud o''rmonlari, Nusa-Dua villalari va Uluwatu', 'Ubudning yam-yashil terassalari va Nusa-Duadagi hashamatli okean kurortlari.', array['Bali (Ubud)','Nusa-Dua','Seminyak','Uluwatu'], '{"visa":"Kelishda viza","flight":"Qulay reys ~10 soat","season":"Aprel вЂ” Oktyabr"}'::jsonb, 'Baliga turlar вЂ” Indoneziya', 'Bali orolida villalar va premium hordiq.'),
  ('22222222-2222-4222-8222-222222222212', 'en', 'Indonesia (Bali)', 'Ubud rainforest villas & Nusa Dua coastal resorts', 'Holistic jungle sanctuaries in Ubud paired with cliffside ocean resorts.', array['Ubud','Nusa Dua','Seminyak','Uluwatu'], '{"visa":"Visa on arrival","flight":"~10h connecting flight","season":"April вЂ” October"}'::jsonb, 'Bali Luxury Villas & Retreats', 'Bespoke Ubud and Nusa Dua itineraries in Bali.'),
  ('22222222-2222-4222-8222-222222222213', 'ru', 'Р’СЊРµС‚РЅР°Рј', 'РћСЃС‚СЂРѕРІ Р¤СѓРєСѓРѕРє, РќСЏС‡Р°РЅРі, Р”Р°РЅР°РЅРі Рё Р±СѓС…С‚Р° РҐР°Р»РѕРЅРі', 'РўС‘РїР»РѕРµ РјРѕСЂРµ РЅР° РѕСЃС‚СЂРѕРІРµ Р¤СѓРєСѓРѕРє, СЃРµРјРµР№РЅС‹Рµ РєСѓСЂРѕСЂС‚С‹ РќСЏС‡Р°РЅРіР° Рё РІРїРµС‡Р°С‚Р»СЏСЋС‰РёРµ Р±СѓС…С‚С‹.', array['Р¤СѓРєСѓРѕРє','РќСЏС‡Р°РЅРі','Р”Р°РЅР°РЅРі','РҐР°РЅРѕР№'], '{"visa":"Р­Р»РµРєС‚СЂРѕРЅРЅР°СЏ РІРёР·Р° / Р±РµР· РІРёР·С‹ РЅР° Р¤СѓРєСѓРѕРє","flight":"~7 С‡ 20 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РќРѕСЏР±СЂСЊ вЂ” РђРїСЂРµР»СЊ"}'::jsonb, 'РўСѓСЂС‹ РІРѕ Р’СЊРµС‚РЅР°Рј вЂ” Р¤СѓРєСѓРѕРє Рё РќСЏС‡Р°РЅРі', 'РџСЂСЏРјС‹Рµ С‚СѓСЂС‹ РЅР° Р¤СѓРєСѓРѕРє Рё РєСѓСЂРѕСЂС‚С‹ Р’СЊРµС‚РЅР°РјР°.'),
  ('22222222-2222-4222-8222-222222222213', 'uz', 'Vyetnam', 'Fukuok oroli, Nyachang, Danang va Xalong ko''rfazi', 'Fukuok orolidagi iliq dengiz, Nyachang oilaviy kurortlari va betakror tabiat.', array['Fukuok','Nyachang','Danang','Xanoy'], '{"visa":"eVisa / Fukuok oroliga vizasiz","flight":"Toshkentdan ~7 soat 20 daqiqa","season":"Noyabr вЂ” Aprel"}'::jsonb, 'Vyetnamga turlar вЂ” Fukuok', 'Fukuok va Nyachang kurortlariga dam olish turlari.'),
  ('22222222-2222-4222-8222-222222222213', 'en', 'Vietnam', 'Phu Quoc Island, Nha Trang, Danang & Ha Long Bay', 'Tranquil island resorts on Phu Quoc, coastal Danang, and emerald Ha Long cruises.', array['Phu Quoc','Nha Trang','Danang','Hanoi'], '{"visa":"eVisa / Phu Quoc visa exemption","flight":"~7h 20m from Tashkent","season":"November вЂ” April"}'::jsonb, 'Vietnam & Phu Quoc Tours', 'Curated Phu Quoc and Vietnam coastal escapes.'),
  ('22222222-2222-4222-8222-222222222214', 'ru', 'РС‚Р°Р»РёСЏ', 'Р РёРј, РњРёР»Р°РЅ, Р’РµРЅРµС†РёСЏ, Р¤Р»РѕСЂРµРЅС†РёСЏ Рё РѕР·РµСЂРѕ РљРѕРјРѕ', 'РљР»Р°СЃСЃРёС‡РµСЃРєРѕРµ РёСЃРєСѓСЃСЃС‚РІРѕ, С€РѕРїРёРЅРі РІ РњРёР»Р°РЅРµ, РІРёР»Р»С‹ РЅР° РѕР·РµСЂРµ РљРѕРјРѕ Рё РїРѕР±РµСЂРµР¶СЊРµ РђРјР°Р»СЊС„Рё.', array['Р РёРј','РњРёР»Р°РЅ','Р’РµРЅРµС†РёСЏ','РљРѕРјРѕ'], '{"visa":"РЁРµРЅРіРµРЅСЃРєР°СЏ РІРёР·Р° (РїРѕР»РЅРѕРµ СЃРѕРїСЂРѕРІРѕР¶РґРµРЅРёРµ)","flight":"~7 С‡ РёР· РўР°С€РєРµРЅС‚Р°","season":"РђРїСЂРµР»СЊ вЂ” РћРєС‚СЏР±СЂСЊ"}'::jsonb, 'РўСѓСЂС‹ РІ РС‚Р°Р»РёСЋ вЂ” Р РёРј, РњРёР»Р°РЅ, РљРѕРјРѕ', 'Р­РєСЃРєСѓСЂСЃРёРѕРЅРЅС‹Рµ Рё luxury-С‚СѓСЂС‹ РїРѕ РС‚Р°Р»РёРё.'),
  ('22222222-2222-4222-8222-222222222214', 'uz', 'Italiya', 'Rim, Milan, Venetsiya, Florensiya va Komo ko''li', 'Klassik san''at, Milanda xaridlar, Komo ko''li bo''yidagi villalar va Amalfi sohili.', array['Rim','Milan','Venetsiya','Komo'], '{"visa":"Shengen vizasi (to''liq ko''mak)","flight":"Toshkentdan ~7 soat","season":"Aprel вЂ” Oktyabr"}'::jsonb, 'Italiyaga turlar вЂ” Rim va Milan', 'Italiya bo''ylab madaniy va eksklyuziv sayohatlar.'),
  ('22222222-2222-4222-8222-222222222214', 'en', 'Italy', 'Rome, Milan, Venice, Florence & Lake Como', 'Timeless architecture, Milan fashion, Lake Como villas, and Amalfi Coast journeys.', array['Rome','Milan','Venice','Lake Como'], '{"visa":"Schengen visa assistance","flight":"~7h from Tashkent","season":"April вЂ” October"}'::jsonb, 'Italy Signature Tours', 'Private cultural and luxury escapes across Italy.'),
  ('22222222-2222-4222-8222-222222222215', 'ru', 'Р¤СЂР°РЅС†РёСЏ', 'РџР°СЂРёР¶, Р›Р°Р·СѓСЂРЅС‹Р№ Р±РµСЂРµРі Рё Р·Р°РјРєРё Р›СѓР°СЂС‹', 'Р‘СѓС‚РёРє-РѕС‚РµР»Рё РџР°СЂРёР¶Р°, СЃРµРјРµР№РЅС‹Р№ Р”РёСЃРЅРµР№Р»РµРЅРґ Рё СѓС‚РѕРЅС‡С‘РЅРЅС‹Р№ РѕС‚РґС‹С… РІ РќРёС†С†Рµ Рё РљР°РЅРЅР°С….', array['РџР°СЂРёР¶','РќРёС†С†Р°','РљР°РЅРЅС‹','РљСѓСЂС€РµРІРµР»СЊ'], '{"visa":"РЁРµРЅРіРµРЅСЃРєР°СЏ РІРёР·Р°","flight":"~7 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІРѕ Р¤СЂР°РЅС†РёСЋ вЂ” РџР°СЂРёР¶ Рё Р›Р°Р·СѓСЂРЅС‹Р№ Р±РµСЂРµРі', 'Р РѕРјР°РЅС‚РёС‡РµСЃРєРёРµ, СЃРµРјРµР№РЅС‹Рµ Рё VIP-С‚СѓСЂС‹ РІРѕ Р¤СЂР°РЅС†РёСЋ.'),
  ('22222222-2222-4222-8222-222222222215', 'uz', 'Fransiya', 'Parij, Moviy sohil va Luara qal''alari', 'Parij butik-mehmonxonalari, oilaviy Disneylend hamda Nitssa va Kann kurortlari.', array['Parij','Nitssa','Kann','Kurshevel'], '{"visa":"Shengen vizasi","flight":"Toshkentdan ~7 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Fransiyaga turlar вЂ” Parij', 'Parij va Moviy sohil bo''ylab sayohat dasturlari.'),
  ('22222222-2222-4222-8222-222222222215', 'en', 'France', 'Paris, French Riviera & Alpine resorts', 'Haute hospitality in Paris, family Disneyland escapes, Nice, and Cannes.', array['Paris','Nice','Cannes','Courchevel'], '{"visa":"Schengen visa","flight":"~7h 30m from Tashkent","season":"Year-round"}'::jsonb, 'France & Paris Curated Tours', 'Bespoke Paris and French Riviera travel.'),
  ('22222222-2222-4222-8222-222222222216', 'ru', 'РЁРІРµР№С†Р°СЂРёСЏ', 'Р¦СЋСЂРёС…, Р–РµРЅРµРІР°, РђР»СЊРїС‹ Рё РїР°РЅРѕСЂР°РјРЅС‹Рµ РїРѕРµР·РґР°', 'РђР»СЊРїРёР№СЃРєРёРµ С€Р°Р»Рµ, РѕР·РґРѕСЂРѕРІРёС‚РµР»СЊРЅС‹Рµ РєР»РёРЅРёРєРё, Р¦СЋСЂРёС…, Р–РµРЅРµРІР° Рё РїР°РЅРѕСЂР°РјРЅС‹Р№ Glacier Express.', array['Р¦СЋСЂРёС…','Р–РµРЅРµРІР°','Р›СЋС†РµСЂРЅ','Р¦РµСЂРјР°С‚С‚'], '{"visa":"РЁРµРЅРіРµРЅСЃРєР°СЏ РІРёР·Р°","flight":"РЎС‚С‹РєРѕРІРѕС‡РЅС‹Р№ СЂРµР№СЃ ~8 С‡","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІ РЁРІРµР№С†Р°СЂРёСЋ', 'РџСЂРµРјРёР°Р»СЊРЅС‹Р№ РѕС‚РґС‹С… РІ РђР»СЊРїР°С… Рё РіРѕСЂРѕРґР°С… РЁРІРµР№С†Р°СЂРёРё.'),
  ('22222222-2222-4222-8222-222222222216', 'uz', 'Shveysariya', 'Syurix, Jeneva, Alp tog''lari va panoramali poyezdlar', 'Alp kurortlari, Syurix va Jenevada biznes va sog''lomlashtirish safarlari.', array['Syurix','Jeneva','Lyutsern','Sermatt'], '{"visa":"Shengen vizasi","flight":"Qulay reys ~8 soat","season":"Yil bo''yi"}'::jsonb, 'Shveysariyaga turlar', 'Alp tog''lari va Shveysariya shaharlariga sayohat.'),
  ('22222222-2222-4222-8222-222222222216', 'en', 'Switzerland', 'Zurich, Geneva, Swiss Alps & scenic rail journeys', 'Alpine sanctuaries, Swiss wellness clinics, and panoramic rail adventures.', array['Zurich','Geneva','Lucerne','Zermatt'], '{"visa":"Schengen visa","flight":"~8h connecting flight","season":"Year-round"}'::jsonb, 'Switzerland Alpine & City Tours', 'Luxury Swiss Alps and lakeside itineraries.'),
  ('22222222-2222-4222-8222-222222222217', 'ru', 'РСЃРїР°РЅРёСЏ', 'Р‘Р°СЂСЃРµР»РѕРЅР°, РњР°РґСЂРёРґ, РњР°СЂР±РµР»СЊСЏ Рё РўРµРЅРµСЂРёС„Рµ', 'РЁРµРґРµРІСЂС‹ Р“Р°СѓРґРё РІ Р‘Р°СЂСЃРµР»РѕРЅРµ, РїР»СЏР¶Рё РљРѕСЃС‚Р°-РґРµР»СЊ-РЎРѕР»СЊ Рё РІРµС‡РЅР°СЏ РІРµСЃРЅР° РЅР° РўРµРЅРµСЂРёС„Рµ.', array['Р‘Р°СЂСЃРµР»РѕРЅР°','РњР°РґСЂРёРґ','РњР°СЂР±РµР»СЊСЏ','РўРµРЅРµСЂРёС„Рµ'], '{"visa":"РЁРµРЅРіРµРЅСЃРєР°СЏ РІРёР·Р°","flight":"РЎС‚С‹РєРѕРІРѕС‡РЅС‹Р№ СЂРµР№СЃ ~9 С‡","season":"РњР°Р№ вЂ” РћРєС‚СЏР±СЂСЊ"}'::jsonb, 'РўСѓСЂС‹ РІ РСЃРїР°РЅРёСЋ вЂ” Р‘Р°СЂСЃРµР»РѕРЅР° Рё РўРµРЅРµСЂРёС„Рµ', 'РћС‚РґС‹С… РІ Р‘Р°СЂСЃРµР»РѕРЅРµ, РњР°СЂР±РµР»СЊРµ Рё РЅР° РљР°РЅР°СЂСЃРєРёС… РѕСЃС‚СЂРѕРІР°С….'),
  ('22222222-2222-4222-8222-222222222217', 'uz', 'Ispaniya', 'Barselona, Madrid, Marbelya va Tenerife', 'Barselonadagi Gaudi me''morchiligi, O''rta yer dengizi sohillari va Tenerife oroli.', array['Barselona','Madrid','Marbelya','Tenerife'], '{"visa":"Shengen vizasi","flight":"Qulay reys ~9 soat","season":"May вЂ” Oktyabr"}'::jsonb, 'Ispaniyaga turlar вЂ” Barselona', 'Barselona va Tenerife bo''ylab sayohat paketlari.'),
  ('22222222-2222-4222-8222-222222222217', 'en', 'Spain', 'Barcelona, Madrid, Marbella & Tenerife', 'Gaudi landmarks, Andalusian resorts, and year-round Atlantic sunshine in Tenerife.', array['Barcelona','Madrid','Marbella','Tenerife'], '{"visa":"Schengen visa","flight":"~9h connecting flight","season":"May вЂ” October"}'::jsonb, 'Spain & Barcelona Luxury Tours', 'Barcelona, Marbella, and Tenerife travel packages.'),
  ('22222222-2222-4222-8222-222222222218', 'ru', 'РЇРїРѕРЅРёСЏ', 'РўРѕРєРёРѕ, РљРёРѕС‚Рѕ, РћСЃР°РєР° Рё С†РІРµС‚РµРЅРёРµ СЃР°РєСѓСЂС‹', 'Р¤СѓС‚СѓСЂРёСЃС‚РёС‡РµСЃРєРёР№ РўРѕРєРёРѕ, РґСЂРµРІРЅРёРµ С…СЂР°РјС‹ РљРёРѕС‚Рѕ, СЂС‘РєР°РЅС‹ СЃ РѕРЅСЃСЌРЅР°РјРё Рё СЃРєРѕСЂРѕСЃС‚РЅС‹Рµ РїРѕРµР·РґР° РЎРёРЅРєР°РЅСЃСЌРЅ.', array['РўРѕРєРёРѕ','РљРёРѕС‚Рѕ','РћСЃР°РєР°','Р¤СѓРґР·Рё'], '{"visa":"Р’РёР·Р° (СЃРѕРїСЂРѕРІРѕР¶РґРµРЅРёРµ Р°РіРµРЅС‚СЃС‚РІР°)","flight":"~8 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РњР°СЂС‚ вЂ” РњР°Р№, РћРєС‚СЏР±СЂСЊ вЂ” РќРѕСЏР±СЂСЊ"}'::jsonb, 'РўСѓСЂС‹ РІ РЇРїРѕРЅРёСЋ вЂ” РўРѕРєРёРѕ Рё РљРёРѕС‚Рѕ', 'РђРІС‚РѕСЂСЃРєРёРµ РїСѓС‚РµС€РµСЃС‚РІРёСЏ РІ РЇРїРѕРЅРёСЋ РЅР° СЃРµР·РѕРЅ СЃР°РєСѓСЂС‹ Рё РјРѕРјРёРґР·Рё.'),
  ('22222222-2222-4222-8222-222222222218', 'uz', 'Yaponiya', 'Tokio, Kioto, Osaka va sakura gullashi', 'Zamonaviy Tokio, qadimiy Kioto ibodatxonalari va Shinkansen tezyurar poyezdlari.', array['Tokio','Kioto','Osaka','Fudzi'], '{"visa":"Viza (agentlik ko''magi)","flight":"Toshkentdan ~8 soat 30 daqiqa","season":"Mart вЂ” May, Oktyabr вЂ” Noyabr"}'::jsonb, 'Yaponiyaga turlar вЂ” Tokio va Kioto', 'Tokio va Kioto bo''ylab mualliflik turlari.'),
  ('22222222-2222-4222-8222-222222222218', 'en', 'Japan', 'Tokyo, Kyoto, Osaka & cherry blossom trails', 'Neon Tokyo, historic Kyoto ryokans, Mount Fuji vistas, and Shinkansen bullet rail.', array['Tokyo','Kyoto','Osaka','Mount Fuji'], '{"visa":"Tourist visa with agency support","flight":"~8h 30m from Tashkent","season":"March вЂ” May, October вЂ” November"}'::jsonb, 'Japan Tokyo & Kyoto Tours', 'Curated cultural journeys across Japan.'),
  ('22222222-2222-4222-8222-222222222219', 'ru', 'Р®Р¶РЅР°СЏ РљРѕСЂРµСЏ', 'РЎРµСѓР», РџСѓСЃР°РЅ, РѕСЃС‚СЂРѕРІ Р§РµРґР¶Сѓ Рё РјРµРґРёС†РёРЅСЃРєРёР№ С‚СѓСЂРёР·Рј', 'Р”РёРЅР°РјРёС‡РЅС‹Р№ РЎРµСѓР», РґРІРѕСЂС†С‹ РґРёРЅР°СЃС‚РёРё Р§РѕСЃРѕРЅ, РїСЂРёР±СЂРµР¶РЅС‹Р№ РџСѓСЃР°РЅ Рё РѕР·РґРѕСЂРѕРІРёС‚РµР»СЊРЅС‹Рµ РїСЂРѕРіСЂР°РјРјС‹.', array['РЎРµСѓР»','РџСѓСЃР°РЅ','Р§РµРґР¶Сѓ'], '{"visa":"Р’РёР·Р° / K-ETA","flight":"~6 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"Р’РµСЃРЅР° Рё РћСЃРµРЅСЊ"}'::jsonb, 'РўСѓСЂС‹ РІ Р®Р¶РЅСѓСЋ РљРѕСЂРµСЋ вЂ” РЎРµСѓР» Рё РџСѓСЃР°РЅ', 'Р­РєСЃРєСѓСЂСЃРёРѕРЅРЅС‹Рµ, РґРµР»РѕРІС‹Рµ Рё РјРµРґРёС†РёРЅСЃРєРёРµ С‚СѓСЂС‹ РІ РљРѕСЂРµСЋ.'),
  ('22222222-2222-4222-8222-222222222219', 'uz', 'Janubiy Koreya', 'Seul, Pusan, Jeju oroli va tibbiy turizm', 'Zamonaviy Seul, qadimiy saroylar, Pusan sohili va sog''lomlashtirish dasturlari.', array['Seul','Pusan','Jeju'], '{"visa":"Viza / K-ETA","flight":"Toshkentdan ~6 soat 30 daqiqa","season":"Bahor va Kuz"}'::jsonb, 'Janubiy Koreyaga turlar вЂ” Seul', 'Seul, Pusan va Jejuga sayohat dasturlari.'),
  ('22222222-2222-4222-8222-222222222219', 'en', 'South Korea', 'Seoul, Busan, Jeju Island & wellness travel', 'Royal palaces and cutting-edge design in Seoul alongside Busan and Jeju Island.', array['Seoul','Busan','Jeju'], '{"visa":"Visa / K-ETA","flight":"~6h 30m from Tashkent","season":"Spring & Autumn"}'::jsonb, 'South Korea & Seoul Tours', 'Curated Seoul, Busan, and Jeju travel packages.'),
  ('22222222-2222-4222-8222-222222222220', 'ru', 'РљР°Р·Р°С…СЃС‚Р°РЅ', 'РђР»РјР°С‚С‹, РіРѕСЂРЅС‹Р№ РєСѓСЂРѕСЂС‚ РЁС‹РјР±СѓР»Р°Рє, Р§Р°СЂС‹РЅ Рё РђСЃС‚Р°РЅР°', 'РЈРёРєРµРЅРґС‹ РІ РіРѕСЂР°С… Р—Р°РёР»РёР№СЃРєРѕРіРѕ РђР»Р°С‚Р°Сѓ, Р‘РѕР»СЊС€РѕРµ РђР»РјР°С‚РёРЅСЃРєРѕРµ РѕР·РµСЂРѕ Рё РґРµР»РѕРІС‹Рµ РїРѕРµР·РґРєРё РІ РђСЃС‚Р°РЅСѓ.', array['РђР»РјР°С‚С‹','РђСЃС‚Р°РЅР°','РЁС‹РјР±СѓР»Р°Рє'], '{"visa":"Р‘РµР· РІРёР·С‹ РґРѕ 30 РґРЅРµР№","flight":"~1 С‡ 30 РјРёРЅ РёР· РўР°С€РєРµРЅС‚Р°","season":"РљСЂСѓРіР»С‹Р№ РіРѕРґ"}'::jsonb, 'РўСѓСЂС‹ РІ РљР°Р·Р°С…СЃС‚Р°РЅ вЂ” РђР»РјР°С‚С‹ Рё РђСЃС‚Р°РЅР°', 'Р“РѕСЂРЅС‹Рµ СѓРёРєРµРЅРґС‹ Рё РєРѕСЂРїРѕСЂР°С‚РёРІРЅС‹Рµ РїРѕРµР·РґРєРё РІ РљР°Р·Р°С…СЃС‚Р°РЅ.'),
  ('22222222-2222-4222-8222-222222222220', 'uz', 'Qozog''iston', 'Olmaota, Shimbuloq tog'' kurorti va Ostona', 'Olmaota tog''lari, Charyn kanyoni va Ostona shahriga qulay hafta oxiri turlari.', array['Olmaota','Ostona','Shimbuloq'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~1 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Qozog''istonga turlar вЂ” Olmaota', 'Olmaota va Shimbuloqqa dam olish hamda biznes turlari.'),
  ('22222222-2222-4222-8222-222222222220', 'en', 'Kazakhstan', 'Almaty, Shymbulak alpine resort & Astana', 'Scenic Tian Shan peaks, Charyn Canyon weekends, and corporate summits in Astana.', array['Almaty','Astana','Shymbulak'], '{"visa":"Visa-free up to 30 days","flight":"~1h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Kazakhstan & Almaty Weekend Tours', 'Almaty mountain escapes and Astana business travel.')
on conflict (destination_id, locale) do update set name = excluded.name, short_description = excluded.short_description, description = excluded.description, popular_cities = excluded.popular_cities, country_info = excluded.country_info, seo_title = excluded.seo_title, seo_description = excluded.seo_description;

-- =============================================================================
-- TOURS (12 Real Dilrabo Travel Packages)
-- =============================================================================
insert into public.tours (
  id, slug, destination_id, category_id, tour_type, travel_type,
  base_price, old_price, currency, price_type, days, nights,
  start_date, end_date, available_seats, min_group_size, max_group_size, single_supplement,
  hotel_name, hotel_category, room_type, meal_plan,
  status, is_featured, is_special_offer, sort_order, popularity_score
) values
  ('33333333-3333-4333-8333-333333330001', 'intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'domestic', 'group', 0, null, 'USD', 'per_person', 2, 1, null, null, 12, 1, 12, null, 'РћС‚РµР»Рё 3вЂ“4* РІ Р‘СѓС…Р°СЂРµ (РїРѕРґ Р·Р°РїСЂРѕСЃ)', '3*вЂ“4*', 'Standard / Twin', 'Р—Р°РІС‚СЂР°Рє Рё СѓР¶РёРЅ (HB)', 'published', true, false, 1, 99),
  ('33333333-3333-4333-8333-333333330002', 'devyatidnevnoe-poezdnoe-puteshestvie-po-uzbekistanu', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 9, 8, null, null, 12, 2, 12, null, 'РћС‚РµР»Рё 3вЂ“4* Рё С‚СЂР°РґРёС†РёРѕРЅРЅС‹Рµ РіРµСЃС‚С…Р°СѓСЃС‹', '3*вЂ“4* & Guesthouse', 'Standard / Heritage Twin', 'Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹ (HB)', 'published', true, false, 2, 98),
  ('33333333-3333-4333-8333-333333330003', 'ocharovanie-uzbekistana-8-dnej', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 8, 7, null, null, 12, 2, 12, null, 'РћС‚РµР»Рё 3вЂ“4* РїРѕ РјР°СЂС€СЂСѓС‚Сѓ', '3*вЂ“4*', 'Standard / Twin', 'Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹ (HB)', 'published', true, false, 3, 97),
  ('33333333-3333-4333-8333-333333330004', 'zolotoj-treugolnik-uzbekistan-tadzhikistan-kyrgyzstan-8-dnej', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'international', 'group', 0, null, 'USD', 'per_person', 8, 8, null, null, 12, 2, 12, null, 'РћС‚РµР»Рё Рё РіРѕСЃС‚РµРІС‹Рµ РґРѕРјР° РїРѕ РјР°СЂС€СЂСѓС‚Сѓ', '3*вЂ“4* & Boutique', 'Standard / Twin', 'Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹ (HB)', 'published', true, false, 4, 95),
  ('33333333-3333-4333-8333-333333330005', 'umra-plyus-uzbekistan', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'family', 0, null, 'USD', 'per_person', 4, 3, null, null, 16, 2, 16, null, 'РҐР°Р»СЏР»СЊ-РґСЂСѓР¶РµСЃС‚РІРµРЅРЅС‹Рµ РѕС‚РµР»Рё 3вЂ“4*', '3*вЂ“4*', 'Standard / Family', 'Р—Р°РІС‚СЂР°Рє, РѕР±РµРґ Рё СѓР¶РёРЅ (С…Р°Р»СЏР»СЊ)', 'published', false, true, 5, 94),
  ('33333333-3333-4333-8333-333333330006', 'uzbekistan-ziarah-fergana', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 10, 8, null, null, 12, 2, 12, null, 'РћС‚РµР»Рё 3вЂ“4* РїРѕ РјР°СЂС€СЂСѓС‚Сѓ', '3*вЂ“4*', 'Standard / Twin', 'Р—Р°РІС‚СЂР°РєРё, РѕР±РµРґС‹ Рё СѓР¶РёРЅС‹ (С…Р°Р»СЏР»СЊ)', 'published', false, false, 6, 92),
  ('33333333-3333-4333-8333-333333330007', 'uzbekistan-ziarah', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 8, 7, null, null, 12, 2, 12, null, 'РћС‚РµР»Рё 3вЂ“4*', '3*вЂ“4*', 'Standard / Twin', 'Р—Р°РІС‚СЂР°РєРё, РѕР±РµРґС‹ Рё СѓР¶РёРЅС‹ (С…Р°Р»СЏР»СЊ)', 'published', false, false, 7, 90),
  ('33333333-3333-4333-8333-333333330008', 'sokrovishcha-fergany-margilan-rishtan-kokand-1-den', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'domestic', 'individual', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 1, 12, null, null, null, null, 'РџРѕ РїСЂРѕРіСЂР°РјРјРµ', 'published', true, false, 8, 96),
  ('33333333-3333-4333-8333-333333330009', 'degustaciya-vin-v-serdce-fergany', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'domestic', 'individual', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 2, 12, null, null, null, null, 'Р”РµРіСѓСЃС‚Р°С†РёСЏ', 'published', false, false, 9, 88),
  ('33333333-3333-4333-8333-333333330010', 'master-klass-po-kozhe-v-fergane', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'individual', 0, null, 'USD', 'per_person', 1, 0, null, null, 8, 1, 8, null, null, null, null, null, 'published', false, false, 10, 86),
  ('33333333-3333-4333-8333-333333330011', 'fergana-tur-v-kompleks-valley-horses-s-progulkoj-na-loshadyah-2-chasa', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'domestic', 'family', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 1, 12, null, null, null, null, null, 'published', false, false, 11, 89),
  ('33333333-3333-4333-8333-333333330012', 'hamzahakimzoda', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 2, 12, null, null, null, null, 'РўСЂР°РґРёС†РёРѕРЅРЅС‹Р№ РѕР±РµРґ Сѓ РіРѕСЂРЅРѕРіРѕ СЂСѓС‡СЊСЏ', 'published', false, false, 12, 87)
on conflict (slug) do update set destination_id = excluded.destination_id, category_id = excluded.category_id, tour_type = excluded.tour_type, travel_type = excluded.travel_type, base_price = excluded.base_price, old_price = excluded.old_price, currency = excluded.currency, price_type = excluded.price_type, days = excluded.days, nights = excluded.nights, start_date = excluded.start_date, end_date = excluded.end_date, available_seats = excluded.available_seats, min_group_size = excluded.min_group_size, max_group_size = excluded.max_group_size, single_supplement = excluded.single_supplement, hotel_name = excluded.hotel_name, hotel_category = excluded.hotel_category, room_type = excluded.room_type, meal_plan = excluded.meal_plan, status = excluded.status, is_featured = excluded.is_featured, is_special_offer = excluded.is_special_offer, sort_order = excluded.sort_order, popularity_score = excluded.popularity_score;

insert into public.tour_translations (tour_id, locale, title, city, short_description, full_description, included_items, excluded_items, itinerary, additional_conditions, seo_title, seo_description) values
  ('33333333-3333-4333-8333-333333330001', 'ru', 'РРЅС‚РµРЅСЃРёРІРЅС‹Р№ С‚СѓСЂ: РЎР°РјР°СЂРєР°РЅРґ Рё Р‘СѓС…Р°СЂР° (2 РґРЅСЏ / 1 РЅРѕС‡СЊ)', 'РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР° вЂ“ РўР°С€РєРµРЅС‚', 'Р”Р»СЏ РїСѓС‚РµС€РµСЃС‚РІРµРЅРЅРёРєРѕРІ СЃ РѕРіСЂР°РЅРёС‡РµРЅРЅС‹Рј РІСЂРµРјРµРЅРµРј: СЌРєСЃРїСЂРµСЃСЃ-С‚СѓСЂ СЃ Р±С‹СЃС‚СЂС‹РјРё РїРµСЂРµРµР·РґР°РјРё РЅР° СЃРєРѕСЂРѕСЃС‚РЅРѕРј РїРѕРµР·РґРµ В«РђС„СЂРѕСЃРёРѕР±В».', 'Р”Р»СЏ РєРѕРіРѕ: РїСѓС‚РµС€РµСЃС‚РІРµРЅРЅРёРєРё СЃ РѕРіСЂР°РЅРёС‡РµРЅРЅС‹Рј РІСЂРµРјРµРЅРµРј, Р¶РµР»Р°СЋС‰РёРµ СѓРІРёРґРµС‚СЊ РіР»Р°РІРЅС‹Рµ Р¶РµРјС‡СѓР¶РёРЅС‹ РЈР·Р±РµРєРёСЃС‚Р°РЅР°. Р¤РѕСЂРјР°С‚: СЌРєСЃРїСЂРµСЃСЃ-С‚СѓСЂ СЃ Р±С‹СЃС‚СЂС‹РјРё РїРµСЂРµРµР·РґР°РјРё РЅР° РїРѕРµР·РґРµ В«РђС„СЂРѕСЃРёРѕР±В». РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ (РѕСЂРёРµРЅС‚РёСЂРѕРІРѕС‡РЅС‹Р№ Р±СЋРґР¶РµС‚ РїСЂРѕРіСЂР°РјРј РѕС‚ $200).', array['РўСЂР°РЅСЃС„РµСЂС‹ РїРѕ РїСЂРѕРіСЂР°РјРјРµ','РџСЂРѕР¶РёРІР°РЅРёРµ 1 РЅРѕС‡СЊ РІ Р‘СѓС…Р°СЂРµ','Р—Р°РІС‚СЂР°Рє Рё СѓР¶РёРЅ','Р­РєСЃРєСѓСЂСЃРёРё СЃ РїСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Рј РіРёРґРѕРј','Р‘РёР»РµС‚С‹ РЅР° СЃРєРѕСЂРѕСЃС‚РЅРѕР№ РїРѕРµР·Рґ В«РђС„СЂРѕСЃРёРѕР±В»','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹ РІ РїР°РјСЏС‚РЅРёРєРё'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР°","description":"РЈС‚СЂРµРЅРЅСЏСЏ РІСЃС‚СЂРµС‡Р° РІ РѕС‚РµР»Рµ, С‚СЂР°РЅСЃС„РµСЂ РЅР° РІРѕРєР·Р°Р», СЃРєРѕСЂРѕСЃС‚РЅРѕР№ РїРѕРµР·Рґ РІ РЎР°РјР°СЂРєР°РЅРґ (2 С‡ 10 РјРёРЅ). РџСЂРѕРіСЂР°РјРјР°: РџР»РѕС‰Р°РґСЊ Р РµРіРёСЃС‚Р°РЅ, РњРµС‡РµС‚СЊ Р‘РёР±Рё-РҐР°РЅС‹Рј, РЎРёР°Р±СЃРєРёР№ Р±Р°Р·Р°СЂ, РћР±СЃРµСЂРІР°С‚РѕСЂРёСЏ РЈР»СѓРіР±РµРєР°, РќРµРєСЂРѕРїРѕР»СЊ РЁР°С…Рё-Р—РёРЅРґР°, РњР°РІР·РѕР»РµР№ Р“СѓСЂ-Р­РјРёСЂ. РЎРІРѕР±РѕРґРЅРѕРµ РІСЂРµРјСЏ. Р’РµС‡РµСЂРѕРј РїРѕРµР·Рґ РІ Р‘СѓС…Р°СЂСѓ (1,5 С‡Р°СЃР°), РЅРѕС‡С‘РІРєР° РІ РѕС‚РµР»Рµ."},{"day":2,"title":"Р‘СѓС…Р°СЂР° вЂ“ РўР°С€РєРµРЅС‚","description":"Р—Р°РІС‚СЂР°Рє. РЎС‚Р°СЂС‹Р№ РіРѕСЂРѕРґ Р‘СѓС…Р°СЂС‹ (Р®РќР•РЎРљРћ): РњР°РІР·РѕР»РµР№ РЎР°РјР°РЅРёРґРѕРІ, РњР°РІР·РѕР»РµР№ Р§Р°С€РјР°-РђСЋР±, РљСЂРµРїРѕСЃС‚СЊ РђСЂРє, РњРёРЅР°СЂРµС‚ РљР°Р»СЏРЅ Рё РєРѕРјРїР»РµРєСЃ РњРёСЂРё-РђСЂР°Р±, РњРµС‡РµС‚СЊ РњР°РіРѕРєРё-РђС‚С‚Р°СЂРё, РњРµРґСЂРµСЃРµ РЈР»СѓРіР±РµРєР° Рё РђР±РґСѓР»Р°Р·РёР·С…Р°РЅР°, РўРѕСЂРіРѕРІС‹Рµ РєСѓРїРѕР»Р°, РљРѕРјРїР»РµРєСЃ Р›СЏР±Рё-РҐР°СѓР·. РЎРІРѕР±РѕРґРЅРѕРµ РІСЂРµРјСЏ РґР»СЏ РїРѕРєСѓРїРѕРє. Р’РµС‡РµСЂРѕРј вЂ” РїРµСЂРµР»С‘С‚ РІ РўР°С€РєРµРЅС‚."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ СЂР°СЃСЃС‡РёС‚С‹РІР°РµС‚СЃСЏ РёРЅРґРёРІРёРґСѓР°Р»СЊРЅРѕ (С„РѕСЂРјР°С‚С‹: РёРЅРґРёРІРёРґСѓР°Р»СЊРЅС‹Р№, РіСЂСѓРїРїРѕРІРѕР№ РґРѕ 12 С‡РµР»РѕРІРµРє, СЃРµРјРµР№РЅС‹Р№).', 'РРЅС‚РµРЅСЃРёРІРЅС‹Р№ С‚СѓСЂ: РЎР°РјР°СЂРєР°РЅРґ Рё Р‘СѓС…Р°СЂР° (2 РґРЅСЏ / 1 РЅРѕС‡СЊ) вЂ” Dilrabo Travel', 'Р­РєСЃРїСЂРµСЃСЃ-С‚СѓСЂ РІ РЎР°РјР°СЂРєР°РЅРґ Рё Р‘СѓС…Р°СЂСѓ РЅР° РїРѕРµР·РґРµ РђС„СЂРѕСЃРёРѕР± РѕС‚ Dilrabo Travel.'),
  ('33333333-3333-4333-8333-333333330001', 'uz', 'Intensiv tur: Samarqand va Buxoro (2 kun / 1 kecha)', 'Toshkent вЂ“ Samarqand вЂ“ Buxoro вЂ“ Toshkent', 'Vaqti cheklangan sayyohlar uchun: В«AfrosiyobВ» tezyurar poyezdida O''zbekistonning asosiy durdonalari bo''ylab ekspress-tur.', 'Kimlar uchun: qisqa vaqt ichida Samarqand va Buxoroning eng muhim tarixiy obidalarini ko''rishni istagan sayyohlar uchun В«AfrosiyobВ» poyezdida qulay ekspress dastur.', array['Dastur bo''yicha transferlar','Buxoroda 1 kecha mehmonxonada yashash','Nonushta va kechki ovqat','Professional gid hamrohligidagi ekskursiyalar','В«AfrosiyobВ» poyezdi chiptalari','Obidalarga kirish chiptalari'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent вЂ“ Samarqand вЂ“ Buxoro","description":"Ertalab vokzalga transfer, Samarqandga tezyurar poyezd (2 soat 10 daq). Registon maydoni, Bibixonim masjidi, Siyob bozori, Ulug''bek rasadxonasi, Shohi Zinda, Go''ri Amir maqbarasi. Kechqurun Buxoroga poyezd (1,5 soat), mehmonxonada tunash."},{"day":2,"title":"Buxoro вЂ“ Toshkent","description":"Nonushta. Buxoro Eski shahri (YUNESKO): Somoniylar maqbarasi, Chashmai Ayyub, Ark qo''rg''oni, Minorai Kalon va Mir Arab, Magoki Attor, Ulug''bek va Abdulazizxon madrasalari, Savdo gumbazlari, Labi Hovuz. Kechqurun Toshkentga parvoz."}]'::jsonb, 'Narx so''rov bo''yicha hisoblanadi (individual, 12 kishigacha guruh yoki oilaviy format).', 'Intensiv tur: Samarqand va Buxoro вЂ” Dilrabo Travel', 'Afrosiyob poyezdida Samarqand va Buxoroga 2 kunlik ekspress tur.'),
  ('33333333-3333-4333-8333-333333330001', 'en', 'Intensive Tour: Samarkand and Bukhara (2 days / 1 night)', 'Tashkent вЂ“ Samarkand вЂ“ Bukhara вЂ“ Tashkent', 'For travelers short on time: an express cultural itinerary via the high-speed Afrosiyob train.', 'Ideal for visitors seeking Uzbekistan''s iconic UNESCO gems on a compact schedule via high-speed Afrosiyob rail.', array['All transfers','1 night accommodation in Bukhara','Breakfast and dinner','Guided excursions','Afrosiyob train tickets','Entrance fees'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent вЂ“ Samarkand вЂ“ Bukhara","description":"Morning transfer to the station and Afrosiyob train to Samarkand (2h 10m). Registan Square, Bibi-Khanym Mosque, Siyob Bazaar, Ulugh Beg Observatory, Shah-i-Zinda, Gur-e-Amir. Evening train to Bukhara (1.5h), overnight."},{"day":2,"title":"Bukhara вЂ“ Tashkent","description":"Breakfast. Old Town of Bukhara (UNESCO): Samanid Mausoleum, Chashma-Ayub, Ark Fortress, Kalyan Minaret & Mir-i-Arab, Magoki-Attori, Ulugh Beg & Abdulaziz Khan Madrasahs, Trading Domes, Lyabi-Hauz. Evening flight to Tashkent."}]'::jsonb, 'Price on request (Private, Small Group up to 12, or Family).', 'Intensive Tour: Samarkand & Bukhara вЂ” Dilrabo Travel', '2-day express tour to Samarkand and Bukhara via Afrosiyob train.'),
  ('33333333-3333-4333-8333-333333330002', 'ru', 'Р”РµРІСЏС‚РёРґРЅРµРІРЅРѕРµ РїРѕРµР·РґРЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ', 'РўР°С€РєРµРЅС‚ вЂ“ РљРѕРєР°РЅРґ вЂ“ РњР°СЂРіРёР»Р°РЅ вЂ“ Р РёС€С‚Р°РЅ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР°', 'Р”Р»СЏ С†РµРЅРёС‚РµР»РµР№ РєСѓР»СЊС‚СѓСЂРЅРѕРіРѕ С‚СѓСЂРёР·РјР°: РєРѕРјС„РѕСЂС‚РЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РЅР° РїРѕРµР·РґР°С… С‡РµСЂРµР· Р¤РµСЂРіР°РЅСЃРєСѓСЋ РґРѕР»РёРЅСѓ, РЎР°РјР°СЂРєР°РЅРґ Рё Р‘СѓС…Р°СЂСѓ.', 'Р”Р»СЏ РєРѕРіРѕ: С†РµРЅРёС‚РµР»Рё РєСѓР»СЊС‚СѓСЂРЅРѕРіРѕ С‚СѓСЂРёР·РјР°, Р¶РµР»Р°СЋС‰РёРµ РіР»СѓР±РѕРєРѕ РїРѕРіСЂСѓР·РёС‚СЊСЃСЏ РІ С‚СЂР°РґРёС†РёРё. Р¤РѕСЂРјР°С‚: РєРѕРјС„РѕСЂС‚РЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ СЃ РїРµСЂРµРµР·РґР°РјРё РЅР° РїРѕРµР·РґРµ, РїСЂРѕР¶РёРІР°РЅРёРµРј РІ РѕС‚РµР»СЏС… Рё РіРµСЃС‚С…Р°СѓСЃР°С…. РћСЃРѕР±РµРЅРЅРѕСЃС‚СЊ РїСЂРѕРіСЂР°РјРјС‹: РІРѕР·РјРѕР¶РЅРѕСЃС‚СЊ Р·Р°РєР°Р·Р°С‚СЊ РёРЅРґРёРІРёРґСѓР°Р»СЊРЅС‹Р№ С‚СѓСЂ РІ РЎР°РјР°СЂРєР°РЅРґ СЃ РґРѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹РјРё РґРЅСЏРјРё РІ РіРѕСЂРѕРґРµ.', array['Р’СЃРµ С‚СЂР°РЅСЃС„РµСЂС‹ Рё РїРµСЂРµРµР·РґС‹','РџСЂРѕР¶РёРІР°РЅРёРµ 8 РЅРѕС‡РµР№','РџРёС‚Р°РЅРёРµ (Р·Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹)','Р­РєСЃРєСѓСЂСЃРёРё СЃ РіРёРґРѕРј','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РџСЂРёР±С‹С‚РёРµ РІ РўР°С€РєРµРЅС‚","description":"Р’СЃС‚СЂРµС‡Р° РІ Р°СЌСЂРѕРїРѕСЂС‚Сѓ, РѕС‚РµР»СЊ, РѕР±Р·РѕСЂРЅР°СЏ СЌРєСЃРєСѓСЂСЃРёСЏ: РјРµС‚СЂРѕ, РєР°С‚РѕР»РёС‡РµСЃРєРёР№ РєРѕСЃС‚РµР», РЅРµРјРµС†РєР°СЏ РєРёСЂС…Р°, РјРµРґСЂРµСЃРµ РљСѓРєРµР»СЊРґР°С€, РєРѕРјРїР»РµРєСЃ РҐР°СЃС‚-РРјР°Рј, Р±Р°Р·Р°СЂ Р§РѕСЂ-РЎСѓ."},{"day":2,"title":"РўР°С€РєРµРЅС‚ вЂ“ РљРѕРєР°РЅРґ вЂ“ РњР°СЂРіРёР»Р°РЅ","description":"РџРѕРµР·РґРєР° РІ РљРѕРєР°РЅРґ (РґРІРѕСЂРµС† РҐСѓРґРѕСЏСЂ-С…Р°РЅР°, РјРµС‡РµС‚СЊ Р”Р¶СѓРјР°), РїРµСЂРµРµР·Рґ РІ РњР°СЂРіРёР»Р°РЅ, РїСЂРѕР¶РёРІР°РЅРёРµ РІ С‚СЂР°РґРёС†РёРѕРЅРЅРѕРј РіРµСЃС‚С…Р°СѓСЃРµ."},{"day":3,"title":"РњР°СЂРіРёР»Р°РЅ вЂ“ Р РёС€С‚Р°РЅ вЂ“ РўР°С€РєРµРЅС‚","description":"РЁС‘Р»РєРѕРІР°СЏ С„Р°Р±СЂРёРєР° В«РЃРґРіРѕСЂР»РёРєВ», РјР°СЃС‚РµСЂСЃРєР°СЏ СЂРёС€С‚Р°РЅСЃРєРѕР№ РєРµСЂР°РјРёРєРё, РІРѕР·РІСЂР°С‰РµРЅРёРµ РІ РўР°С€РєРµРЅС‚."},{"day":4,"title":"РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ","description":"РџРµСЂРµРµР·Рґ РїРѕРµР·РґРѕРј РІ РЎР°РјР°СЂРєР°РЅРґ, СЃРІРѕР±РѕРґРЅРѕРµ РІСЂРµРјСЏ."},{"day":5,"title":"РЎР°РјР°СЂРєР°РЅРґ вЂ” РґРµРЅСЊ СЌРєСЃРєСѓСЂСЃРёР№","description":"РњР°РІР·РѕР»РµР№ Р“СѓСЂ-Р­РјРёСЂ, РїР»РѕС‰Р°РґСЊ Р РµРіРёСЃС‚Р°РЅ (3 РјРµРґСЂРµСЃРµ), РјРµС‡РµС‚СЊ Р‘РёР±Рё-РҐР°РЅС‹Рј, Р±Р°Р·Р°СЂ, РЅРµРєСЂРѕРїРѕР»СЊ РЁР°С…Рё-Р—РёРЅРґР°, РѕР±СЃРµСЂРІР°С‚РѕСЂРёСЏ РЈР»СѓРіР±РµРєР°, СЂСѓРёРЅС‹ РђС„СЂРѕСЃРёР°Р±Р°."},{"day":6,"title":"РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР°","description":"РџРµСЂРµРµР·Рґ РїРѕРµР·РґРѕРј, СЂР°Р·РјРµС‰РµРЅРёРµ Рё СЃРІРѕР±РѕРґРЅРѕРµ РІСЂРµРјСЏ."},{"day":7,"title":"Р‘СѓС…Р°СЂР° вЂ” РїРѕРіСЂСѓР¶РµРЅРёРµ РІ РёСЃС‚РѕСЂРёСЋ","description":"РђРЅСЃР°РјР±Р»СЊ РџРѕРё-РљР°Р»СЏРЅ, РєСЂРµРїРѕСЃС‚СЊ РђСЂРє, РїР»РѕС‰Р°РґСЊ Р›СЏР±Рё-РҐР°СѓР·, РјР°РІР·РѕР»РµР№ РЎР°РјР°РЅРё. Р’РµС‡РµСЂРѕРј вЂ” СѓР¶РёРЅ СЃ РЅР°С†РёРѕРЅР°Р»СЊРЅС‹Рј С€РѕСѓ."},{"day":8,"title":"Р‘СѓС…Р°СЂР° вЂ“ РўР°С€РєРµРЅС‚","description":"РЎРІРѕР±РѕРґРЅРѕРµ СѓС‚СЂРѕ, РїРѕСЃР»Рµ РѕР±РµРґР° РІРѕР·РІСЂР°С‰РµРЅРёРµ РїРѕРµР·РґРѕРј РІ РўР°С€РєРµРЅС‚."},{"day":9,"title":"Р’С‹Р»РµС‚","description":"РўСЂР°РЅСЃС„РµСЂ РІ Р°СЌСЂРѕРїРѕСЂС‚."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'Р”РµРІСЏС‚РёРґРЅРµРІРЅРѕРµ РїРѕРµР·РґРЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ вЂ” Dilrabo Travel', '9 РґРЅРµР№ РЅР° РїРѕРµР·РґР°С… РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ: РўР°С€РєРµРЅС‚, РљРѕРєР°РЅРґ, РњР°СЂРіРёР»Р°РЅ, Р РёС€С‚Р°РЅ, РЎР°РјР°СЂРєР°РЅРґ Рё Р‘СѓС…Р°СЂР°.'),
  ('33333333-3333-4333-8333-333333330002', 'uz', 'O''zbekiston bo''ylab 9 kunlik poyezd sayohati', 'Toshkent вЂ“ Qo''qon вЂ“ Marg''ilon вЂ“ Rishton вЂ“ Samarqand вЂ“ Buxoro', 'Madaniy turizm ixlosmandlari uchun: poyezdda Farg''ona vodiysi, Samarqand va Buxoro bo''ylab chuqur sayohat.', 'An''analarga chuqur sho''ng''ishni istaganlar uchun poyezdda qulay sayohat, mehmonxona va an''anaviy mehmon uylarida yashash hamda Samarqandda qo''shimcha kunlar qo''shish imkoniyati.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3вЂ“4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkentga kelish","description":"Aeroportda kutib olish, mehmonxona, shahar bo''ylab ekskursiya: metro, Ko''kaldosh madrasasi, Hast Imom majmuasi, Chorsu bozori."},{"day":2,"title":"Toshkent вЂ“ Qo''qon вЂ“ Marg''ilon","description":"Qo''qonda Xudoyorxon saroyi va Juma masjidi, Marg''ilonga o''tish va an''anaviy mehmon uyida tunash."},{"day":3,"title":"Marg''ilon вЂ“ Rishton вЂ“ Toshkent","description":"В«YodgorlikВ» ipakchilik fabrikasi, Rishton kulolchilik ustaxonasi, Toshkentga qaytish."},{"day":4,"title":"Toshkent вЂ“ Samarqand","description":"Samarqandga poyezdda safar, erkin vaqt."},{"day":5,"title":"Samarqand вЂ” ekskursiya kuni","description":"Go''ri Amir, Registon maydoni, Bibixonim, Siyob bozori, Shohi Zinda, Ulug''bek rasadxonasi, Afrosiyob."},{"day":6,"title":"Samarqand вЂ“ Buxoro","description":"Buxoroga poyezdda kelish va joylashish."},{"day":7,"title":"Buxoro вЂ” tarixga sho''ng''ish","description":"Poi Kalon majmuasi, Ark qo''rg''oni, Labi Hovuz, Somoniylar maqbarasi, milliy shou bilan kechki ovqat."},{"day":8,"title":"Buxoro вЂ“ Toshkent","description":"Erkin tong, tushdan keyin Toshkentga poyezd."},{"day":9,"title":"Uchib ketish","description":"Aeroportga transfer."}]'::jsonb, 'Narx so''rov bo''yicha.', 'O''zbekiston bo''ylab 9 kunlik poyezd sayohati вЂ” Dilrabo Travel', 'Toshkent, Qo''qon, Marg''ilon, Rishton, Samarqand va Buxoro bo''ylab 9 kunlik tur.'),
  ('33333333-3333-4333-8333-333333330002', 'en', 'A Nine-Day Train Journey Through Uzbekistan', 'Tashkent вЂ“ Kokand вЂ“ Margilan вЂ“ Rishtan вЂ“ Samarkand вЂ“ Bukhara', 'For cultural travelers seeking deep immersion: comfortable rail travel across Fergana Valley, Samarkand, and Bukhara.', 'Comfortable rail journey staying in boutique hotels and traditional guesthouses with optional extra days in Samarkand.', array['Airport meet & greet and farewell transfer','All program transfers','3вЂ“4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Arrival in Tashkent","description":"Airport pickup, hotel check-in, city tour: Tashkent Metro, Kukeldash Madrasah, Khast-Imam Complex, Chorsu Bazaar."},{"day":2,"title":"Tashkent вЂ“ Kokand вЂ“ Margilan","description":"Visit Khudayar Khan Palace & Juma Mosque in Kokand, transfer to Margilan, overnight in a traditional guesthouse."},{"day":3,"title":"Margilan вЂ“ Rishtan вЂ“ Tashkent","description":"Yodgorlik silk factory, Rishtan pottery workshop, return to Tashkent."},{"day":4,"title":"Tashkent вЂ“ Samarkand","description":"Train to Samarkand, leisure time."},{"day":5,"title":"Samarkand Highlights","description":"Gur-e-Amir, Registan Square, Bibi-Khanym, Siyob Bazaar, Shah-i-Zinda, Ulugh Beg Observatory, Afrosiyob."},{"day":6,"title":"Samarkand вЂ“ Bukhara","description":"Train to Bukhara, check-in."},{"day":7,"title":"Bukhara Heritage","description":"Po-i-Kalyan, Ark Fortress, Lyabi-Hauz, Samanid Mausoleum, evening dinner with folklore show."},{"day":8,"title":"Bukhara вЂ“ Tashkent","description":"Free morning, afternoon train to Tashkent."},{"day":9,"title":"Departure","description":"Airport transfer."}]'::jsonb, 'Price on request.', '9-Day Train Journey Through Uzbekistan вЂ” Dilrabo Travel', '9-day Uzbekistan rail tour covering Fergana Valley, Samarkand, and Bukhara.'),
  ('33333333-3333-4333-8333-333333330003', 'ru', 'РћС‡Р°СЂРѕРІР°РЅРёРµ РЈР·Р±РµРєРёСЃС‚Р°РЅР° (8 РґРЅРµР№)', 'РўР°С€РєРµРЅС‚ вЂ“ РЈСЂРіРµРЅС‡ вЂ“ РҐРёРІР° вЂ“ Р‘СѓС…Р°СЂР° вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ РўР°С€РєРµРЅС‚', 'Р”Р»СЏ РїСѓС‚РµС€РµСЃС‚РІРµРЅРЅРёРєРѕРІ, Р¶РµР»Р°СЋС‰РёС… СѓРІРёРґРµС‚СЊ РјР°РєСЃРёРјСѓРј Р·Р° РѕРїС‚РёРјР°Р»СЊРЅРѕРµ РІСЂРµРјСЏ: РҐРёРІР°, РїСѓСЃС‚С‹РЅСЏ РљС‹Р·С‹Р»РєСѓРј, Р‘СѓС…Р°СЂР° Рё РЎР°РјР°СЂРєР°РЅРґ.', 'РЎР±Р°Р»Р°РЅСЃРёСЂРѕРІР°РЅРЅР°СЏ РїСЂРѕРіСЂР°РјРјР° СЃ РїРµСЂРµР»С‘С‚Р°РјРё, РїРѕРµР·РґР°РјРё Рё РєРѕРјС„РѕСЂС‚РЅС‹РјРё РїРµСЂРµРµР·РґР°РјРё С‡РµСЂРµР· РіР»Р°РІРЅС‹Рµ РіРѕСЂРѕРґР° Р’РµР»РёРєРѕРіРѕ РЁС‘Р»РєРѕРІРѕРіРѕ РїСѓС‚Рё.', array['Р’СЃС‚СЂРµС‡Р° Рё РїСЂРѕРІРѕРґС‹ РІ Р°СЌСЂРѕРїРѕСЂС‚Сѓ','Р’СЃРµ С‚СЂР°РЅСЃС„РµСЂС‹ РїРѕ РїСЂРѕРіСЂР°РјРјРµ','РџСЂРѕР¶РёРІР°РЅРёРµ РІ РѕС‚РµР»СЏС… 3вЂ“4*','Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹','РџСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Рµ РіРёРґС‹','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹ РІ РјСѓР·РµРё','РўСѓСЂРёСЃС‚РёС‡РµСЃРєР°СЏ СЃС‚СЂР°С…РѕРІРєР°'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РџСЂРёР±С‹С‚РёРµ РІ РўР°С€РєРµРЅС‚","description":"Р’СЃС‚СЂРµС‡Р° РІ Р°СЌСЂРѕРїРѕСЂС‚Сѓ, С‚СЂР°РЅСЃС„РµСЂ РІ РѕС‚РµР»СЊ, РѕС‚РґС‹С…."},{"day":2,"title":"РўР°С€РєРµРЅС‚ вЂ“ РЈСЂРіРµРЅС‡ вЂ“ РҐРёРІР°","description":"РЈС‚СЂРµРЅРЅСЏСЏ СЌРєСЃРєСѓСЂСЃРёСЏ РїРѕ РўР°С€РєРµРЅС‚Сѓ (РҐР°СЃС‚-РРјР°Рј, Р§РѕСЂСЃСѓ, РїР»РѕС‰Р°РґСЊ РќРµР·Р°РІРёСЃРёРјРѕСЃС‚Рё). РџРµСЂРµР»С‘С‚ РІ РЈСЂРіРµРЅС‡ Рё РїРµСЂРµРµР·Рґ РІ РҐРёРІСѓ (35 РєРј)."},{"day":3,"title":"РҐРёРІР° вЂ“ РС‡Р°РЅ-РљР°Р»Р°","description":"Р¦РµР»С‹Р№ РґРµРЅСЊ РІРѕ РІРЅСѓС‚СЂРµРЅРЅРµРј РіРѕСЂРѕРґРµ РҐРёРІС‹ (Р®РќР•РЎРљРћ): СѓР»РѕС‡РєРё, РјРµС‡РµС‚Рё Рё РєР°СЂР°РІР°РЅ-СЃР°СЂР°Рё."},{"day":4,"title":"РҐРёРІР° вЂ“ Р‘СѓС…Р°СЂР° С‡РµСЂРµР· РїСѓСЃС‚С‹РЅСЋ","description":"РџРµСЂРµРµР·Рґ С‡РµСЂРµР· РїСѓСЃС‚С‹РЅСЋ РљС‹Р·С‹Р»РєСѓРј (420 РєРј), РѕР±РµРґ РІ С‡Р°Р№С…Р°РЅРµ, РІРµС‡РµСЂРЅРµРµ РїСЂРёР±С‹С‚РёРµ РІ Р‘СѓС…Р°СЂСѓ."},{"day":5,"title":"Р‘СѓС…Р°СЂР° вЂ” СЌРєСЃРєСѓСЂСЃРёСЏ","description":"РњР°РІР·РѕР»РµР№ РЎР°РјР°РЅРё, РњРёСЂРё-РђСЂР°Р±, Р›СЏР±Рё-РҐР°СѓР·, РєСѓРїРѕР»Р° Рё РјРµРґСЂРµСЃРµ. РЈР¶РёРЅ СЃ РЅР°С†РёРѕРЅР°Р»СЊРЅС‹Рј С€РѕСѓ."},{"day":6,"title":"Р‘СѓС…Р°СЂР° вЂ“ РЎР°РјР°СЂРєР°РЅРґ","description":"РљР°СЂР°РІР°РЅ-СЃР°СЂР°Р№ Р Р°Р±Р±Р°С‚Рё-РњР°Р»РёРє РїРѕ РїСѓС‚Рё. РџР»РѕС‰Р°РґСЊ Р РµРіРёСЃС‚Р°РЅ Рё РјР°РІР·РѕР»РµР№ Р“СѓСЂ-Р­РјРёСЂ."},{"day":7,"title":"РЎР°РјР°СЂРєР°РЅРґ вЂ“ РўР°С€РєРµРЅС‚","description":"РњР°СЃС‚РµСЂСЃРєР°СЏ Р±СѓРјР°РіРё, РѕР±СЃРµСЂРІР°С‚РѕСЂРёСЏ РЈР»СѓРіР±РµРєР°, РЁР°С…Рё-Р—РёРЅРґР°, Р‘РёР±Рё-РҐР°РЅС‹Рј, РЎРёР°Р±СЃРєРёР№ Р±Р°Р·Р°СЂ. Р’РµС‡РµСЂРѕРј РїРѕРµР·Рґ РІ РўР°С€РєРµРЅС‚."},{"day":8,"title":"Р’С‹Р»РµС‚","description":"РўСЂР°РЅСЃС„РµСЂ РІ Р°СЌСЂРѕРїРѕСЂС‚."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'РћС‡Р°СЂРѕРІР°РЅРёРµ РЈР·Р±РµРєРёСЃС‚Р°РЅР° (8 РґРЅРµР№) вЂ” Dilrabo Travel', 'РљР»Р°СЃСЃРёС‡РµСЃРєРёР№ С‚СѓСЂ РЅР° 8 РґРЅРµР№: РўР°С€РєРµРЅС‚, РҐРёРІР°, Р‘СѓС…Р°СЂР° Рё РЎР°РјР°СЂРєР°РЅРґ.'),
  ('33333333-3333-4333-8333-333333330003', 'uz', 'O''zbekiston jozibasi (8 kun)', 'Toshkent вЂ“ Urganch вЂ“ Xiva вЂ“ Buxoro вЂ“ Samarqand вЂ“ Toshkent', 'Optimal vaqt ichida maksimal taassurotlar: Xiva (Ichan-Qal''a), Qizilqum cho''li, Buxoro va Samarqand.', 'Aviareyslar, poyezdlar va qulay transferlar bilan uyg''unlashtirilgan 8 kunlik klassik sayohat dasturi.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3вЂ“4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkentga kelish","description":"Aeroportda kutib olish, mehmonxonaga joylashish."},{"day":2,"title":"Toshkent вЂ“ Urganch вЂ“ Xiva","description":"Toshkent ekskursiyasi va Urganchga parvoz, Xivaga transfer."},{"day":3,"title":"Xiva вЂ“ Ichan-Qal''a","description":"YUNESKO ro''yxatidagi qadimiy Xiva bo''ylab to''liq kun."},{"day":4,"title":"Xiva вЂ“ Buxoro","description":"Qizilqum cho''li orqali sayohat va Buxoroga yetib kelish."},{"day":5,"title":"Buxoro","description":"Somoniylar maqbarasi, Mir Arab, Labi Hovuz va milliy shou."},{"day":6,"title":"Buxoro вЂ“ Samarqand","description":"Raboti Malik karvonsaroyi, Registon va Go''ri Amir."},{"day":7,"title":"Samarqand вЂ“ Toshkent","description":"Qog''oz ustaxonasi, Ulug''bek rasadxonasi, Shohi Zinda, Toshkentga poyezd."},{"day":8,"title":"Uchib ketish","description":"Aeroportga transfer."}]'::jsonb, 'Narx so''rov bo''yicha.', 'O''zbekiston jozibasi (8 kun) вЂ” Dilrabo Travel', 'Toshkent, Xiva, Buxoro va Samarqand bo''ylab 8 kunlik tur.'),
  ('33333333-3333-4333-8333-333333330003', 'en', 'The Charm of Uzbekistan (8 days)', 'Tashkent вЂ“ Urgench вЂ“ Khiva вЂ“ Bukhara вЂ“ Samarkand вЂ“ Tashkent', 'Balanced 8-day discovery covering Tashkent, Khiva, the Kyzylkum Desert, Bukhara, and Samarkand.', 'A well-paced itinerary combining domestic flights, high-speed trains, and scenic desert transfers.', array['Airport meet & greet and farewell transfer','All program transfers','3вЂ“4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent Arrival","description":"Airport pickup and hotel rest."},{"day":2,"title":"Tashkent вЂ“ Urgench вЂ“ Khiva","description":"Tashkent sightseeing and flight to Urgench."},{"day":3,"title":"Khiva вЂ“ Ichan Kala","description":"Full day inside UNESCO-listed Ichan Kala."},{"day":4,"title":"Khiva вЂ“ Bukhara","description":"Drive across Kyzylkum Desert (420 km) to Bukhara."},{"day":5,"title":"Bukhara Tour","description":"Historic ensembles, domes, and traditional evening show."},{"day":6,"title":"Bukhara вЂ“ Samarkand","description":"Rabat-i-Malik stopover, Registan Square, and Gur-e-Amir."},{"day":7,"title":"Samarkand вЂ“ Tashkent","description":"Paper mill, Observatory, Shah-i-Zinda, and evening train."},{"day":8,"title":"Departure","description":"Airport transfer."}]'::jsonb, 'Price on request.', 'The Charm of Uzbekistan (8 days) вЂ” Dilrabo Travel', '8-day classic Uzbekistan tour across Khiva, Bukhara, and Samarkand.'),
  ('33333333-3333-4333-8333-333333330004', 'ru', 'Р—РѕР»РѕС‚РѕР№ РўСЂРµСѓРіРѕР»СЊРЅРёРє: РЈР·Р±РµРєРёСЃС‚Р°РЅ, РўР°РґР¶РёРєРёСЃС‚Р°РЅ, РљС‹СЂРіС‹Р·СЃС‚Р°РЅ', 'Р¤РµСЂРіР°РЅР° вЂ“ РљРѕРєР°РЅРґ вЂ“ Р РёС€С‚Р°РЅ вЂ“ РҐСѓРґР¶Р°РЅРґ вЂ“ РњР°СЂРіРёР»Р°РЅ вЂ“ РћС€', 'РђСѓС‚РµРЅС‚РёС‡РЅС‹Р№ РѕРїС‹С‚ Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё РІРЅРµ СЃС‚Р°РЅРґР°СЂС‚РЅС‹С… РјР°СЂС€СЂСѓС‚РѕРІ: Р¤РµСЂРіР°РЅСЃРєР°СЏ РґРѕР»РёРЅР°, РҐСѓРґР¶Р°РЅРґ Рё РіРѕСЂС‹ РљС‹СЂРіС‹Р·СЃС‚Р°РЅР°.', 'Р­С‚РѕС‚ С‚СѓСЂ СЂР°СЃСЃС‡РёС‚Р°РЅ РЅР° РїСѓС‚РµС€РµСЃС‚РІРµРЅРЅРёРєРѕРІ, РёС‰СѓС‰РёС… Р°СѓС‚РµРЅС‚РёС‡РЅРѕСЃС‚СЊ, РєРѕРјС„РѕСЂС‚ Рё РіР»СѓР±РѕРєРѕРµ РєСѓР»СЊС‚СѓСЂРЅРѕРµ РїРѕРіСЂСѓР¶РµРЅРёРµ, вЂ” РЅР°СЃС‚РѕСЏС‰РёР№ РѕРїС‹С‚ Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё С‡РµСЂРµР· С‚СЂРё СЃС‚СЂР°РЅС‹.', array['Р’СЃРµ С‚СЂР°РЅСЃС„РµСЂС‹ Рё РїРµСЂРµРµР·РґС‹ РЅР° РєРѕРјС„РѕСЂС‚РЅРѕРј С‚СЂР°РЅСЃРїРѕСЂС‚Рµ','РџСЂРѕР¶РёРІР°РЅРёРµ 8 РЅРѕС‡РµР№','Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹','Р­РєСЃРєСѓСЂСЃРёРё СЃ РіРёРґРѕРј','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"Р¤РµСЂРіР°РЅР° вЂ“ РљРѕРєР°РЅРґ","description":"Р’СЃС‚СЂРµС‡Р° РІ Р°СЌСЂРѕРїРѕСЂС‚Сѓ Р¤РµСЂРіР°РЅС‹, С‚СЂР°РЅСЃС„РµСЂ РІ РљРѕРєР°РЅРґ, СѓР¶РёРЅ."},{"day":2,"title":"РљРѕРєР°РЅРґ Рё РєРµСЂР°РјРёРєР° Р РёС€С‚Р°РЅР°","description":"Р”РІРѕСЂРµС† РҐСѓРґРѕСЏСЂ-С…Р°РЅР°, РјРµРґСЂРµСЃРµ РќРѕСЂР±СѓС‚Р°Р±РёР№ Рё РјР°СЃС‚РµСЂСЃРєР°СЏ РђР»РёС€РµСЂР° РќР°Р·РёСЂРѕРІР° РІ Р РёС€С‚Р°РЅРµ."},{"day":3,"title":"РљРѕРєР°РЅРґ вЂ“ РҐСѓРґР¶Р°РЅРґ (РўР°РґР¶РёРєРёСЃС‚Р°РЅ)","description":"РџРµСЂРµРµР·Рґ С‡РµСЂРµР· РіСЂР°РЅРёС†Сѓ РІ РҐСѓРґР¶Р°РЅРґ, СЂР°Р·РјРµС‰РµРЅРёРµ Рё СѓР¶РёРЅ."},{"day":4,"title":"РҐСѓРґР¶Р°РЅРґ","description":"РљСЂРµРїРѕСЃС‚СЊ Рё РјСѓР·РµР№ РЎРѕРіРґР°, РјР°РІР·РѕР»РµР№ С€РµР№С…Р° РњСѓСЃР»РёС…РёРґРґРёРЅР°, Р±Р°Р·Р°СЂ РџР°РЅРґР¶С€Р°РЅР±Рµ."},{"day":5,"title":"РҐСѓРґР¶Р°РЅРґ вЂ“ РњР°СЂРіРёР»Р°РЅ вЂ“ Р¤РµСЂРіР°РЅР°","description":"РњР°СЂРіРёР»Р°РЅСЃРєР°СЏ С€С‘Р»РєРѕРІР°СЏ С„Р°Р±СЂРёРєР°, РІРѕР·РІСЂР°С‰РµРЅРёРµ РІ Р¤РµСЂРіР°РЅСѓ."},{"day":6,"title":"Р¤РµСЂРіР°РЅР° вЂ“ РћС€ (РљС‹СЂРіС‹Р·СЃС‚Р°РЅ)","description":"РџРµСЂРµРµР·Рґ РІ РћС€, РіРѕСЂР° РЎСѓР»РµР№РјР°РЅ-РўРѕРѕ (Р®РќР•РЎРљРћ) Рё Р±Р°Р·Р°СЂ Р”Р¶Р°Р№РјР°."},{"day":7,"title":"РћС€ вЂ“ Р“РѕСЂРЅР°СЏ СЌРєСЃРєСѓСЂСЃРёСЏ","description":"Р’С‹РµР·Рґ РІ РіРѕСЂС‹ РљС‹СЂРіС‹Р·СЃС‚Р°РЅР°, СЂР°Р№РѕРЅ Alpine Dome."},{"day":8,"title":"РћС€ вЂ“ РћС‚СЉРµР·Рґ","description":"РўСЂР°РЅСЃС„РµСЂ РІ Р°СЌСЂРѕРїРѕСЂС‚ РћС€Р°."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'Р—РѕР»РѕС‚РѕР№ РўСЂРµСѓРіРѕР»СЊРЅРёРє: РЈР·Р±РµРєРёСЃС‚Р°РЅ, РўР°РґР¶РёРєРёСЃС‚Р°РЅ, РљС‹СЂРіС‹Р·СЃС‚Р°РЅ вЂ” Dilrabo Travel', '8-РґРЅРµРІРЅС‹Р№ С‚СѓСЂ РїРѕ С‚СЂС‘Рј СЃС‚СЂР°РЅР°Рј Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё РѕС‚ Dilrabo Travel.'),
  ('33333333-3333-4333-8333-333333330004', 'uz', 'Oltin Uchburchak: O''zbekiston, Tojikiston, Qirg''iziston', 'Farg''ona вЂ“ Qo''qon вЂ“ Rishton вЂ“ Xo''jand вЂ“ Marg''ilon вЂ“ O''sh', 'Markaziy Osiyoning 3 mamlakati bo''ylab haqiqiy madaniy va tog'' sayohati (8 kun).', 'Farg''ona vodiysi hunarmandchiligi, Tojikistondagi qadimiy Xo''jand va Qirg''izistonning O''sh hamda tog'' manzaralarini birlashtirgan noyob marshrut.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3вЂ“4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Farg''ona вЂ“ Qo''qon","description":"Farg''ona aeroportida kutib olish, Qo''qonga transfer."},{"day":2,"title":"Qo''qon va Rishton","description":"Xudoyorxon saroyi va Rishtondagi Alisher Nazirov kulolchilik ustaxonasi."},{"day":3,"title":"Qo''qon вЂ“ Xo''jand","description":"Tojikiston chegarasidan o''tib Xo''jandga joylashish."},{"day":4,"title":"Xo''jand ekskursiyasi","description":"Xo''jand qal''asi, So''g''d muzeyi va Panjshanba bozori."},{"day":5,"title":"Xo''jand вЂ“ Marg''ilon вЂ“ Farg''ona","description":"Marg''ilon ipak fabrikasi va Farg''onaga qaytish."},{"day":6,"title":"Farg''ona вЂ“ O''sh (Qirg''iziston)","description":"Sulaymon-Too tog''i (YUNESKO) va Jayma bozori."},{"day":7,"title":"O''sh вЂ“ Tog'' sayohati","description":"Qirg''iziston tog''lari va Alpine Dome hududi."},{"day":8,"title":"O''sh вЂ“ Jo''nab ketish","description":"O''sh aeroportiga transfer."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Oltin Uchburchak: 3 mamlakat bo''ylab tur вЂ” Dilrabo Travel', 'O''zbekiston, Tojikiston va Qirg''iziston bo''ylab 8 kunlik sayohat.'),
  ('33333333-3333-4333-8333-333333330004', 'en', 'Golden Triangle: Uzbekistan, Tajikistan, Kyrgyzstan', 'Fergana вЂ“ Kokand вЂ“ Rishtan вЂ“ Khujand вЂ“ Margilan вЂ“ Osh', 'Authentic Central Asia off the beaten track across three neighboring republics (8 days).', 'Designed for travelers seeking genuine cultural immersion across the Fergana Valley, Khujand, and Osh.', array['Airport meet & greet and farewell transfer','All program transfers','3вЂ“4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Fergana вЂ“ Kokand","description":"Arrival in Fergana and transfer to Kokand."},{"day":2,"title":"Kokand & Rishtan","description":"Khudayar Khan Palace and Rishtan ceramics master workshop."},{"day":3,"title":"Kokand вЂ“ Khujand","description":"Cross into Tajikistan and settle in Khujand."},{"day":4,"title":"Khujand Discovery","description":"Khujand Fortress, Sughd Museum, and Panjshanbe Bazaar."},{"day":5,"title":"Khujand вЂ“ Margilan вЂ“ Fergana","description":"Margilan silk factory visit and drive to Fergana."},{"day":6,"title":"Fergana вЂ“ Osh (Kyrgyzstan)","description":"Sulaiman-Too Sacred Mountain (UNESCO) & Jayma Bazaar."},{"day":7,"title":"Osh Mountain Excursion","description":"Day trip to Kyrgyzstan highlands (Alpine Dome)."},{"day":8,"title":"Departure from Osh","description":"Airport transfer."}]'::jsonb, 'Price on request.', 'Golden Triangle 3-Country Central Asia Tour вЂ” Dilrabo Travel', '8-day cross-border tour in Uzbekistan, Tajikistan, and Kyrgyzstan.'),
  ('33333333-3333-4333-8333-333333330005', 'ru', 'РЈРјСЂР° РџР»СЋСЃ РЈР·Р±РµРєРёСЃС‚Р°РЅ (4 РґРЅСЏ)', 'РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ РђРјРёСЂСЃР°Р№', 'РЎРѕС‡РµС‚Р°РЅРёРµ РґСѓС…РѕРІРЅС‹С… Р·РёСЏСЂР°С‚РѕРІ РІ РЎР°РјР°СЂРєР°РЅРґРµ СЃ РёСЃС‚РѕСЂРёС‡РµСЃРєРѕР№ РїСЂРѕРіСЂР°РјРјРѕР№ Рё РіРѕСЂРЅС‹Рј РєСѓСЂРѕСЂС‚РѕРј РђРјРёСЂСЃР°Р№.', 'Р­С‚РѕС‚ С‚СѓСЂ СЃРѕС‡РµС‚Р°РµС‚ РґСѓС…РѕРІРЅС‹Рµ Р·РёСЏСЂР°С‚С‹ РІ РЎР°РјР°СЂРєР°РЅРґРµ СЃ РЅР°СЃС‹С‰РµРЅРЅРѕР№ РёСЃС‚РѕСЂРёС‡РµСЃРєРѕР№ РїСЂРѕРіСЂР°РјРјРѕР№ Рё РєРѕРјС„РѕСЂС‚РЅС‹Рј РѕС‚РґС‹С…РѕРј РІ РіРѕСЂР°С… РђРјРёСЂСЃР°СЏ.', array['Р’СЃРµ С‚СЂР°РЅСЃС„РµСЂС‹ Рё РїРµСЂРµРµР·РґС‹','РџСЂРѕР¶РёРІР°РЅРёРµ 3 РЅРѕС‡Рё','РџРёС‚Р°РЅРёРµ (Р·Р°РІС‚СЂР°Рє, РѕР±РµРґ Рё СѓР¶РёРЅ)','Р­РєСЃРєСѓСЂСЃРёРё СЃ РіРёРґРѕРј','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РўР°С€РєРµРЅС‚","description":"РџСЂРёР±С‹С‚РёРµ, С‚СЂР°РЅСЃС„РµСЂ РІ РѕС‚РµР»СЊ, С…Р°Р»СЏР»СЊРЅС‹Р№ СѓР¶РёРЅ, Tashkent City Mall Рё Magic City."},{"day":2,"title":"РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ РўР°С€РєРµРЅС‚","description":"РџРѕРµР·Рґ В«РђС„СЂРѕСЃРёР°Р±В», РєРѕРјРїР»РµРєСЃ РРјР°РјР° Р°Р»СЊ-Р‘СѓС…Р°СЂРё, РґР¶СѓРјР°-РЅР°РјР°Р·, Р РµРіРёСЃС‚Р°РЅ, Р‘РёР±Рё-РҐР°РЅС‹Рј, Р±Р°Р·Р°СЂ РЎРёР°Р±."},{"day":3,"title":"РўР°С€РєРµРЅС‚ (РђРјРёСЂСЃР°Р№)","description":"Р“РѕСЂРЅС‹Р№ РєСѓСЂРѕСЂС‚ РђРјРёСЂСЃР°Р№, РєР°РЅР°С‚РЅР°СЏ РґРѕСЂРѕРіР° Рё РїРѕСЃРµС‰РµРЅРёРµ РѕР»РµРЅСЊРµР№ С„РµСЂРјС‹."},{"day":4,"title":"РўР°С€РєРµРЅС‚","description":"РљРѕРјРїР»РµРєСЃ РҐР°Р·СЂР°С‚Рё РРјР°Рј (РљРѕСЂР°РЅ РЈСЃРјР°РЅР°), Р±Р°Р·Р°СЂ Р§РѕСЂСЃСѓ, РїР»РѕС‰Р°РґСЊ РђРјРёСЂ РўРµРјСѓСЂР°."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'РЈРјСЂР° РџР»СЋСЃ РЈР·Р±РµРєРёСЃС‚Р°РЅ (4 РґРЅСЏ) вЂ” Dilrabo Travel', 'Р”СѓС…РѕРІРЅС‹Р№ Р·РёСЏСЂР°С‚-С‚СѓСЂ: РўР°С€РєРµРЅС‚, РЎР°РјР°СЂРєР°РЅРґ (РРјР°Рј Р°Р»СЊ-Р‘СѓС…Р°СЂРё) Рё РђРјРёСЂСЃР°Р№.'),
  ('33333333-3333-4333-8333-333333330005', 'uz', 'Umra Plyus O''zbekiston (4 kun)', 'Toshkent вЂ“ Samarqand вЂ“ Amirsoy', 'Samarqanddagi ma''naviy ziyoratlar, tarixiy dastur va Amirsoy tog'' kurortida dam olish.', 'Ushbu tur Imom al-Buxoriy ziyorati, Toshkentdagi Hazrati Imom majmuasi va Amirsoy tog'' kurortini birlashtiradi.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3вЂ“4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent","description":"Kutib olish, halol kechki ovqat, Tashkent City Mall va Magic City."},{"day":2,"title":"Toshkent вЂ“ Samarqand вЂ“ Toshkent","description":"Afrosiyob poyezdi, Imom al-Buxoriy majmuasi, Registon va Siyob bozori."},{"day":3,"title":"Amirsoy","description":"Amirsoy tog'' kurorti, dor yo''li va bug''ular fermasi."},{"day":4,"title":"Toshkent","description":"Hazrati Imom majmuasi (Usmon Qur''oni), Chorsu bozori."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Umra Plyus O''zbekiston (4 kun) вЂ” Dilrabo Travel', 'Samarqand ziyorati va Amirsoy tog'' sayohati.'),
  ('33333333-3333-4333-8333-333333330005', 'en', 'Umrah Plus Uzbekistan (4 days)', 'Tashkent вЂ“ Samarkand вЂ“ Amirsoy', 'Spiritual Ziyarat in Samarkand combined with heritage landmarks and Amirsoy mountain resort.', 'Combines Imam al-Bukhari Ziyarat in Samarkand, Khazrati Imam Complex in Tashkent, and Amirsoy alpine excursion.', array['Airport meet & greet and farewell transfer','All program transfers','3вЂ“4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent","description":"Arrival, halal dinner, Tashkent City Mall & Magic City."},{"day":2,"title":"Tashkent вЂ“ Samarkand вЂ“ Tashkent","description":"Afrosiyob train, Imam al-Bukhari Complex, Registan, Bibi-Khanym."},{"day":3,"title":"Amirsoy","description":"Mountain resort cable car and deer farm visit."},{"day":4,"title":"Tashkent","description":"Khazrati Imam Complex (Uthman Quran) & Chorsu Bazaar."}]'::jsonb, 'Price on request.', 'Umrah Plus Uzbekistan (4 days) вЂ” Dilrabo Travel', '4-day Ziyarat and Amirsoy tour in Uzbekistan.'),
  ('33333333-3333-4333-8333-333333330006', 'ru', 'Uzbekistan Ziarah + Р¤РµСЂРіР°РЅР° (10 РґРЅРµР№)', 'РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР° вЂ“ РђРјРёСЂСЃР°Р№ вЂ“ Р¤РµСЂРіР°РЅР° вЂ“ РќР°РјР°РЅРіР°РЅ', 'Р”СѓС…РѕРІРЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РїРѕ СЃРІСЏС‚С‹Рј РіРѕСЂРѕРґР°Рј РЈР·Р±РµРєРёСЃС‚Р°РЅР° Рё СЃРІСЏС‚С‹РЅСЏРј Р¤РµСЂРіР°РЅСЃРєРѕР№ РґРѕР»РёРЅС‹ СЃ РіР»Р°РІРЅС‹Рј Р·РёСЏСЂР°С‚РѕРј РРјР°РјР° Р°Р»СЊ-Р‘СѓС…Р°СЂРё.', 'РћС‚РєСЂРѕР№С‚Рµ РґР»СЏ СЃРµР±СЏ РЈР·Р±РµРєРёСЃС‚Р°РЅ вЂ” РґСѓС…РѕРІРЅРѕРµ СЃРµСЂРґС†Рµ РёСЃР»Р°РјСЃРєРѕР№ С†РёРІРёР»РёР·Р°С†РёРё РІ Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё Рё СЂРѕРґРёРЅСѓ РРјР°РјР° Р°Р»СЊ-Р‘СѓС…Р°СЂРё, СЃ РїРѕСЃРµС‰РµРЅРёРµРј РЎР°РјР°СЂРєР°РЅРґР°, Р‘СѓС…Р°СЂС‹, РђРјРёСЂСЃР°СЏ, РљРѕРєР°РЅРґР°, Р РёС€С‚Р°РЅР°, РњР°СЂРіРёР»Р°РЅР° Рё РќР°РјР°РЅРіР°РЅР°.', array['Р’СЃС‚СЂРµС‡Р° Рё РїСЂРѕРІРѕРґС‹ РІ Р°СЌСЂРѕРїРѕСЂС‚Сѓ','Р’СЃРµ С‚СЂР°РЅСЃС„РµСЂС‹ РїРѕ РїСЂРѕРіСЂР°РјРјРµ','РџСЂРѕР¶РёРІР°РЅРёРµ РІ РѕС‚РµР»СЏС… 3вЂ“4*','Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹','РџСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Рµ РіРёРґС‹','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹ РІ РјСѓР·РµРё','РўСѓСЂРёСЃС‚РёС‡РµСЃРєР°СЏ СЃС‚СЂР°С…РѕРІРєР°'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РџСЂРёР±С‹С‚РёРµ РІ РўР°С€РєРµРЅС‚","description":"Р’СЃС‚СЂРµС‡Р°, С…Р°Р»СЏР»СЊ-СѓР¶РёРЅ, Tashkent City Рё Magic City."},{"day":2,"title":"РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ","description":"РџРѕРµР·Рґ РІ РЎР°РјР°СЂРєР°РЅРґ, Р·РёСЏСЂР°С‚ РРјР°РјР° Р°Р»СЊ-Р‘СѓС…Р°СЂРё, Р‘РёР±Рё-РҐР°РЅС‹Рј."},{"day":3,"title":"РЎР°РјР°СЂРєР°РЅРґ","description":"Р РµРіРёСЃС‚Р°РЅ, РЁР°С…Рё-Р—РёРЅРґР°, РјР°РІР·РѕР»РµР№ РҐР°Р·СЂР°С‚Р° Р”Р°РЅРёСЏСЂР°, Р±Р°Р·Р°СЂ РЎРёР°Р±."},{"day":4,"title":"РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР°","description":"РџРѕРµР·Рґ РІ Р‘СѓС…Р°СЂСѓ, РґРІРѕСЂРµС† РЎРёС‚РѕСЂР°Рё РњРѕС…Рё РҐРѕСЃР°."},{"day":5,"title":"Р‘СѓС…Р°СЂР°","description":"РСЃРјР°РёР» РЎР°РјР°РЅРё, РђСЂРє, РџРѕРё-РљР°Р»РѕРЅ, РњРёСЂРё-РђСЂР°Р±, Р›СЏР±Рё-РҐР°СѓР·."},{"day":6,"title":"Р‘СѓС…Р°СЂР° вЂ“ РўР°С€РєРµРЅС‚","description":"Р‘Р°Р·Р°СЂ Р‘СѓС…Р°СЂС‹ Рё РІРѕР·РІСЂР°С‰РµРЅРёРµ РїРѕРµР·РґРѕРј РІ РўР°С€РєРµРЅС‚."},{"day":7,"title":"РўР°С€РєРµРЅС‚ (РђРјРёСЂСЃР°Р№)","description":"Р“РѕСЂРЅС‹Р№ РєСѓСЂРѕСЂС‚ РђРјРёСЂСЃР°Р№ Рё РѕР»РµРЅСЊСЏ С„РµСЂРјР°."},{"day":8,"title":"РўР°С€РєРµРЅС‚ вЂ“ Р¤РµСЂРіР°РЅСЃРєР°СЏ РґРѕР»РёРЅР°","description":"РљРѕРєР°РЅРґ (РґРІРѕСЂРµС† РҐСѓРґРѕСЏСЂ-С…Р°РЅР°), Р РёС€С‚Р°РЅ (РєРµСЂР°РјРёРєР°), РњР°СЂРіРёР»Р°РЅ (С€С‘Р»РєРѕРІР°СЏ С„Р°Р±СЂРёРєР°)."},{"day":9,"title":"Р¤РµСЂРіР°РЅР° вЂ“ РќР°РјР°РЅРіР°РЅ вЂ“ РўР°С€РєРµРЅС‚","description":"Р—РёСЏСЂР°С‚-СЃРІСЏС‚С‹РЅРё РќР°РјР°РЅРіР°РЅР° (РњР°С…РґСѓРјРё РђР·Р°Рј, РЎСѓР»С‚Р°РЅ РЈРІР°Р№СЃ РљРѕСЂР°РЅРёР№)."},{"day":10,"title":"РўР°С€РєРµРЅС‚","description":"РљРѕРјРїР»РµРєСЃ РҐР°Р·СЂР°С‚Рё РРјР°Рј, Р§РѕСЂСЃСѓ, РїСЂРѕС‰Р°Р»СЊРЅС‹Р№ РѕР±РµРґ Рё РІС‹Р»РµС‚."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'Uzbekistan Ziarah + Р¤РµСЂРіР°РЅР° (10 РґРЅРµР№) вЂ” Dilrabo Travel', '10-РґРЅРµРІРЅС‹Р№ Р·РёСЏСЂР°С‚-С‚СѓСЂ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ Рё Р¤РµСЂРіР°РЅСЃРєРѕР№ РґРѕР»РёРЅРµ.'),
  ('33333333-3333-4333-8333-333333330006', 'uz', 'Uzbekistan Ziarah + Farg''ona (10 kun)', 'Toshkent вЂ“ Samarqand вЂ“ Buxoro вЂ“ Amirsoy вЂ“ Farg''ona вЂ“ Namangan', 'Imom al-Buxoriy ziyorati, Samarqand, Buxoro va Farg''ona vodiysi muqaddas qadamjolari bo''ylab 10 kunlik safar.', 'O''zbekistonning islom sivilizatsiyasi markazlari va Farg''ona-Namangan ziyoratgohlarini qamrab olgan 10 kunlik dastur.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3вЂ“4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent","description":"Kutib olish, halol kechki ovqat."},{"day":2,"title":"Samarqand","description":"Imom al-Buxoriy majmuasi ziyorati."},{"day":3,"title":"Samarqand","description":"Registon, Shohi Zinda, Xo''ja Doniyor maqbarasi."},{"day":4,"title":"Buxoro","description":"Sitorai Mohi Xosa saroyi."},{"day":5,"title":"Buxoro","description":"Somoniylar, Ark, Poi Kalon, Labi Hovuz."},{"day":6,"title":"Buxoro вЂ“ Toshkent","description":"Buxoro bozori va Toshkentga poyezd."},{"day":7,"title":"Amirsoy","description":"Amirsoy tog'' kurorti."},{"day":8,"title":"Farg''ona vodiysi","description":"Qo''qon, Rishton va Marg''ilon."},{"day":9,"title":"Namangan ziyoratlari","description":"Maxdumi A''zam, Sulton Uvays Qaroniy."},{"day":10,"title":"Toshkent","description":"Hazrati Imom, Chorsu va aeroport."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Uzbekistan Ziarah + Farg''ona (10 kun) вЂ” Dilrabo Travel', 'O''zbekiston va Farg''ona vodiysi bo''ylab 10 kunlik ziyorat turi.'),
  ('33333333-3333-4333-8333-333333330006', 'en', 'Uzbekistan Ziarah + Fergana (10 days)', 'Tashkent вЂ“ Samarkand вЂ“ Bukhara вЂ“ Amirsoy вЂ“ Fergana вЂ“ Namangan', 'Spiritual heritage tour across Samarkand, Bukhara, Amirsoy, and the sacred sites of the Fergana Valley.', 'Discover Uzbekistan, the spiritual heart of Islamic civilization in Central Asia and homeland of Imam al-Bukhari.', array['Airport meet & greet and farewell transfer','All program transfers','3вЂ“4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent","description":"Arrival, halal dinner, Tashkent City."},{"day":2,"title":"Samarkand","description":"Imam al-Bukhari Memorial Complex Ziyarat."},{"day":3,"title":"Samarkand","description":"Registan, Shah-i-Zinda, Mausoleum of St. Daniel."},{"day":4,"title":"Bukhara","description":"Train to Bukhara, Sitorai Mokhi-Khosa Palace."},{"day":5,"title":"Bukhara","description":"Samanid Mausoleum, Ark, Po-i-Kalyan, Lyabi-Hauz."},{"day":6,"title":"Bukhara вЂ“ Tashkent","description":"Bazaar & return train."},{"day":7,"title":"Amirsoy","description":"Amirsoy alpine resort trip."},{"day":8,"title":"Fergana Valley","description":"Kokand Palace, Rishtan ceramics, Margilan silk."},{"day":9,"title":"Namangan Ziyarat","description":"Sacred shrines of Namangan, return to Tashkent."},{"day":10,"title":"Tashkent Departure","description":"Khazrati Imam Complex & airport transfer."}]'::jsonb, 'Price on request.', 'Uzbekistan Ziarah + Fergana (10 days) вЂ” Dilrabo Travel', '10-day Islamic heritage and Fergana Valley tour.'),
  ('33333333-3333-4333-8333-333333330007', 'ru', 'Uzbekistan Ziarah (8 РґРЅРµР№)', 'РўР°С€РєРµРЅС‚ вЂ“ РЎР°РјР°СЂРєР°РЅРґ вЂ“ Р‘СѓС…Р°СЂР° вЂ“ РђРјРёСЂСЃР°Р№', 'РљР»Р°СЃСЃРёС‡РµСЃРєРёР№ Р·РёСЏСЂР°С‚-РјР°СЂС€СЂСѓС‚ РїРѕ СЃРІСЏС‚С‹РЅСЏРј РўР°С€РєРµРЅС‚Р°, РЎР°РјР°СЂРєР°РЅРґР° Рё Р‘СѓС…Р°СЂС‹ СЃ РїРѕРµР·РґРєРѕР№ РІ РіРѕСЂС‹ РђРјРёСЂСЃР°СЏ.', 'РћС‚РєСЂРѕР№С‚Рµ РґР»СЏ СЃРµР±СЏ РЈР·Р±РµРєРёСЃС‚Р°РЅ вЂ” РґСѓС…РѕРІРЅРѕРµ СЃРµСЂРґС†Рµ РёСЃР»Р°РјСЃРєРѕР№ С†РёРІРёР»РёР·Р°С†РёРё РІ Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё Рё СЂРѕРґРёРЅСѓ РРјР°РјР° Р°Р»СЊ-Р‘СѓС…Р°СЂРё.', array['Р’СЃС‚СЂРµС‡Р° Рё РїСЂРѕРІРѕРґС‹ РІ Р°СЌСЂРѕРїРѕСЂС‚Сѓ','Р’СЃРµ С‚СЂР°РЅСЃС„РµСЂС‹ РїРѕ РїСЂРѕРіСЂР°РјРјРµ','РџСЂРѕР¶РёРІР°РЅРёРµ РІ РѕС‚РµР»СЏС… 3вЂ“4*','Р—Р°РІС‚СЂР°РєРё Рё СѓР¶РёРЅС‹','РџСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Рµ РіРёРґС‹','Р’С…РѕРґРЅС‹Рµ Р±РёР»РµС‚С‹ РІ РјСѓР·РµРё','РўСѓСЂРёСЃС‚РёС‡РµСЃРєР°СЏ СЃС‚СЂР°С…РѕРІРєР°'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РўР°С€РєРµРЅС‚","description":"РџСЂРёР±С‹С‚РёРµ, С…Р°Р»СЏР»СЊ-СѓР¶РёРЅ Рё РїСЂРѕРіСѓР»РєР°."},{"day":2,"title":"РЎР°РјР°СЂРєР°РЅРґ","description":"РљРѕРјРїР»РµРєСЃ РРјР°РјР° Р°Р»СЊ-Р‘СѓС…Р°СЂРё Рё Р‘РёР±Рё-РҐР°РЅС‹Рј."},{"day":3,"title":"РЎР°РјР°СЂРєР°РЅРґ","description":"Р РµРіРёСЃС‚Р°РЅ, РЁР°С…Рё-Р—РёРЅРґР°, Р±Р°Р·Р°СЂ РЎРёР°Р±."},{"day":4,"title":"Р‘СѓС…Р°СЂР°","description":"РџРµСЂРµРµР·Рґ РїРѕРµР·РґРѕРј Рё РЎРёС‚РѕСЂР°Рё РњРѕС…Рё РҐРѕСЃР°."},{"day":5,"title":"Р‘СѓС…Р°СЂР°","description":"РџРѕРё-РљР°Р»РѕРЅ, РњРёСЂРё-РђСЂР°Р±, РђСЂРє Рё Р›СЏР±Рё-РҐР°СѓР·."},{"day":6,"title":"Р‘СѓС…Р°СЂР° вЂ“ РўР°С€РєРµРЅС‚","description":"Р’РѕР·РІСЂР°С‰РµРЅРёРµ СЃРєРѕСЂРѕСЃС‚РЅС‹Рј РїРѕРµР·РґРѕРј."},{"day":7,"title":"РђРјРёСЂСЃР°Р№","description":"Р“РѕСЂРЅС‹Р№ РєСѓСЂРѕСЂС‚ РђРјРёСЂСЃР°Р№ Рё РѕР»РµРЅСЊСЏ С„РµСЂРјР°."},{"day":8,"title":"РўР°С€РєРµРЅС‚","description":"РљРѕРјРїР»РµРєСЃ РҐР°Р·СЂР°С‚Рё РРјР°Рј, Р§РѕСЂСЃСѓ Рё РІС‹Р»РµС‚."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'Uzbekistan Ziarah (8 РґРЅРµР№) вЂ” Dilrabo Travel', '8-РґРЅРµРІРЅС‹Р№ Р·РёСЏСЂР°С‚-С‚СѓСЂ РїРѕ РўР°С€РєРµРЅС‚Сѓ, РЎР°РјР°СЂРєР°РЅРґСѓ Рё Р‘СѓС…Р°СЂРµ.'),
  ('33333333-3333-4333-8333-333333330007', 'uz', 'Uzbekistan Ziarah (8 kun)', 'Toshkent вЂ“ Samarqand вЂ“ Buxoro вЂ“ Amirsoy', 'Toshkent, Samarqand va Buxoro ziyoratgohlari hamda Amirsoy tog'' sayohati (8 kun).', 'Imom al-Buxoriy majmuasi, Hazrati Imom va Buxoro muqaddas obidalari bo''ylab 8 kunlik ziyorat turi.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3вЂ“4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent","description":"Kutib olish va halol kechki ovqat."},{"day":2,"title":"Samarqand","description":"Imom al-Buxoriy majmuasi."},{"day":3,"title":"Samarqand","description":"Registon va Shohi Zinda."},{"day":4,"title":"Buxoro","description":"Sitorai Mohi Xosa."},{"day":5,"title":"Buxoro","description":"Poi Kalon, Mir Arab, Labi Hovuz."},{"day":6,"title":"Toshkent","description":"Tezyurar poyezdda qaytish."},{"day":7,"title":"Amirsoy","description":"Amirsoy tog'' kurorti."},{"day":8,"title":"Toshkent","description":"Hazrati Imom, Chorsu va aeroport."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Uzbekistan Ziarah (8 kun) вЂ” Dilrabo Travel', '8 kunlik ziyorat turi.'),
  ('33333333-3333-4333-8333-333333330007', 'en', 'Uzbekistan Ziarah (8 days)', 'Tashkent вЂ“ Samarkand вЂ“ Bukhara вЂ“ Amirsoy', '8-day spiritual heritage journey across Tashkent, Samarkand, Bukhara, and Amirsoy.', 'Explore Uzbekistan''s Islamic monuments including Imam al-Bukhari, Po-i-Kalyan, and Khazrati Imam.', array['Airport meet & greet and farewell transfer','All program transfers','3вЂ“4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent","description":"Arrival and halal dinner."},{"day":2,"title":"Samarkand","description":"Imam al-Bukhari Complex."},{"day":3,"title":"Samarkand","description":"Registan and Shah-i-Zinda."},{"day":4,"title":"Bukhara","description":"Sitorai Mokhi-Khosa Palace."},{"day":5,"title":"Bukhara","description":"Po-i-Kalyan, Mir-i-Arab, Lyabi-Hauz."},{"day":6,"title":"Tashkent","description":"High-speed rail return."},{"day":7,"title":"Amirsoy","description":"Amirsoy alpine excursion."},{"day":8,"title":"Departure","description":"Khazrati Imam & airport transfer."}]'::jsonb, 'Price on request.', 'Uzbekistan Ziarah (8 days) вЂ” Dilrabo Travel', '8-day Islamic heritage tour of Uzbekistan.'),
  ('33333333-3333-4333-8333-333333330008', 'ru', 'РЎРѕРєСЂРѕРІРёС‰Р° Р¤РµСЂРіР°РЅС‹. РњР°СЂРіРёР»Р°РЅ-Р РёС€С‚Р°РЅ-РљРѕРєР°РЅРґ (1 РґРµРЅСЊ)', 'Р¤РµСЂРіР°РЅР° вЂ“ РњР°СЂРіРёР»Р°РЅ вЂ“ Р РёС€С‚Р°РЅ вЂ“ РљРѕРєР°РЅРґ', 'РџСЂРѕРёР·РІРѕРґСЃС‚РІРѕ С€С‘Р»РєР° РІ РњР°СЂРіРёР»Р°РЅРµ, СЃРѕР·РґР°РЅРёРµ РєРµСЂР°РјРёРєРё РІ Р РёС€С‚Р°РЅРµ Рё РёСЃС‚РѕСЂРёС‡РµСЃРєРёР№ РґРІРѕСЂРµС† РҐСѓРґРѕСЏСЂ-С…Р°РЅР° РІ РљРѕРєР°РЅРґРµ.', 'РћС‚РєСЂРѕР№С‚Рµ РґР»СЏ СЃРµР±СЏ РёСЃРєСѓСЃСЃС‚РІРѕ РїСЂРѕРёР·РІРѕРґСЃС‚РІР° С€С‘Р»РєР°, СЃРѕР·РґР°Р№С‚Рµ СЃРѕР±СЃС‚РІРµРЅРЅС‹Р№ С€РµРґРµРІСЂ РёР· РєРµСЂР°РјРёРєРё Рё РёСЃСЃР»РµРґСѓР№С‚Рµ РёСЃС‚РѕСЂРёС‡РµСЃРєРёР№ РґРІРѕСЂРµС† РҐСѓРґРѕСЏСЂ-С…Р°РЅР° РІРѕ РІСЂРµРјСЏ СЌС‚РѕРіРѕ Р·Р°С…РІР°С‚С‹РІР°СЋС‰РµРіРѕ РѕРґРЅРѕРґРЅРµРІРЅРѕРіРѕ С‚СѓСЂР° РїРѕ Р¤РµСЂРіР°РЅРµ.', array['РљРѕРјС„РѕСЂС‚РЅС‹Р№ С‚СЂР°РЅСЃРїРѕСЂС‚ РїРѕ РґРѕР»РёРЅРµ','РџСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Р№ РіРёРґ','РџРѕСЃРµС‰РµРЅРёРµ С€С‘Р»РєРѕРІРѕР№ С„Р°Р±СЂРёРєРё, РіРѕРЅС‡Р°СЂРЅРѕР№ РјР°СЃС‚РµСЂСЃРєРѕР№ Рё РґРІРѕСЂС†Р° РҐСѓРґРѕСЏСЂ-С…Р°РЅР°'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РњР°СЂРіРёР»Р°РЅ вЂ“ Р РёС€С‚Р°РЅ вЂ“ РљРѕРєР°РЅРґ","description":"РЈС‚СЂРµРЅРЅРёР№ РІС‹РµР·Рґ РІ РњР°СЂРіРёР»Р°РЅ (С€С‘Р»РєРѕС‚РєР°С†РєРѕРµ РїСЂРѕРёР·РІРѕРґСЃС‚РІРѕ), РїРµСЂРµРµР·Рґ РІ Р РёС€С‚Р°РЅ (РјР°СЃС‚РµСЂ-РєР»Р°СЃСЃ РїРѕ РєРµСЂР°РјРёРєРµ) Рё СЌРєСЃРєСѓСЂСЃРёСЏ РІРѕ РґРІРѕСЂРµС† РҐСѓРґРѕСЏСЂ-С…Р°РЅР° РІ РљРѕРєР°РЅРґРµ."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'РЎРѕРєСЂРѕРІРёС‰Р° Р¤РµСЂРіР°РЅС‹: РњР°СЂРіРёР»Р°РЅ, Р РёС€С‚Р°РЅ, РљРѕРєР°РЅРґ (1 РґРµРЅСЊ) вЂ” Dilrabo Travel', 'РћРґРЅРѕРґРЅРµРІРЅС‹Р№ С‚СѓСЂ РїРѕ СЂРµРјРµСЃР»РµРЅРЅС‹Рј С†РµРЅС‚СЂР°Рј Р¤РµСЂРіР°РЅСЃРєРѕР№ РґРѕР»РёРЅС‹.'),
  ('33333333-3333-4333-8333-333333330008', 'uz', 'Farg''ona xazinalari. Marg''ilon-Rishton-Qo''qon (1 kun)', 'Farg''ona вЂ“ Marg''ilon вЂ“ Rishton вЂ“ Qo''qon', 'Marg''ilonda ipak to''qish san''ati, Rishtonda kulolchilik va Qo''qondagi Xudoyorxon saroyiga 1 kunlik sayohat.', 'Ushbu bir kunlik Farg''ona turi davomida ipak ishlab chiqarish sirlarini kashf eting, o''z qo''lingiz bilan sopol buyum yasang va tarixiy Xudoyorxon saroyini tomosha qiling.', array['Vodiy bo''ylab qulay transport','Professional gid','Ipak fabrikasi, kulolchilik ustaxonasi va Xudoyorxon saroyiga tashrif'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Marg''ilon вЂ“ Rishton вЂ“ Qo''qon","description":"Marg''ilon ipakchilik markazi, Rishtonda kulolchilik mahorat darsi va Qo''qon Xudoyorxon o''rdasiga ekskursiya."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Farg''ona xazinalari (1 kun) вЂ” Dilrabo Travel', 'Marg''ilon, Rishton va Qo''qon bo''ylab 1 kunlik ekskursiya.'),
  ('33333333-3333-4333-8333-333333330008', 'en', 'Treasures of Fergana. Margilan-Rishtan-Kokand (1 day)', 'Fergana вЂ“ Margilan вЂ“ Rishtan вЂ“ Kokand', 'Discover silk weaving in Margilan, create ceramics in Rishtan, and explore Khudayar Khan Palace in Kokand.', 'Discover the art of silk production, craft your own ceramic piece, and explore the historic Khudayar Khan Palace during this one-day Fergana Valley tour.', array['Private transport across the valley','Licensed local guide','Visits to silk factory, pottery studio, and Khudayar Khan Palace'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Margilan вЂ“ Rishtan вЂ“ Kokand","description":"Morning visit to Margilan silk weavers, afternoon pottery workshop in Rishtan, and Khudayar Khan Palace in Kokand."}]'::jsonb, 'Price on request.', 'Treasures of Fergana (1 day) вЂ” Dilrabo Travel', 'Full-day craft and heritage tour of Margilan, Rishtan, and Kokand.'),
  ('33333333-3333-4333-8333-333333330009', 'ru', 'Р”РµРіСѓСЃС‚Р°С†РёСЏ РІРёРЅ РІ СЃРµСЂРґС†Рµ Р¤РµСЂРіР°РЅС‹ (2 С‡Р°СЃР°)', 'Р¤РµСЂРіР°РЅР°', 'Р”Р»СЏ С‚РµС…, РєС‚Рѕ С†РµРЅРёС‚ Р»РѕРєР°Р»СЊРЅС‹Рµ РІРєСѓСЃС‹ Рё РёС‰РµС‚ РЅРµ РїСЂРѕСЃС‚Рѕ СЌРєСЃРєСѓСЂСЃРёСЋ, Р° РІРєСѓСЃРЅС‹Р№ РѕРїС‹С‚ СЃ С…Р°СЂР°РєС‚РµСЂРѕРј.', 'Р”Р»СЏ РєРѕРіРѕ: РєС‚Рѕ С†РµРЅРёС‚ Р»РѕРєР°Р»СЊРЅС‹Рµ РІРєСѓСЃС‹, РёС‰РµС‚ РЅРµ РїСЂРѕСЃС‚Рѕ СЌРєСЃРєСѓСЂСЃРёСЋ, Р° РІРєСѓСЃРЅС‹Р№ РѕРїС‹С‚ СЃ С…Р°СЂР°РєС‚РµСЂРѕРј. РџСЂРѕРґРѕР»Р¶РёС‚РµР»СЊРЅРѕСЃС‚СЊ: 2 С‡Р°СЃР°.', array['Р­РєСЃРєСѓСЂСЃРёСЏ СЃ РіРёРґРѕРј','Р”РµРіСѓСЃС‚Р°С†РёРѕРЅРЅР°СЏ РїСЂРѕРіСЂР°РјРјР°'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"2-С‡Р°СЃРѕРІР°СЏ РґРµРіСѓСЃС‚Р°С†РёСЏ РІ Р¤РµСЂРіР°РЅРµ","description":"Р—РЅР°РєРѕРјСЃС‚РІРѕ СЃ РёСЃС‚РѕСЂРёРµР№ РІРёРЅРѕРґРµР»РёСЏ РґРѕР»РёРЅС‹ Рё РґРµРіСѓСЃС‚Р°С†РёСЏ."}]'::jsonb, 'РџСЂРѕРґРѕР»Р¶РёС‚РµР»СЊРЅРѕСЃС‚СЊ: 2 С‡Р°СЃР°. РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'Р”РµРіСѓСЃС‚Р°С†РёСЏ РІРёРЅ РІ СЃРµСЂРґС†Рµ Р¤РµСЂРіР°РЅС‹ вЂ” Dilrabo Travel', 'Р“Р°СЃС‚СЂРѕРЅРѕРјРёС‡РµСЃРєР°СЏ 2-С‡Р°СЃРѕРІР°СЏ СЌРєСЃРєСѓСЂСЃРёСЏ Рё РґРµРіСѓСЃС‚Р°С†РёСЏ РІ Р¤РµСЂРіР°РЅРµ.'),
  ('33333333-3333-4333-8333-333333330009', 'uz', 'Farg''ona markazida vino degustatsiyasi (2 soat)', 'Farg''ona', 'Mahalliy ta''mlarni qadrlaydiganlar uchun 2 soatlik maxsus ekskursiya va degustatsiya.', 'Davomiyligi: 2 soat. Mahalliy ichimliklar tarixi va degustatsiya dasturi.', array['Gid hamrohligi','Degustatsiya dasturi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"2 soatlik degustatsiya","description":"Farg''ona an''analari bilan tanishuv va degustatsiya."}]'::jsonb, 'Davomiyligi: 2 soat. Narx so''rov bo''yicha.', 'Farg''onada vino degustatsiyasi вЂ” Dilrabo Travel', 'Farg''onada 2 soatlik gastronomik ekskursiya.'),
  ('33333333-3333-4333-8333-333333330009', 'en', 'Wine Tasting in the Heart of Fergana (2 hours)', 'Fergana', 'A 2-hour curated tasting experience for travelers who appreciate local flavors.', 'Duration: 2 hours. Guided introduction to local winemaking heritage and curated tasting.', array['Guided tour','Tasting session'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"2-Hour Tasting Experience","description":"Explore Fergana''s local cellar traditions with guided tasting."}]'::jsonb, 'Duration: 2 hours. Price on request.', 'Wine Tasting in Fergana вЂ” Dilrabo Travel', '2-hour guided tasting tour in Fergana.'),
  ('33333333-3333-4333-8333-333333330010', 'ru', 'РњР°СЃС‚РµСЂ-РєР»Р°СЃСЃ РїРѕ РєРѕР¶Рµ РІ Р¤РµСЂРіР°РЅРµ', 'Р¤РµСЂРіР°РЅР°', 'РЎ РјР°СЃС‚РµСЂРѕРј Р­Р»РґРѕСЂР±РµРєРѕРј вЂ” РѕСЃРЅРѕРІР°С‚РµР»РµРј Р±СЂРµРЅРґР° Elnur Leather. РЎРѕР·РґР°Р№С‚Рµ СЃРѕР±СЃС‚РІРµРЅРЅРѕРµ РёР·РґРµР»РёРµ Рё РїРѕРґРґРµСЂР¶РёС‚Рµ СЃРѕС†РёР°Р»СЊРЅС‹Р№ РїСЂРѕРµРєС‚.', 'РџРѕРіСЂСѓР·РёС‚РµСЃСЊ РІ С‚СЂР°РґРёС†РёРё СѓР·Р±РµРєСЃРєРѕРіРѕ РєРѕР¶РµРІРµРЅРЅРѕРіРѕ СЂРµРјРµСЃР»Р° Рё СЃРѕР·РґР°Р№С‚Рµ СЃРѕР±СЃС‚РІРµРЅРЅРѕРµ РёР·РґРµР»РёРµ РїРѕРґ СЂСѓРєРѕРІРѕРґСЃС‚РІРѕРј С‚Р°Р»Р°РЅС‚Р»РёРІРѕРіРѕ РјР°СЃС‚РµСЂР° Р­Р»РґРѕСЂР±РµРєР° (Elnur Leather). Р­С‚РѕС‚ РјР°СЃС‚РµСЂ-РєР»Р°СЃСЃ вЂ” РЅРµ С‚РѕР»СЊРєРѕ С‚РІРѕСЂС‡РµСЃРєРёР№ РѕРїС‹С‚, РЅРѕ Рё РІРѕР·РјРѕР¶РЅРѕСЃС‚СЊ РїРѕРґРґРµСЂР¶Р°С‚СЊ СЃРѕС†РёР°Р»СЊРЅРѕ Р·РЅР°С‡РёРјС‹Р№ РїСЂРѕРµРєС‚.', array['РњР°С‚РµСЂРёР°Р»С‹ РґР»СЏ РёР·РґРµР»РёСЏ','Р Р°Р±РѕС‚Р° СЃ РјР°СЃС‚РµСЂРѕРј Р­Р»РґРѕСЂР±РµРєРѕРј'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РњР°СЃС‚РµСЂ-РєР»Р°СЃСЃ РІ СЃС‚СѓРґРёРё Elnur Leather","description":"Р—РЅР°РєРѕРјСЃС‚РІРѕ СЃ РєРѕР¶РµРІРµРЅРЅС‹Рј РґРµР»РѕРј Рё РёР·РіРѕС‚РѕРІР»РµРЅРёРµ СЃРѕР±СЃС‚РІРµРЅРЅРѕРіРѕ РёР·РґРµР»РёСЏ."}]'::jsonb, 'РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'РњР°СЃС‚РµСЂ-РєР»Р°СЃСЃ РїРѕ РєРѕР¶Рµ РІ Р¤РµСЂРіР°РЅРµ вЂ” Dilrabo Travel', 'РўРІРѕСЂС‡РµСЃРєРёР№ РјР°СЃС‚РµСЂ-РєР»Р°СЃСЃ СЃ Р­Р»РґРѕСЂР±РµРєРѕРј (Elnur Leather) РІ Р¤РµСЂРіР°РЅРµ.'),
  ('33333333-3333-4333-8333-333333330010', 'uz', 'Farg''onada charm mahorat darsi', 'Farg''ona', 'Elnur Leather asoschisi usta Eldorbek bilan o''zbek charm hunarmandchiligi va ijodiy mahorat darsi.', 'Usta Eldorbek rahbarligida o''zingizning charm buyumingizni yarating va ijtimoiy ahamiyatga ega loyihani qo''llab-quvvatlang.', array['Barcha materiallar','Usta Eldorbek bilan amaliy dars'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Elnur Leather ustaxonasida dars","description":"Charmga ishlov berish va shaxsiy buyum tayyorlash."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Farg''onada charm mahorat darsi вЂ” Dilrabo Travel', 'Farg''onada usta Eldorbek bilan charm buyum yasash.'),
  ('33333333-3333-4333-8333-333333330010', 'en', 'Leather Workshop in Fergana', 'Fergana', 'With master Eldorbek, founder of Elnur Leather. Craft your own leather piece and support a social project.', 'Immerse yourself in Uzbek leathercraft traditions and make a handmade piece guided by master Eldorbek.', array['Crafting materials','Hands-on session with Eldorbek'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Elnur Leather Workshop","description":"Introduction to leathercraft and crafting your own keepsake."}]'::jsonb, 'Price on request.', 'Leather Workshop in Fergana вЂ” Dilrabo Travel', 'Artisan leathercraft experience in Fergana.'),
  ('33333333-3333-4333-8333-333333330011', 'ru', 'Р¤РµСЂРіР°РЅР°: РўСѓСЂ РІ РєРѕРјРїР»РµРєСЃ В«Valley HorsesВ» СЃ РїСЂРѕРіСѓР»РєРѕР№ РЅР° Р»РѕС€Р°РґСЏС…', 'Р¤РµСЂРіР°РЅР° (Valley Horses)', 'РљРѕРЅРЅС‹Р№ РєРѕРјРїР»РµРєСЃ, РіРґРµ РІС‹СЂР°С‰РёРІР°СЋС‚ Р»РµРіРµРЅРґР°СЂРЅС‹С… С„РµСЂРіР°РЅСЃРєРёС… В«РЅРµР±РµСЃРЅС‹С… РєРѕРЅРµР№В» вЂ” РїСЂРѕРіСѓР»РєР° РЅР° Р»РѕС€Р°РґСЏС… (2 С‡Р°СЃР°).', 'РџСЂРёРіР»Р°С€Р°РµРј РІР°СЃ РѕС‚РїСЂР°РІРёС‚СЊСЃСЏ РІ СѓРЅРёРєР°Р»СЊРЅС‹Р№ РєРѕРЅРЅС‹Р№ РєРѕРјРїР»РµРєСЃ Valley Horses, РіРґРµ РІС‹СЂР°С‰РёРІР°СЋС‚ Р»РµРіРµРЅРґР°СЂРЅС‹С… С„РµСЂРіР°РЅСЃРєРёС… Р»РѕС€Р°РґРµР№ вЂ” С‚РµС… СЃР°РјС‹С… В«РЅРµР±РµСЃРЅС‹С… РєРѕРЅРµР№В», РёР·РІРµСЃС‚РЅС‹С… СЃРѕ РІСЂРµРјС‘РЅ РґСЂРµРІРЅРёС… РєРёС‚Р°Р№СЃРєРёС… С…СЂРѕРЅРёРє.', array['Р­РєСЃРєСѓСЂСЃРёСЏ РїРѕ РєРѕРјРїР»РµРєСЃСѓ Valley Horses','РџСЂРѕРіСѓР»РєР° РЅР° Р»РѕС€Р°РґСЏС… (2 С‡Р°СЃР°)'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РљРѕРјРїР»РµРєСЃ Valley Horses (2 С‡Р°СЃР°)","description":"Р—РЅР°РєРѕРјСЃС‚РІРѕ СЃ РїРѕСЂРѕРґРѕР№ С„РµСЂРіР°РЅСЃРєРёС… СЃРєР°РєСѓРЅРѕРІ Рё РєРѕРЅРЅР°СЏ РїСЂРѕРіСѓР»РєР°."}]'::jsonb, 'РџСЂРѕРґРѕР»Р¶РёС‚РµР»СЊРЅРѕСЃС‚СЊ: 2 С‡Р°СЃР°. РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'РўСѓСЂ РІ РєРѕРјРїР»РµРєСЃ Valley Horses РІ Р¤РµСЂРіР°РЅРµ вЂ” Dilrabo Travel', '2-С‡Р°СЃРѕРІР°СЏ РєРѕРЅРЅР°СЏ РїСЂРѕРіСѓР»РєР° СЃ Р»РµРіРµРЅРґР°СЂРЅС‹РјРё С„РµСЂРіР°РЅСЃРєРёРјРё Р»РѕС€Р°РґСЊРјРё.'),
  ('33333333-3333-4333-8333-333333330011', 'uz', 'Farg''ona: В«Valley HorsesВ» majmuasiga otda sayr turi (2 soat)', 'Farg''ona (Valley Horses)', 'Afsonaviy Farg''ona В«samoviy otlariВ» boqiladigan majmuaga 2 soatlik ekskursiya va ot minish.', 'Qadimgi solnomalarda tilga olingan afsonaviy Farg''ona arg''umoqlari yetishtiriladigan В«Valley HorsesВ» majmuasiga tashrif va otda sayr.', array['Valley Horses majmuasi bo''ylab ekskursiya','Otda sayr (2 soat)'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Valley Horses majmuasi (2 soat)","description":"Farg''ona otlari bilan tanishuv va ot sayri."}]'::jsonb, 'Davomiyligi: 2 soat. Narx so''rov bo''yicha.', 'Farg''ona Valley Horses ot sayri вЂ” Dilrabo Travel', 'Valley Horses majmuasiga 2 soatlik sayohat.'),
  ('33333333-3333-4333-8333-333333330011', 'en', 'Fergana: Tour to the Valley Horses Complex with Horseback Riding', 'Fergana (Valley Horses)', 'Visit the Valley Horses complex home to Fergana''s legendary ''heavenly horses'' with 2-hour horseback riding.', 'Discover the unique Valley Horses equestrian center preserving the ancient lineage of Fergana''s famed heavenly horses.', array['Complex guided tour','2-hour horseback riding session'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Valley Horses Experience (2 hours)","description":"Meet Fergana horses and enjoy a guided ride."}]'::jsonb, 'Duration: 2 hours. Price on request.', 'Valley Horses Complex Tour, Fergana вЂ” Dilrabo Travel', '2-hour equestrian tour in Fergana Valley.'),
  ('33333333-3333-4333-8333-333333330012', 'ru', 'Р¤РµСЂРіР°РЅР°: РєСѓР»СЊС‚СѓСЂР°, Р¶РµРЅС‰РёРЅС‹ Рё С‚СЂР°РґРёС†РёРё (4вЂ“6 С‡Р°СЃРѕРІ)', 'Р¤РµСЂРіР°РЅР°', 'РћС‚ Р»РёС‚РµСЂР°С‚СѓСЂРЅРѕРіРѕ РЅР°СЃР»РµРґРёСЏ РҐР°РјР·С‹ Рё РґСЂР°РјС‹ В«РќСѓСЂС…РѕРЅВ» РґРѕ 500-Р»РµС‚РЅРµР№ РјРµР»СЊРЅРёС†С‹, РјРµСЃС‚РЅРѕРіРѕ Р±Р°Р·Р°СЂР° Рё РѕР±РµРґР° Сѓ РіРѕСЂРЅРѕРіРѕ СЂСѓС‡СЊСЏ.', 'РћС‚РєСЂРѕР№С‚Рµ РґР»СЏ СЃРµР±СЏ Р¤РµСЂРіР°РЅСѓ С‡РµСЂРµР· РёСЃС‚РѕСЂРёРё СЃРёР»СЊРЅС‹С… Р¶РµРЅС‰РёРЅ, РґСЂРµРІРЅРёРµ С‚СЂР°РґРёС†РёРё Рё Р¶РёРІСѓСЋ РєСѓР»СЊС‚СѓСЂСѓ. Р’Р°СЃ Р¶РґС‘С‚ РїСѓС‚РµС€РµСЃС‚РІРёРµ РѕС‚ Р»РёС‚РµСЂР°С‚СѓСЂРЅРѕРіРѕ РЅР°СЃР»РµРґРёСЏ РҐР°РјР·С‹ Рё РґСЂР°РјС‹ В«РќСѓСЂС…РѕРЅВ» РґРѕ 500-Р»РµС‚РЅРµР№ РјРµР»СЊРЅРёС†С‹, Р±Р°Р·Р°СЂР° Рё С‚СЂР°РґРёС†РёРѕРЅРЅРѕРіРѕ РѕР±РµРґР° Сѓ РіРѕСЂРЅРѕРіРѕ СЂСѓС‡СЊСЏ.', array['РЎРѕРїСЂРѕРІРѕР¶РґРµРЅРёРµ РіРёРґР°','РўСЂР°РЅСЃС„РµСЂ','Р­РєСЃРєСѓСЂСЃРёРѕРЅРЅР°СЏ РїСЂРѕРіСЂР°РјРјР° (4вЂ“6 С‡Р°СЃРѕРІ)'], array['РћР±РµРґС‹ (РїРѕ Р¶РµР»Р°РЅРёСЋ)','РћС‚РµР»Рё РєР°С‚РµРіРѕСЂРёРё 5*','Р›РёС‡РЅС‹Рµ СЂР°СЃС…РѕРґС‹ Рё СЃСѓРІРµРЅРёСЂС‹','Р”РѕРїРѕР»РЅРёС‚РµР»СЊРЅС‹Рµ СЌРєСЃРєСѓСЂСЃРёРё РІРЅРµ РїСЂРѕРіСЂР°РјРјС‹'], '[{"day":1,"title":"РљСѓР»СЊС‚СѓСЂРЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РїРѕ Р¤РµСЂРіР°РЅРµ (4вЂ“6 С‡Р°СЃРѕРІ)","description":"РќР°СЃР»РµРґРёРµ РҐР°РјР·С‹ Рё РёСЃС‚РѕСЂРёСЏ В«РќСѓСЂС…РѕРЅВ», 500-Р»РµС‚РЅСЏСЏ РІРѕРґСЏРЅР°СЏ РјРµР»СЊРЅРёС†Р°, Р»РѕРєР°Р»СЊРЅС‹Р№ Р±Р°Р·Р°СЂ Рё РѕР±РµРґ Сѓ РіРѕСЂРЅРѕРіРѕ СЂСѓС‡СЊСЏ."}]'::jsonb, 'РџСЂРѕРґРѕР»Р¶РёС‚РµР»СЊРЅРѕСЃС‚СЊ: 4вЂ“6 С‡Р°СЃРѕРІ. РЎС‚РѕРёРјРѕСЃС‚СЊ: РїРѕ Р·Р°РїСЂРѕСЃСѓ.', 'Р¤РµСЂРіР°РЅР°: РєСѓР»СЊС‚СѓСЂР°, Р¶РµРЅС‰РёРЅС‹ Рё С‚СЂР°РґРёС†РёРё вЂ” Dilrabo Travel', 'РђРІС‚РѕСЂСЃРєРёР№ РєСѓР»СЊС‚СѓСЂРЅС‹Р№ С‚СѓСЂ РЅР° 4вЂ“6 С‡Р°СЃРѕРІ РІ Р¤РµСЂРіР°РЅРµ.'),
  ('33333333-3333-4333-8333-333333330012', 'uz', 'Farg''ona: madaniyat, ayollar va an''analar (4вЂ“6 soat)', 'Farg''ona', 'Hamza merosi va В«NurxonВ» dramasidan 500 yillik tegirmon, mahalliy bozor va tog'' soyi bo''yidagi tushlikkacha.', 'Farg''onani kuchli ayollar hikoyalari, qadimiy an''analar va jonli madaniyat orqali kashf eting (davomiyligi 4вЂ“6 soat).', array['Gid xizmati','Transport','4вЂ“6 soatlik madaniy dastur'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Madaniyat va an''analar marshruti","description":"Hamza va В«NurxonВ» merosi, 500 yillik tegirmon, mahalliy bozor va tog'' soyi bo''yida tushlik."}]'::jsonb, 'Davomiyligi: 4вЂ“6 soat. Narx so''rov bo''yicha.', 'Farg''ona: madaniyat, ayollar va an''analar вЂ” Dilrabo Travel', 'Farg''onada 4вЂ“6 soatlik madaniy sayohat.'),
  ('33333333-3333-4333-8333-333333330012', 'en', 'Fergana: Culture, Women and Traditions (4вЂ“6 hours)', 'Fergana', 'From Hamza''s literary heritage and the drama ''Nurkhon'' to a 500-year-old watermill, bazaar, and lunch by a mountain stream.', 'Discover Fergana through stories of inspiring women, living traditions, a 500-year-old mill, local bazaar, and mountain-stream lunch.', array['Licensed guide','Transport','4вЂ“6 hour cultural program'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Culture, Women & Traditions (4вЂ“6 hours)","description":"Hamza heritage, 500-year-old mill, local market walk, and lunch beside a mountain stream."}]'::jsonb, 'Duration: 4вЂ“6 hours. Price on request.', 'Fergana: Culture, Women and Traditions вЂ” Dilrabo Travel', '4вЂ“6 hour cultural tour in Fergana.')
on conflict (tour_id, locale) do update set title = excluded.title, city = excluded.city, short_description = excluded.short_description, full_description = excluded.full_description, included_items = excluded.included_items, excluded_items = excluded.excluded_items, itinerary = excluded.itinerary, additional_conditions = excluded.additional_conditions, seo_title = excluded.seo_title, seo_description = excluded.seo_description;

delete from public.tour_images where tour_id in ('33333333-3333-4333-8333-333333330001', '33333333-3333-4333-8333-333333330002', '33333333-3333-4333-8333-333333330003', '33333333-3333-4333-8333-333333330004', '33333333-3333-4333-8333-333333330005', '33333333-3333-4333-8333-333333330006', '33333333-3333-4333-8333-333333330007', '33333333-3333-4333-8333-333333330008', '33333333-3333-4333-8333-333333330009', '33333333-3333-4333-8333-333333330010', '33333333-3333-4333-8333-333333330011', '33333333-3333-4333-8333-333333330012');
insert into public.tour_images (tour_id, storage_path, url, is_main, sort_order, alt_ru, alt_uz, alt_en) values
  ('33333333-3333-4333-8333-333333330001', null, 'https://dilrabotravel.com/thumb/2/5LRiV6JXDs_H74UpX6eoEA/1200r/d/stp25_55509430_2.jpg', true, 1, 'РЎР°РјР°СЂРєР°РЅРґ Рё Р‘СѓС…Р°СЂР°', 'Samarqand va Buxoro', 'Samarkand and Bukhara'),
  ('33333333-3333-4333-8333-333333330001', null, 'https://dilrabotravel.com/thumb/2/ClVIxdwglUJ0NXOHJ8lfiQ/1200r/d/samarqand1.jpg', false, 2, 'РЎР°РјР°СЂРєР°РЅРґ', 'Samarqand', 'Samarkand'),
  ('33333333-3333-4333-8333-333333330001', null, 'https://dilrabotravel.com/thumb/2/ZbJpdGCadyHWwc9eR4exJw/1200r/d/samarkand-eternal-city.jpg', false, 3, 'Р’РµС‡РЅС‹Р№ РіРѕСЂРѕРґ РЎР°РјР°СЂРєР°РЅРґ', 'Boqiy shahar Samarqand', 'Samarkand Eternal City'),
  ('33333333-3333-4333-8333-333333330002', null, 'https://dilrabotravel.com/thumb/2/1j82HEg-MgrynWNGGz_UPQ/1200r/d/stp25_55509431_2.jpg', true, 1, 'РџРѕРµР·РґРЅРѕРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ', 'O''zbekiston bo''ylab poyezd sayohati', 'Train journey in Uzbekistan'),
  ('33333333-3333-4333-8333-333333330002', null, 'https://dilrabotravel.com/thumb/2/fYyGzbdLcY_uW7C5LCpS4w/1200r/d/scale_1200_006726.jpg', false, 2, 'РђСЂС…РёС‚РµРєС‚СѓСЂР° РЈР·Р±РµРєРёСЃС‚Р°РЅР°', 'O''zbekiston me''morchiligi', 'Uzbekistan architecture'),
  ('33333333-3333-4333-8333-333333330002', null, 'https://dilrabotravel.com/thumb/2/peP0cjUOJXP9cMvd6XSVbA/1200r/d/dsc06449-min-2.jpg', false, 3, 'РЈР»РёС†С‹ РґСЂРµРІРЅРёС… РіРѕСЂРѕРґРѕРІ', 'Qadimiy shahar ko''chalari', 'Historic streets'),
  ('33333333-3333-4333-8333-333333330003', null, 'https://dilrabotravel.com/thumb/2/d7_8geyXGXHhymXucpdY3A/1200r/d/bhara-tancy.jpg', true, 1, 'РћС‡Р°СЂРѕРІР°РЅРёРµ РЈР·Р±РµРєРёСЃС‚Р°РЅР°', 'O''zbekiston jozibasi', 'Charm of Uzbekistan'),
  ('33333333-3333-4333-8333-333333330003', null, 'https://dilrabotravel.com/thumb/2/WmDdLyZnbliQsg9wVAJ4GQ/1200r/d/hiva-uzbekistan-dostoprimechatelnosti-94-foto-89.webp', false, 2, 'РҐРёРІР° РС‡Р°РЅ-РљР°Р»Р°', 'Xiva Ichan-Qal''a', 'Khiva Ichan Kala'),
  ('33333333-3333-4333-8333-333333330004', null, 'https://dilrabotravel.com/thumb/2/un2eCIgSI68ptSt0RDc1sg/1200r/d/f24d4e54c975654d3ddb85e406ada583.jpg', true, 1, 'Р—РѕР»РѕС‚РѕР№ РўСЂРµСѓРіРѕР»СЊРЅРёРє Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё', 'Markaziy Osiyo Oltin Uchburchagi', 'Golden Triangle Central Asia'),
  ('33333333-3333-4333-8333-333333330004', null, 'https://dilrabotravel.com/thumb/2/937r-8vwBs6zXvpYWj7dLQ/1200r/d/three_country_silk_road_valley_tour_8_days.jpg', false, 2, 'РњР°СЂС€СЂСѓС‚ РїРѕ С‚СЂС‘Рј СЃС‚СЂР°РЅР°Рј', 'Uch mamlakat marshruti', 'Three country valley tour'),
  ('33333333-3333-4333-8333-333333330005', null, 'https://dilrabotravel.com/thumb/2/ggOYbNGf-qXj5ENykaNt0A/1200r/d/5c17bea4-cc5d-abaf-cbb5-b3407b29936d_lists_slider_8606.jpg', true, 1, 'РЈРјСЂР° РџР»СЋСЃ РЈР·Р±РµРєРёСЃС‚Р°РЅ', 'Umra Plyus O''zbekiston', 'Umrah Plus Uzbekistan'),
  ('33333333-3333-4333-8333-333333330006', null, 'https://dilrabotravel.com/thumb/2/Kp0stufqTGgJhJ7q20LdKw/1200r/d/17086-2160w.jpg', true, 1, 'Uzbekistan Ziarah + Р¤РµСЂРіР°РЅР°', 'Uzbekistan Ziarah + Farg''ona', 'Uzbekistan Ziarah + Fergana'),
  ('33333333-3333-4333-8333-333333330007', null, 'https://dilrabotravel.com/thumb/2/airtqwsc-BU6jW7L5ZfdRg/1200r/d/346345665.jpg', true, 1, 'Uzbekistan Ziarah', 'Uzbekistan Ziarah', 'Uzbekistan Ziarah'),
  ('33333333-3333-4333-8333-333333330008', null, 'https://dilrabotravel.com/thumb/2/UDjVOde747l5-VMvbSQHXg/1200r/d/22.jpg', true, 1, 'РЎРѕРєСЂРѕРІРёС‰Р° Р¤РµСЂРіР°РЅС‹', 'Farg''ona xazinalari', 'Treasures of Fergana'),
  ('33333333-3333-4333-8333-333333330008', null, 'https://dilrabotravel.com/thumb/2/--Ghj-eFMJ37fzCIsYkzKw/1200r/d/100-kukon_unarmandlari_219607.jpg', false, 2, 'Р РµРјРµСЃР»РµРЅРЅРёРєРё РљРѕРєР°РЅРґР°', 'Qo''qon hunarmandlari', 'Kokand artisans'),
  ('33333333-3333-4333-8333-333333330009', null, 'https://dilrabotravel.com/thumb/2/qui24IVw8oTqg1D5bwuUwA/1200r/d/snimok_ekrana_2025-08-28_114712.png', true, 1, 'Р”РµРіСѓСЃС‚Р°С†РёСЏ РІРёРЅ РІ Р¤РµСЂРіР°РЅРµ', 'Farg''onada vino degustatsiyasi', 'Wine tasting in Fergana'),
  ('33333333-3333-4333-8333-333333330010', null, 'https://dilrabotravel.com/thumb/2/Ez3s-yko7ht652kfQXdqqw/1200r/d/eb2d8c45e8a05683974e0f15fcc71907.png', true, 1, 'РњР°СЃС‚РµСЂ-РєР»Р°СЃСЃ РїРѕ РєРѕР¶Рµ РІ Р¤РµСЂРіР°РЅРµ', 'Farg''onada charm mahorat darsi', 'Leather workshop in Fergana'),
  ('33333333-3333-4333-8333-333333330011', null, 'https://dilrabotravel.com/thumb/2/xyJSZySZJjf84kAEKFgJ8Q/1200r/d/vodiy_tulporlar66.jpg', true, 1, 'Р¤РµСЂРіР°РЅСЃРєРёРµ Р»РѕС€Р°РґРё Valley Horses', 'Valley Horses Farg''ona otlari', 'Valley Horses Fergana'),
  ('33333333-3333-4333-8333-333333330012', null, 'https://dilrabotravel.com/thumb/2/fsYDCGiOsAKlEiNTNQGgtg/1200r/d/smart_crop_516x290.jpg', true, 1, 'Р¤РµСЂРіР°РЅР°: РєСѓР»СЊС‚СѓСЂР°, Р¶РµРЅС‰РёРЅС‹ Рё С‚СЂР°РґРёС†РёРё', 'Farg''ona: madaniyat, ayollar va an''analar', 'Fergana Culture Women and Traditions')
;

-- =============================================================================
-- REVIEWS (5 Verified Dilrabo Travel Reviews)
-- =============================================================================
insert into public.reviews (id, tour_id, author_name, author_location, rating, status, is_featured) values
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333330008', 'РЎРµСЂРіРµР№ Р РѕРјР°РЅРѕРІ', 'РЇРЅРґРµРєСЃ РЎРїСЂР°РІРѕС‡РЅРёРє', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444402', null, 'Р”РёРЅР°СЂР° РњРёРЅРЅРµРіСѓР»РѕРІР°', 'РЇРЅРґРµРєСЃ РЎРїСЂР°РІРѕС‡РЅРёРє', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333330001', 'Sabina Tadjibaeva', 'РЇРЅРґРµРєСЃ РЎРїСЂР°РІРѕС‡РЅРёРє', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444404', null, 'РљР°СЂРёРЅР° РђР»СЊР±Р°С…', 'РЇРЅРґРµРєСЃ РЎРїСЂР°РІРѕС‡РЅРёРє', 5, 'published', false),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333330009', 'Р”РµРЅРёСЃ', 'РЇРЅРґРµРєСЃ РЎРїСЂР°РІРѕС‡РЅРёРє', 5, 'published', false)
on conflict (id) do update set author_name = excluded.author_name, author_location = excluded.author_location, rating = excluded.rating, status = excluded.status, is_featured = excluded.is_featured;

insert into public.reviews_translations (review_id, locale, content, trip_label) values
  ('44444444-4444-4444-8444-444444444401', 'ru', 'РџСЂРµРєСЂР°СЃРЅР°СЏ РѕСЂРіР°РЅРёР·Р°С†РёСЏ СЌРєСЃРєСѓСЂСЃРёРё РљРѕРєР°РЅРґ вЂ“ Р РёС€С‚Р°РЅ! РћСЃРѕР±Р°СЏ Р±Р»Р°РіРѕРґР°СЂРЅРѕСЃС‚СЊ РІРѕРґРёС‚РµР»СЋ РњСѓС…Р°РјР°РґСѓ Рё РіРёРґСѓ РќР°СЃРёР±Рµ Р·Р° РїСЂРѕС„РµСЃСЃРёРѕРЅР°Р»РёР·Рј Рё РґСѓС€РµРІРЅС‹Р№ РїСЂРёС‘Рј.', 'Р­РєСЃРєСѓСЂСЃРёСЏ РљРѕРєР°РЅРґ вЂ“ Р РёС€С‚Р°РЅ'),
  ('44444444-4444-4444-8444-444444444401', 'uz', 'Qo''qon вЂ“ Rishton ekskursiyasi a''lo darajada tashkil etildi! Haydovchi Muhammad va gid Nasibaga samimiy munosabat va professionallik uchun alohida rahmat.', 'Qo''qon вЂ“ Rishton ekskursiyasi'),
  ('44444444-4444-4444-8444-444444444401', 'en', 'Wonderful organization of the Kokand вЂ“ Rishtan excursion! Special thanks to driver Mukhamad and guide Nasiba for their professionalism and warmth.', 'Kokand вЂ“ Rishtan Excursion'),
  ('44444444-4444-4444-8444-444444444402', 'ru', 'РџРѕС‚СЂСЏСЃР°СЋС‰РµРµ РїСѓС‚РµС€РµСЃС‚РІРёРµ РІ РЁР°С…РёРјР°СЂРґР°РЅ! РќРµРІРµСЂРѕСЏС‚РЅС‹Рµ РіРѕСЂС‹, С‡РёСЃС‚С‹Рµ СЂРµРєРё Рё Р±РµР·СѓРїСЂРµС‡РЅР°СЏ РѕСЂРіР°РЅРёР·Р°С†РёСЏ РІСЃРµР№ РїРѕРµР·РґРєРё РєРѕРјР°РЅРґРѕР№ Dilrabo Travel.', 'РџСѓС‚РµС€РµСЃС‚РІРёРµ РІ РЁР°С…РёРјР°СЂРґР°РЅ'),
  ('44444444-4444-4444-8444-444444444402', 'uz', 'Shohimardonga ajoyib sayohat! Betakror tog''lar, zilol soylar va Dilrabo Travel jamoasining mukammal tashkilotchiligi.', 'Shohimardonga sayohat'),
  ('44444444-4444-4444-8444-444444444402', 'en', 'Amazing trip to Shakhimardan! Breathtaking mountains, crystal rivers, and seamless organization by Dilrabo Travel.', 'Trip to Shakhimardan'),
  ('44444444-4444-4444-8444-444444444403', 'ru', 'РџСѓС‚РµС€РµСЃС‚РІРёРµ РІ Р‘СѓС…Р°СЂСѓ РїСЂРѕС€Р»Рѕ РЅР° РѕРґРЅРѕРј РґС‹С…Р°РЅРёРё вЂ” С‚С‘РїР»Р°СЏ Р°С‚РјРѕСЃС„РµСЂР°, СЃРїР»РѕС‡С‘РЅРЅР°СЏ РіСЂСѓРїРїР° Рё РЅР°СЃС‹С‰РµРЅРЅР°СЏ РїСЂРѕРіСЂР°РјРјР°.', 'РџСѓС‚РµС€РµСЃС‚РІРёРµ РІ Р‘СѓС…Р°СЂСѓ'),
  ('44444444-4444-4444-8444-444444444403', 'uz', 'Buxoro sayohati juda iliq muhitda, ahil jamoa va mazmunli dastur bilan bir nafasda o''tdi.', 'Buxoro sayohati'),
  ('44444444-4444-4444-8444-444444444403', 'en', 'Our journey to Bukhara felt effortless вЂ” warm atmosphere, cohesive group spirit, and a rich cultural program.', 'Bukhara Journey'),
  ('44444444-4444-4444-8444-444444444404', 'ru', 'РћС‚Р»РёС‡РЅС‹Р№ РѕС‚РґС‹С… РІ РіРѕСЂР°С…! РћС‡РµРЅСЊ С‡С‘С‚РєР°СЏ РѕСЂРіР°РЅРёР·Р°С†РёСЏ, РІРЅРёРјР°С‚РµР»СЊРЅС‹Рµ Рё РїСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Рµ РіРёРґС‹.', 'РћС‚РґС‹С… РІ РіРѕСЂР°С…'),
  ('44444444-4444-4444-8444-444444444404', 'uz', 'Tog''da ajoyib dam olish! Juda aniq tashkilotchilik, e''tiborli va tajribali gidlar.', 'Tog''da dam olish'),
  ('44444444-4444-4444-8444-444444444404', 'en', 'Great mountain retreat! Clear logistics and attentive, knowledgeable guides.', 'Mountain Retreat'),
  ('44444444-4444-4444-8444-444444444405', 'ru', 'Р‘РѕР»СЊС€РѕРµ СЃРїР°СЃРёР±Рѕ РіРёРґСѓ РР»СЊС…РѕРјСѓ Р·Р° РѕСЂРіР°РЅРёР·Р°С†РёСЋ РІРµС‡РµСЂРЅРµР№ СЌРєСЃРєСѓСЂСЃРёРё Рё РґРµРіСѓСЃС‚Р°С†РёРё РЅР° Р¤РµСЂРіР°РЅСЃРєРѕРј РІРёРЅРѕ-РІРѕРґРѕС‡РЅРѕРј Р·Р°РІРѕРґРµ!', 'Р¤РµСЂРіР°РЅР° вЂў Р”РµРіСѓСЃС‚Р°С†РёСЏ'),
  ('44444444-4444-4444-8444-444444444405', 'uz', 'Farg''onadagi kechki ekskursiya va degustatsiyani a''lo tashkil etgan gid Ilhomga katta rahmat!', 'Farg''ona вЂў Degustatsiya'),
  ('44444444-4444-4444-8444-444444444405', 'en', 'Many thanks to guide Ilkhom for organizing an unforgettable evening tour and tasting in Fergana!', 'Fergana вЂў Tasting Tour')
on conflict (review_id, locale) do update set content = excluded.content, trip_label = excluded.trip_label;

-- =============================================================================
-- BANNERS, SITE SETTINGS & CMS PAGES
-- =============================================================================
insert into public.banners (key, image_url, link_url, sort_order, is_active, title_ru, title_uz, title_en, subtitle_ru, subtitle_uz, subtitle_en, cta_ru, cta_uz, cta_en) values
  ('hero_main', 'https://dilrabotravel.com/thumb/2/XCvEMVgUtRWLQQzOYAZiaQ/2000r2000/d/stp25_55498150_2.jpg', '/tours', 1, true, 'РџСѓС‚РµС€РµСЃС‚РІРёСЏ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ Рё Р¤РµСЂРіР°РЅСЃРєРѕР№ РґРѕР»РёРЅРµ', 'O''zbekiston va Farg''ona vodiysi bo''ylab sayohatlar', 'Journeys Across Uzbekistan & Fergana Valley', 'РћС„РёС†РёР°Р»СЊРЅС‹Р№ С‚СѓСЂРѕРїРµСЂР°С‚РѕСЂ РЎРџ В«DILRABO TRAVELВ» (СЃ 2018 РіРѕРґР°): С‚СѓСЂС‹ РЅР° РїРѕРµР·РґРµ В«РђС„СЂРѕСЃРёР°Р±В», Р—РёСЏСЂР°С‚, Р—РѕР»РѕС‚РѕР№ РўСЂРµСѓРіРѕР»СЊРЅРёРє Рё Р°РІС‚РѕСЂСЃРєРёРµ РјР°СЂС€СЂСѓС‚С‹ РїРѕ Р¤РµСЂРіР°РЅРµ РІ РіСЂСѓРїРїР°С… РґРѕ 12 С‡РµР»РѕРІРµРє.', 'В«DILRABO TRAVELВ» turoperatori (2018-yildan beri): В«AfrosiyobВ» poyezdi turlari, Ziyorat, Oltin Uchburchak va Farg''ona vodiysi bo''ylab 12 kishigacha kichik guruh turlari.', 'Official tour operator DILRABO TRAVEL (est. 2018): Afrosiyob rail journeys, Ziyarat tours, Golden Triangle, and bespoke Fergana Valley crafts in small groups up to 12 guests.', 'РќР°Р№С‚Рё С‚СѓСЂ', 'Turni tanlash', 'Find Your Tour')
on conflict (key) do update set image_url = excluded.image_url, link_url = excluded.link_url, title_ru = excluded.title_ru, title_uz = excluded.title_uz, title_en = excluded.title_en, subtitle_ru = excluded.subtitle_ru, subtitle_uz = excluded.subtitle_uz, subtitle_en = excluded.subtitle_en, cta_ru = excluded.cta_ru, cta_uz = excluded.cta_uz, cta_en = excluded.cta_en;

insert into public.site_settings (key, value) values
  ('brand', '{"name":"Dilrabo Travel","tagline_ru":"РўСѓСЂРѕРїРµСЂР°С‚РѕСЂ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ Рё Р¦РµРЅС‚СЂР°Р»СЊРЅРѕР№ РђР·РёРё вЂў РЎ 2018 РіРѕРґР°","tagline_uz":"O''zbekiston va Markaziy Osiyo bo''ylab turoperator вЂў 2018-yildan beri","tagline_en":"Uzbekistan & Central Asia Tour Operator вЂў Est. 2018","default_locale":"ru"}'::jsonb),
  ('contacts', '{"phone":"+998 55 807 00 87","phone_secondary":"+998 99 233 00 87","email":"info@dilrabotravel.uz","address_ru":"Рі. Р¤РµСЂРіР°РЅР°, СѓР». Р¤Р°СЂРѕР±РёР№, 23Р’ (С„РёР»РёР°Р»С‹: РўР°С€РєРµРЅС‚, РђРЅРґРёР¶Р°РЅ, РќР°РјР°РЅРіР°РЅ, РљРѕРєР°РЅРґ, Р”Р¶РёР·Р°Рє)","address_uz":"Farg''ona sh., Farobiy ko''chasi, 23V (filiallar: Toshkent, Andijon, Namangan, Qo''qon, Jizzax)","address_en":"23V Farobiy St., Fergana (branches: Tashkent, Andijan, Namangan, Kokand, Jizzakh)","telegram":"https://t.me/+998558070087","whatsapp":"https://wa.me/998992330087","instagram":"https://dilrabotravel.com","work_hours_ru":"РџРЅвЂ“Р’СЃ: 08:00 вЂ“ 23:00","work_hours_uz":"DuвЂ“Ya: 08:00 вЂ“ 23:00","work_hours_en":"MonвЂ“Sun: 08:00 вЂ“ 23:00"}'::jsonb)
on conflict (key) do update set value = excluded.value;

insert into public.pages (id, slug, is_published) values
  ('55555555-5555-4555-8555-555555555501', 'about', true),
  ('55555555-5555-4555-8555-555555555502', 'corporate', true),
  ('55555555-5555-4555-8555-555555555503', 'faq', true),
  ('55555555-5555-4555-8555-555555555504', 'privacy', true),
  ('55555555-5555-4555-8555-555555555505', 'terms', true)
on conflict (slug) do nothing;

insert into public.page_translations (page_id, locale, title, subtitle, content, seo_title, seo_description) values
  ('55555555-5555-4555-8555-555555555501', 'ru', 'Рћ РєРѕРјРїР°РЅРёРё Dilrabo Travel', 'РЎ 2018 РіРѕРґР° РѕСЂРіР°РЅРёР·СѓРµРј РїСѓС‚РµС€РµСЃС‚РІРёСЏ РІ РјР°Р»С‹С… РіСЂСѓРїРїР°С… РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ Рё РјРёСЂСѓ', '{"history":"Dilrabo Travel РѕСЃРЅРѕРІР°РЅР° РІ Р¤РµСЂРіР°РЅРµ РІ 2018 РіРѕРґСѓ Рё РѕР±СЉРµРґРёРЅСЏРµС‚ 6 С„РёР»РёР°Р»РѕРІ РїРѕ РЈР·Р±РµРєРёСЃС‚Р°РЅСѓ: Р¤РµСЂРіР°РЅР°, РўР°С€РєРµРЅС‚, РђРЅРґРёР¶Р°РЅ, РќР°РјР°РЅРіР°РЅ, РљРѕРєР°РЅРґ Рё Р”Р¶РёР·Р°Рє.","mission":"РћС‚РєСЂС‹РІР°С‚СЊ РїРѕРґР»РёРЅРЅСѓСЋ РєСѓР»СЊС‚СѓСЂСѓ РЁС‘Р»РєРѕРІРѕРіРѕ РїСѓС‚Рё, Р¤РµСЂРіР°РЅСЃРєРѕР№ РґРѕР»РёРЅС‹ Рё Р·Р°СЂСѓР±РµР¶РЅС‹С… РєСѓСЂРѕСЂС‚РѕРІ СЃ Р·Р°Р±РѕС‚РѕР№ Рѕ РєР°Р¶РґРѕРј РіРѕСЃС‚Рµ.","values":["РњР°Р»С‹Рµ РіСЂСѓРїРїС‹ РѕС‚ 2 РґРѕ 12 С‡РµР»РѕРІРµРє","Р­РєСЃРїРµСЂС‚РЅС‹Рµ РіРёРґС‹ Рё СЂРµРјРµСЃР»РµРЅРЅС‹Рµ РјР°СЃС‚РµСЂ-РєР»Р°СЃСЃС‹","РРЅРєР»СЋР·РёРІРЅС‹Рµ РјР°СЂС€СЂСѓС‚С‹ Рё 6 РѕС„РёСЃРѕРІ РїРѕРґРґРµСЂР¶РєРё"]}'::jsonb, 'Рћ РєРѕРјРїР°РЅРёРё Dilrabo Travel', 'РСЃС‚РѕСЂРёСЏ, РјРёСЃСЃРёСЏ, С„РёР»РёР°Р»С‹ Рё РєРѕРјР°РЅРґР° С‚СѓСЂРѕРїРµСЂР°С‚РѕСЂР° Dilrabo Travel.'),
  ('55555555-5555-4555-8555-555555555501', 'uz', 'Dilrabo Travel kompaniyasi haqida', '2018-yildan beri O''zbekiston va dunyo bo''ylab kichik guruhli sayohatlar', '{"history":"Dilrabo Travel 2018-yilda Farg''onada tashkil etilgan bo''lib, bugungi kunda Farg''ona, Toshkent, Andijon, Namangan, Qo''qon va Jizzaxda 6 ta filialga ega.","mission":"Ipak yo''li, Farg''ona vodiysi va xorijiy yo''nalishlarni samimiy mehmondo''stlik bilan kashf etish.","values":["2 dan 12 kishigacha kichik guruhlar","Tajribali gidlar va hunarmandchilik dasturlari","Inkluziv marshrutlar va 6 ta ofis ko''magi"]}'::jsonb, 'Kompaniya haqida вЂ” Dilrabo Travel', 'Dilrabo Travel turoperatorining tarixi, missiyasi va filiallari.'),
  ('55555555-5555-4555-8555-555555555501', 'en', 'About Dilrabo Travel', 'Small-group journeys across Uzbekistan & the world since 2018', '{"history":"Founded in Fergana in 2018, Dilrabo Travel operates 6 offices across Uzbekistan: Fergana, Tashkent, Andijan, Namangan, Kokand, and Jizzakh.","mission":"Share authentic Silk Road heritage, Fergana crafts, and global travel with genuine personal care.","values":["Small groups of 2вЂ“12 guests","Scholar guides & artisan workshops","Inclusive routes & 6-branch support"]}'::jsonb, 'About Dilrabo Travel', 'History, mission, branches, and team of Dilrabo Travel.')
on conflict (page_id, locale) do update set title = excluded.title, subtitle = excluded.subtitle, content = excluded.content, seo_title = excluded.seo_title, seo_description = excluded.seo_description;


-- =============================================================================
-- FIRST ADMIN ACCOUNT SETUP (Run AFTER creating user in Authentication -> Users)
-- Replace 'admin@dilrabo.com' with your real admin email if different.
-- =============================================================================
/*
insert into public.users (id, email, full_name, is_active)
select id, email, coalesce(raw_user_meta_data->>'full_name', 'Admin Dilrabo'), true
from auth.users
where email = 'admin@dilrabo.com'
on conflict (id) do update set is_active = true;

insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where email = 'admin@dilrabo.com'
on conflict (user_id) do update set role = 'admin';
*/
