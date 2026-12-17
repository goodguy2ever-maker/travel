-- Tourism Agency — Web Platform & Admin CMS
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


-- Tourism Agency — Web Platform & Admin CMS
-- Migration 0002: Private RBAC Helpers, Row Level Security (RLS), and Storage Policies

-- =============================================================================
-- PRIVATE SCHEMA FOR NON-EXPOSED SECURITY HELPERS
-- =============================================================================
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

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
grant execute on function private.is_staff() to anon, authenticated;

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


-- Fix 42501 "permission denied for function is_staff" when anon selects published rows
grant usage on schema private to anon, authenticated;
grant execute on function private.is_staff() to anon, authenticated;


-- Dilrabo Travel (booking.dilrabo.com) — Seed Data (Trilingual: RU / UZ Latin / EN)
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
  ('11111111-1111-4111-8111-111111111101', 'ru', 'Пляжный отдых', 'Лучшие курорты у тёплого моря'),
  ('11111111-1111-4111-8111-111111111101', 'uz', 'Sohil dam olishi', 'Iliq dengiz bo''yidagi kurortlar'),
  ('11111111-1111-4111-8111-111111111101', 'en', 'Beach Holidays', 'Handpicked seaside resorts'),
  ('11111111-1111-4111-8111-111111111102', 'ru', 'Семейные туры', 'Комфортные программы для семей с детьми'),
  ('11111111-1111-4111-8111-111111111102', 'uz', 'Oilaviy sayohatlar', 'Bolalar bilan qulay dam olish'),
  ('11111111-1111-4111-8111-111111111102', 'en', 'Family Travel', 'Thoughtful itineraries for all ages'),
  ('11111111-1111-4111-8111-111111111103', 'ru', 'Приключения', 'Горы, сафари и активные маршруты'),
  ('11111111-1111-4111-8111-111111111103', 'uz', 'Sarguzashtlar', 'Tog''lar, safari va faol yo''nalishlar'),
  ('11111111-1111-4111-8111-111111111103', 'en', 'Adventure', 'Mountains, safaris, and active expeditions'),
  ('11111111-1111-4111-8111-111111111104', 'ru', 'Культурные туры', 'Наследие, архитектура и гастрономия'),
  ('11111111-1111-4111-8111-111111111104', 'uz', 'Madaniy turlar', 'Tarixiy meros va me''morchilik'),
  ('11111111-1111-4111-8111-111111111104', 'en', 'Cultural Tours', 'Heritage cities and curated routes'),
  ('11111111-1111-4111-8111-111111111105', 'ru', 'Luxury-туры', 'Премиальные виллы и консьерж'),
  ('11111111-1111-4111-8111-111111111105', 'uz', 'Luxury sayohatlar', 'Premium villalar va konsyerj'),
  ('11111111-1111-4111-8111-111111111105', 'en', 'Luxury Travel', 'Private villas and bespoke concierge'),
  ('11111111-1111-4111-8111-111111111106', 'ru', 'Деловой туризм', 'Корпоративные выезды и MICE'),
  ('11111111-1111-4111-8111-111111111106', 'uz', 'Biznes sayohatlar', 'Korporativ safarlar va MICE'),
  ('11111111-1111-4111-8111-111111111106', 'en', 'Business Travel', 'Corporate retreats and MICE'),
  ('11111111-1111-4111-8111-111111111107', 'ru', 'Туры выходного дня', 'Короткие поездки на 2–4 дня'),
  ('11111111-1111-4111-8111-111111111107', 'uz', 'Dam olish kunlari turlari', '2–4 kunlik qisqa sayohatlar'),
  ('11111111-1111-4111-8111-111111111107', 'en', 'Weekend Tours', 'Effortless 2–4 day escapes')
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
  ('22222222-2222-4222-8222-222222222201', 'ru', 'Турция', 'Средиземноморские курорты, Стамбул и Каппадокия', 'От изысканных отелей Антальи и Бодрума до утренних полётов на воздушных шарах в Каппадокии и исторического Стамбула.', array['Анталья','Стамбул','Бодрум','Каппадокия'], '{"visa":"Без визы до 90 дней","flight":"~4 ч 30 мин из Ташкента","season":"Апрель — Ноябрь"}'::jsonb, 'Туры в Турцию из Ташкента', 'Подбор премиальных туров в Турцию: Стамбул, Анталья, Бодрум и Каппадокия.'),
  ('22222222-2222-4222-8222-222222222201', 'uz', 'Turkiya', 'O''rta yer dengizi kurortlari, Istanbul va Kapadokya', 'Antaliya va Bodrumning nufuzli mehmonxonalaridan tortib, Kapadokyada havo sharlari parvozi va tarixiy Istanbulgacha.', array['Antaliya','Istanbul','Bodrum','Kapadokya'], '{"visa":"90 kungacha vizasiz","flight":"Toshkentdan ~4 soat 30 daqiqa","season":"Aprel — Noyabr"}'::jsonb, 'Turkiyaga turlar — Dilrabo Travel', 'Istanbul, Antaliya, Bodrum va Kapadokyaga premium turlar.'),
  ('22222222-2222-4222-8222-222222222201', 'en', 'Turkey', 'Mediterranean resorts, Istanbul & Cappadocia', 'From Riviera retreats in Antalya and Bodrum to sunrise hot-air balloons over Cappadocia and timeless Istanbul.', array['Antalya','Istanbul','Bodrum','Cappadocia'], '{"visa":"Visa-free up to 90 days","flight":"~4h 30m from Tashkent","season":"April — November"}'::jsonb, 'Turkey Tours & Packages', 'Curated Turkey holidays covering Istanbul, Antalya, Bodrum, and Cappadocia.'),
  ('22222222-2222-4222-8222-222222222202', 'ru', 'ОАЭ', 'Дубай, Абу-Даби и курорты Персидского залива', 'Ультрасовременная архитектура, безупречный сервис, пустынные резорты и первоклассный шопинг круглый год.', array['Дубай','Абу-Даби','Рас-эль-Хайма'], '{"visa":"Без визы до 30 дней","flight":"~3 ч 30 мин из Ташкента","season":"Октябрь — Май"}'::jsonb, 'Туры в ОАЭ и Дубай', 'Отдых и деловые поездки в Дубай и Абу-Даби.'),
  ('22222222-2222-4222-8222-222222222202', 'uz', 'BAA', 'Dubay, Abu-Dabi va Fors ko''rfazi kurortlari', 'Zamonaviy arxitektura, yuqori darajadagi xizmat, cho''l resortlari va yil bo''yi qulay dam olish.', array['Dubay','Abu-Dabi','Ras-al-Xayma'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~3 soat 30 daqiqa","season":"Oktyabr — May"}'::jsonb, 'BAA va Dubayga turlar', 'Dubay va Abu-Dabiga dam olish hamda biznes safarlari.'),
  ('22222222-2222-4222-8222-222222222202', 'en', 'UAE', 'Dubai, Abu Dhabi & Arabian Gulf resorts', 'Iconic skylines, desert sanctuaries, Michelin dining, and effortless winter sunshine.', array['Dubai','Abu Dhabi','Ras Al Khaimah'], '{"visa":"Visa-free up to 30 days","flight":"~3h 30m from Tashkent","season":"October — May"}'::jsonb, 'UAE & Dubai Luxury Tours', 'Private and family journeys to Dubai and Abu Dhabi.'),
  ('22222222-2222-4222-8222-222222222203', 'ru', 'Узбекистан', 'Жемчужины Шёлкового пути и горные курорты', 'Авторские культурные маршруты по Самарканду, Бухаре, Хиве и уикенды в горах Чимгана и Амирсоя.', array['Самарканд','Бухара','Хива','Амирсой'], '{"visa":"Внутренний туризм","flight":"Скоростной поезд Afrosiyob","season":"Круглый год"}'::jsonb, 'Туры по Узбекистану', 'Авторские туры в Самарканд, Бухару, Хиву и горные уикенды.'),
  ('22222222-2222-4222-8222-222222222203', 'uz', 'O''zbekiston', 'Ipak yo''li durdonalari va tog'' kurortlari', 'Samarqand, Buxoro, Xiva bo''ylab mualliflik madaniy turlari hamda Amirsoy tog'' dam olish dasturlari.', array['Samarqand','Buxoro','Xiva','Amirsoy'], '{"visa":"Ichki turizm","flight":"Afrosiyob tezyurar poyezdi","season":"Yil bo''yi"}'::jsonb, 'O''zbekiston bo''ylab turlar', 'Samarqand, Buxoro, Xiva va Amirsoyga eksklyuziv turlar.'),
  ('22222222-2222-4222-8222-222222222203', 'en', 'Uzbekistan', 'Silk Road heritage & alpine escapes', 'Bespoke heritage expeditions through Samarkand, Bukhara, and Khiva alongside Amirsoy mountain retreats.', array['Samarkand','Bukhara','Khiva','Amirsoy'], '{"visa":"Domestic & inbound","flight":"High-speed Afrosiyob rail","season":"Year-round"}'::jsonb, 'Uzbekistan Silk Road Tours', 'Curated cultural & luxury tours across Samarkand, Bukhara, and Khiva.'),
  ('22222222-2222-4222-8222-222222222204', 'ru', 'Мальдивы', 'Уединённые водные виллы в Индийском океане', 'Белоснежные атоллы, кристальные лагуны, приватные ужины и безупречный сервис для романтического и семейного отдыха.', array['Мале','Баа Атолл','Ари Атолл'], '{"visa":"Виза по прилёте бесплатно","flight":"Стыковочный рейс ~8 ч","season":"Ноябрь — Апрель"}'::jsonb, 'Туры на Мальдивы', 'Премиальные водные виллы и курорты на Мальдивах.'),
  ('22222222-2222-4222-8222-222222222204', 'uz', 'Maldiv orollari', 'Hind okeanidagi sokin suv usti villalari', 'Oppoq atollar, tiniq lagunalar, shaxsiy kechki ovqatlar va romantik hamda oilaviy hordiq.', array['Male','Baa Atolli','Ari Atolli'], '{"visa":"Kelishda bepul viza","flight":"Qulay reys ~8 soat","season":"Noyabr — Aprel"}'::jsonb, 'Maldiv orollariga turlar', 'Maldiv orollaridagi eng sara suv usti villalari.'),
  ('22222222-2222-4222-8222-222222222204', 'en', 'Maldives', 'Secluded overwater villas in the Indian Ocean', 'Turquoise lagoons, private reefs, and effortless barefoot luxury.', array['Male','Baa Atoll','Ari Atoll'], '{"visa":"Free visa on arrival","flight":"~8h connecting flight","season":"November — April"}'::jsonb, 'Maldives Luxury Escapes', 'Tailor-made overwater villa packages in the Maldives.'),
  ('22222222-2222-4222-8222-222222222205', 'ru', 'Таиланд', 'Тропические острова Пхукет, Самуи и Бангкок', 'Экзотическая природа, SPA-ритуалы, живописные бухты и гастрономические открытия.', array['Пхукет','Самуи','Бангкок','Краби'], '{"visa":"Без визы до 60 дней","flight":"~6 ч 40 мин из Ташкента","season":"Ноябрь — Март"}'::jsonb, 'Туры в Таиланд', 'Пляжный отдых на Пхукете и Самуи с комфортным перелётом.'),
  ('22222222-2222-4222-8222-222222222205', 'uz', 'Tailand', 'Pxuket, Samui va Bangkokning tropik orollari', 'Ekzotik tabiat, SPA marosimlari, go''zal ko''rfazlar va gastronomik kashfiyotlar.', array['Pxuket','Samui','Bangkok','Krabi'], '{"visa":"60 kungacha vizasiz","flight":"Toshkentdan ~6 soat 40 daqiqa","season":"Noyabr — Mart"}'::jsonb, 'Tailandga turlar', 'Pxuket va Samuida unutilmas tropik dam olish.'),
  ('22222222-2222-4222-8222-222222222205', 'en', 'Thailand', 'Tropical islands of Phuket, Samui & Bangkok', 'Emerald limestone bays, holistic wellness retreats, and vibrant street-to-fine dining.', array['Phuket','Koh Samui','Bangkok','Krabi'], '{"visa":"Visa-free up to 60 days","flight":"~6h 40m from Tashkent","season":"November — March"}'::jsonb, 'Thailand Island & City Tours', 'Curated Phuket, Samui, and Bangkok travel packages.'),
  ('22222222-2222-4222-8222-222222222206', 'ru', 'Египет', 'Шарм-эль-Шейх, Хургада и древние пирамиды Гизы', 'Красное море с коралловыми рифами, курорты All Inclusive и круизы по Нилу.', array['Шарм-эль-Шейх','Хургада','Каир','Луксор'], '{"visa":"Синайский штамп / виза по прилёте","flight":"~5 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Египет — Шарм-эль-Шейх и Хургада', 'Семейный и пляжный отдых в Египте с прямыми рейсами.'),
  ('22222222-2222-4222-8222-222222222206', 'uz', 'Misr', 'Sharm-el-Sheyx, Xurgada va qadimiy Giza ehromlari', 'Marjon riflariga boy Qizil dengiz, All Inclusive kurortlar va Nil daryosi bo''ylab sayohatlar.', array['Sharm-el-Sheyx','Xurgada','Qohira','Luksor'], '{"visa":"Kelishda viza / Sinay muhri","flight":"Toshkentdan ~5 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Misrga turlar — Sharm-el-Sheyx', 'Qizil dengiz sohillarida qulay oilaviy dam olish.'),
  ('22222222-2222-4222-8222-222222222206', 'en', 'Egypt', 'Sharm El-Sheikh, Hurghada & ancient Giza pyramids', 'Vibrant Red Sea coral reefs, All Inclusive resorts, and timeless Nile heritage.', array['Sharm El-Sheikh','Hurghada','Cairo','Luxor'], '{"visa":"Visa on arrival / Sinai stamp","flight":"~5h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Egypt Red Sea & Cairo Tours', 'Red Sea resort packages and Nile cultural journeys.'),
  ('22222222-2222-4222-8222-222222222207', 'ru', 'Грузия', 'Тбилиси, Кавказские горы, Кахетия и Батуми', 'Атмосферный старый Тбилиси, гастрономические маршруты, горнолыжный Гудаури и побережье Батуми.', array['Тбилиси','Батуми','Гудаури','Казбеги'], '{"visa":"Без визы до 365 дней","flight":"~3 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Грузию из Ташкента', 'Авторские и гастрономические туры по Грузии.'),
  ('22222222-2222-4222-8222-222222222207', 'uz', 'Gruziya', 'Tbilisi, Kavkaz tog''lari, Kaxetiya va Batumi', 'Qadimiy Tbilisi ko''chalari, milliy taomlar, Gudauri tog''-chang''i kurorti va Batumi sohili.', array['Tbilisi','Batumi','Gudauri','Kazbegi'], '{"visa":"365 kungacha vizasiz","flight":"Toshkentdan ~3 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Gruziyaga turlar — Tbilisi va Batumi', 'Gruziya bo''ylab madaniy va tog'' sayohatlari.'),
  ('22222222-2222-4222-8222-222222222207', 'en', 'Georgia', 'Tbilisi, Caucasus peaks, Kakheti & Batumi', 'Historic Tbilisi charm, culinary heritage, Gudauri ski slopes, and Black Sea resorts.', array['Tbilisi','Batumi','Gudauri','Kazbegi'], '{"visa":"Visa-free up to 365 days","flight":"~3h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Georgia & Caucasus Tours', 'Curated Tbilisi, Kazbegi, and Batumi journeys.'),
  ('22222222-2222-4222-8222-222222222208', 'ru', 'Азербайджан', 'Баку, Старый город Ичери-Шехер и горный курорт Шахдаг', 'Огни современного Баку, каспийский бульвар, оздоровительный Нафталан и альпийский Шахдаг.', array['Баку','Шахдаг','Габала','Нафталан'], '{"visa":"Без визы до 90 дней","flight":"~3 ч из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Азербайджан и Баку', 'Уикенды в Баку и оздоровительные туры в Азербайджан.'),
  ('22222222-2222-4222-8222-222222222208', 'uz', 'Ozarbayjon', 'Boku, Icheri-Sheher va Shaxdag tog'' kurorti', 'Zamonaviy Boku, Kaspiy bo''yi, Naftalan sanatoriylari va Shaxdag tog'' dam olish maskani.', array['Boku','Shaxdag','Gabala','Naftalan'], '{"visa":"90 kungacha vizasiz","flight":"Toshkentdan ~3 soat","season":"Yil bo''yi"}'::jsonb, 'Ozarbayjon va Bokuga turlar', 'Boku shahriga dam olish va sog''lomlashtirish turlari.'),
  ('22222222-2222-4222-8222-222222222208', 'en', 'Azerbaijan', 'Baku, Icherisheher Old City & Shahdag mountain resort', 'Caspian seafront elegance, historic Baku, wellness retreats, and mountain escapes.', array['Baku','Shahdag','Gabala','Naftalan'], '{"visa":"Visa-free up to 90 days","flight":"~3h from Tashkent","season":"Year-round"}'::jsonb, 'Azerbaijan & Baku Tours', 'Baku city breaks and Shahdag mountain retreats.'),
  ('22222222-2222-4222-8222-222222222209', 'ru', 'Саудовская Аравия', 'Джидда, Эр-Рияд, оазис Аль-Ула и комфортные программы', 'Древний оазис Аль-Ула, курорты Красного моря, деловой Эр-Рияд и паломнические поездки.', array['Джидда','Эр-Рияд','Аль-Ула','Медина'], '{"visa":"Электронная виза (eVisa)","flight":"~5 ч из Ташкента","season":"Октябрь — Апрель"}'::jsonb, 'Туры в Саудовскую Аравию', 'Культурные, деловые и паломнические поездки.'),
  ('22222222-2222-4222-8222-222222222209', 'uz', 'Saudiya Arabistoni', 'Jidda, Ar-Riyod, Al-Ula va qulay safar dasturlari', 'Qadimiy Al-Ula vohasi, Qizil dengiz kurortlari, biznes Ar-Riyod va ziyorat dasturlari.', array['Jidda','Ar-Riyod','Al-Ula','Madina'], '{"visa":"Elektron viza (eVisa)","flight":"Toshkentdan ~5 soat","season":"Oktyabr — Aprel"}'::jsonb, 'Saudiya Arabistoniga turlar', 'Al-Ula, Jidda va Ar-Riyod bo''ylab sayohatlar.'),
  ('22222222-2222-4222-8222-222222222209', 'en', 'Saudi Arabia', 'Jeddah, Riyadh, AlUla heritage & Red Sea sanctuaries', 'Monumental desert canyons of AlUla, cosmopolitan Riyadh, and pristine Red Sea resorts.', array['Jeddah','Riyadh','AlUla','Madinah'], '{"visa":"eVisa available","flight":"~5h from Tashkent","season":"October — April"}'::jsonb, 'Saudi Arabia & AlUla Tours', 'Luxury heritage and business journeys across Saudi Arabia.'),
  ('22222222-2222-4222-8222-222222222210', 'ru', 'Катар', 'Доха, пляжные курорты и восточная футуристика', 'Музей исламского искусства, остров Жемчужина Катара и курорты высшего уровня в Дохе.', array['Доха','Лусаил'], '{"visa":"Без визы до 30 дней","flight":"~3 ч 45 мин из Ташкента","season":"Октябрь — Апрель"}'::jsonb, 'Туры в Катар — Доха 5*', 'Премиальный отдых и стоповер-программы в Дохе.'),
  ('22222222-2222-4222-8222-222222222210', 'uz', 'Qatar', 'Doha, sohil kurortlari va zamonaviy sharqona shahar', 'Dohadagi hashamatli mehmonxonalar, Pearl-Qatar oroli va cho''l safarilari.', array['Doha','Lusail'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~3 soat 45 daqiqa","season":"Oktyabr — Aprel"}'::jsonb, 'Qatarga turlar — Doha', 'Doha shahrida premium dam olish.'),
  ('22222222-2222-4222-8222-222222222210', 'en', 'Qatar', 'Doha, waterfront resorts & Arabian hospitality', 'World-class museums, The Pearl-Qatar, and serene beach resorts in Doha.', array['Doha','Lusail'], '{"visa":"Visa-free up to 30 days","flight":"~3h 45m from Tashkent","season":"October — April"}'::jsonb, 'Qatar & Doha Luxury Tours', 'Curated city and beach escapes in Doha.'),
  ('22222222-2222-4222-8222-222222222211', 'ru', 'Малайзия', 'Куала-Лумпур, башни Петронас и остров Лангкави', 'Гармония тропических островов Лангкави и динамичной столицы Куала-Лумпура.', array['Куала-Лумпур','Лангкави','Пенанг'], '{"visa":"Без визы до 30 дней","flight":"~7 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Малайзию', 'Комбинированные туры Куала-Лумпур + Лангкави.'),
  ('22222222-2222-4222-8222-222222222211', 'uz', 'Malayziya', 'Kuala-Lumpur, Petronas minoralari va Langkavi oroli', 'Langkavining tropik sohillari va zamonaviy Kuala-Lumpur shahrining uyg''unligi.', array['Kuala-Lumpur','Langkavi','Penang'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~7 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Malayziyaga turlar', 'Kuala-Lumpur va Langkaviga sayohat paketlari.'),
  ('22222222-2222-4222-8222-222222222211', 'en', 'Malaysia', 'Kuala Lumpur skyline & Langkawi island retreats', 'Twin-center holidays pairing cosmopolitan Kuala Lumpur with Langkawi beaches.', array['Kuala Lumpur','Langkawi','Penang'], '{"visa":"Visa-free up to 30 days","flight":"~7h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Malaysia Tours & Island Escapes', 'Kuala Lumpur and Langkawi luxury travel packages.'),
  ('22222222-2222-4222-8222-222222222212', 'ru', 'Индонезия (Бали)', 'Джунгли Убуда, виллы Нуса-Дуа и закаты Улувату', 'Эксклюзивные виллы среди рисовых террас Убуда и океанские курорты Бали.', array['Бали (Убуд)','Нуса-Дуа','Семиньяк','Улувату'], '{"visa":"Виза по прилёте","flight":"Стыковочный рейс ~10 ч","season":"Апрель — Октябрь"}'::jsonb, 'Туры на Бали (Индонезия)', 'Виллы, ретриты и пляжный отдых на острове Бали.'),
  ('22222222-2222-4222-8222-222222222212', 'uz', 'Indoneziya (Bali)', 'Ubud o''rmonlari, Nusa-Dua villalari va Uluwatu', 'Ubudning yam-yashil terassalari va Nusa-Duadagi hashamatli okean kurortlari.', array['Bali (Ubud)','Nusa-Dua','Seminyak','Uluwatu'], '{"visa":"Kelishda viza","flight":"Qulay reys ~10 soat","season":"Aprel — Oktyabr"}'::jsonb, 'Baliga turlar — Indoneziya', 'Bali orolida villalar va premium hordiq.'),
  ('22222222-2222-4222-8222-222222222212', 'en', 'Indonesia (Bali)', 'Ubud rainforest villas & Nusa Dua coastal resorts', 'Holistic jungle sanctuaries in Ubud paired with cliffside ocean resorts.', array['Ubud','Nusa Dua','Seminyak','Uluwatu'], '{"visa":"Visa on arrival","flight":"~10h connecting flight","season":"April — October"}'::jsonb, 'Bali Luxury Villas & Retreats', 'Bespoke Ubud and Nusa Dua itineraries in Bali.'),
  ('22222222-2222-4222-8222-222222222213', 'ru', 'Вьетнам', 'Остров Фукуок, Нячанг, Дананг и бухта Халонг', 'Тёплое море на острове Фукуок, семейные курорты Нячанга и впечатляющие бухты.', array['Фукуок','Нячанг','Дананг','Ханой'], '{"visa":"Электронная виза / без визы на Фукуок","flight":"~7 ч 20 мин из Ташкента","season":"Ноябрь — Апрель"}'::jsonb, 'Туры во Вьетнам — Фукуок и Нячанг', 'Прямые туры на Фукуок и курорты Вьетнама.'),
  ('22222222-2222-4222-8222-222222222213', 'uz', 'Vyetnam', 'Fukuok oroli, Nyachang, Danang va Xalong ko''rfazi', 'Fukuok orolidagi iliq dengiz, Nyachang oilaviy kurortlari va betakror tabiat.', array['Fukuok','Nyachang','Danang','Xanoy'], '{"visa":"eVisa / Fukuok oroliga vizasiz","flight":"Toshkentdan ~7 soat 20 daqiqa","season":"Noyabr — Aprel"}'::jsonb, 'Vyetnamga turlar — Fukuok', 'Fukuok va Nyachang kurortlariga dam olish turlari.'),
  ('22222222-2222-4222-8222-222222222213', 'en', 'Vietnam', 'Phu Quoc Island, Nha Trang, Danang & Ha Long Bay', 'Tranquil island resorts on Phu Quoc, coastal Danang, and emerald Ha Long cruises.', array['Phu Quoc','Nha Trang','Danang','Hanoi'], '{"visa":"eVisa / Phu Quoc visa exemption","flight":"~7h 20m from Tashkent","season":"November — April"}'::jsonb, 'Vietnam & Phu Quoc Tours', 'Curated Phu Quoc and Vietnam coastal escapes.'),
  ('22222222-2222-4222-8222-222222222214', 'ru', 'Италия', 'Рим, Милан, Венеция, Флоренция и озеро Комо', 'Классическое искусство, шопинг в Милане, виллы на озере Комо и побережье Амальфи.', array['Рим','Милан','Венеция','Комо'], '{"visa":"Шенгенская виза (полное сопровождение)","flight":"~7 ч из Ташкента","season":"Апрель — Октябрь"}'::jsonb, 'Туры в Италию — Рим, Милан, Комо', 'Экскурсионные и luxury-туры по Италии.'),
  ('22222222-2222-4222-8222-222222222214', 'uz', 'Italiya', 'Rim, Milan, Venetsiya, Florensiya va Komo ko''li', 'Klassik san''at, Milanda xaridlar, Komo ko''li bo''yidagi villalar va Amalfi sohili.', array['Rim','Milan','Venetsiya','Komo'], '{"visa":"Shengen vizasi (to''liq ko''mak)","flight":"Toshkentdan ~7 soat","season":"Aprel — Oktyabr"}'::jsonb, 'Italiyaga turlar — Rim va Milan', 'Italiya bo''ylab madaniy va eksklyuziv sayohatlar.'),
  ('22222222-2222-4222-8222-222222222214', 'en', 'Italy', 'Rome, Milan, Venice, Florence & Lake Como', 'Timeless architecture, Milan fashion, Lake Como villas, and Amalfi Coast journeys.', array['Rome','Milan','Venice','Lake Como'], '{"visa":"Schengen visa assistance","flight":"~7h from Tashkent","season":"April — October"}'::jsonb, 'Italy Signature Tours', 'Private cultural and luxury escapes across Italy.'),
  ('22222222-2222-4222-8222-222222222215', 'ru', 'Франция', 'Париж, Лазурный берег и замки Луары', 'Бутик-отели Парижа, семейный Диснейленд и утончённый отдых в Ницце и Каннах.', array['Париж','Ницца','Канны','Куршевель'], '{"visa":"Шенгенская виза","flight":"~7 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры во Францию — Париж и Лазурный берег', 'Романтические, семейные и VIP-туры во Францию.'),
  ('22222222-2222-4222-8222-222222222215', 'uz', 'Fransiya', 'Parij, Moviy sohil va Luara qal''alari', 'Parij butik-mehmonxonalari, oilaviy Disneylend hamda Nitssa va Kann kurortlari.', array['Parij','Nitssa','Kann','Kurshevel'], '{"visa":"Shengen vizasi","flight":"Toshkentdan ~7 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Fransiyaga turlar — Parij', 'Parij va Moviy sohil bo''ylab sayohat dasturlari.'),
  ('22222222-2222-4222-8222-222222222215', 'en', 'France', 'Paris, French Riviera & Alpine resorts', 'Haute hospitality in Paris, family Disneyland escapes, Nice, and Cannes.', array['Paris','Nice','Cannes','Courchevel'], '{"visa":"Schengen visa","flight":"~7h 30m from Tashkent","season":"Year-round"}'::jsonb, 'France & Paris Curated Tours', 'Bespoke Paris and French Riviera travel.'),
  ('22222222-2222-4222-8222-222222222216', 'ru', 'Швейцария', 'Цюрих, Женева, Альпы и панорамные поезда', 'Альпийские шале, оздоровительные клиники, Цюрих, Женева и панорамный Glacier Express.', array['Цюрих','Женева','Люцерн','Церматт'], '{"visa":"Шенгенская виза","flight":"Стыковочный рейс ~8 ч","season":"Круглый год"}'::jsonb, 'Туры в Швейцарию', 'Премиальный отдых в Альпах и городах Швейцарии.'),
  ('22222222-2222-4222-8222-222222222216', 'uz', 'Shveysariya', 'Syurix, Jeneva, Alp tog''lari va panoramali poyezdlar', 'Alp kurortlari, Syurix va Jenevada biznes va sog''lomlashtirish safarlari.', array['Syurix','Jeneva','Lyutsern','Sermatt'], '{"visa":"Shengen vizasi","flight":"Qulay reys ~8 soat","season":"Yil bo''yi"}'::jsonb, 'Shveysariyaga turlar', 'Alp tog''lari va Shveysariya shaharlariga sayohat.'),
  ('22222222-2222-4222-8222-222222222216', 'en', 'Switzerland', 'Zurich, Geneva, Swiss Alps & scenic rail journeys', 'Alpine sanctuaries, Swiss wellness clinics, and panoramic rail adventures.', array['Zurich','Geneva','Lucerne','Zermatt'], '{"visa":"Schengen visa","flight":"~8h connecting flight","season":"Year-round"}'::jsonb, 'Switzerland Alpine & City Tours', 'Luxury Swiss Alps and lakeside itineraries.'),
  ('22222222-2222-4222-8222-222222222217', 'ru', 'Испания', 'Барселона, Мадрид, Марбелья и Тенерифе', 'Шедевры Гауди в Барселоне, пляжи Коста-дель-Соль и вечная весна на Тенерифе.', array['Барселона','Мадрид','Марбелья','Тенерифе'], '{"visa":"Шенгенская виза","flight":"Стыковочный рейс ~9 ч","season":"Май — Октябрь"}'::jsonb, 'Туры в Испанию — Барселона и Тенерифе', 'Отдых в Барселоне, Марбелье и на Канарских островах.'),
  ('22222222-2222-4222-8222-222222222217', 'uz', 'Ispaniya', 'Barselona, Madrid, Marbelya va Tenerife', 'Barselonadagi Gaudi me''morchiligi, O''rta yer dengizi sohillari va Tenerife oroli.', array['Barselona','Madrid','Marbelya','Tenerife'], '{"visa":"Shengen vizasi","flight":"Qulay reys ~9 soat","season":"May — Oktyabr"}'::jsonb, 'Ispaniyaga turlar — Barselona', 'Barselona va Tenerife bo''ylab sayohat paketlari.'),
  ('22222222-2222-4222-8222-222222222217', 'en', 'Spain', 'Barcelona, Madrid, Marbella & Tenerife', 'Gaudi landmarks, Andalusian resorts, and year-round Atlantic sunshine in Tenerife.', array['Barcelona','Madrid','Marbella','Tenerife'], '{"visa":"Schengen visa","flight":"~9h connecting flight","season":"May — October"}'::jsonb, 'Spain & Barcelona Luxury Tours', 'Barcelona, Marbella, and Tenerife travel packages.'),
  ('22222222-2222-4222-8222-222222222218', 'ru', 'Япония', 'Токио, Киото, Осака и цветение сакуры', 'Футуристический Токио, древние храмы Киото, рёканы с онсэнами и скоростные поезда Синкансэн.', array['Токио','Киото','Осака','Фудзи'], '{"visa":"Виза (сопровождение агентства)","flight":"~8 ч 30 мин из Ташкента","season":"Март — Май, Октябрь — Ноябрь"}'::jsonb, 'Туры в Японию — Токио и Киото', 'Авторские путешествия в Японию на сезон сакуры и момидзи.'),
  ('22222222-2222-4222-8222-222222222218', 'uz', 'Yaponiya', 'Tokio, Kioto, Osaka va sakura gullashi', 'Zamonaviy Tokio, qadimiy Kioto ibodatxonalari va Shinkansen tezyurar poyezdlari.', array['Tokio','Kioto','Osaka','Fudzi'], '{"visa":"Viza (agentlik ko''magi)","flight":"Toshkentdan ~8 soat 30 daqiqa","season":"Mart — May, Oktyabr — Noyabr"}'::jsonb, 'Yaponiyaga turlar — Tokio va Kioto', 'Tokio va Kioto bo''ylab mualliflik turlari.'),
  ('22222222-2222-4222-8222-222222222218', 'en', 'Japan', 'Tokyo, Kyoto, Osaka & cherry blossom trails', 'Neon Tokyo, historic Kyoto ryokans, Mount Fuji vistas, and Shinkansen bullet rail.', array['Tokyo','Kyoto','Osaka','Mount Fuji'], '{"visa":"Tourist visa with agency support","flight":"~8h 30m from Tashkent","season":"March — May, October — November"}'::jsonb, 'Japan Tokyo & Kyoto Tours', 'Curated cultural journeys across Japan.'),
  ('22222222-2222-4222-8222-222222222219', 'ru', 'Южная Корея', 'Сеул, Пусан, остров Чеджу и медицинский туризм', 'Динамичный Сеул, дворцы династии Чосон, прибрежный Пусан и оздоровительные программы.', array['Сеул','Пусан','Чеджу'], '{"visa":"Виза / K-ETA","flight":"~6 ч 30 мин из Ташкента","season":"Весна и Осень"}'::jsonb, 'Туры в Южную Корею — Сеул и Пусан', 'Экскурсионные, деловые и медицинские туры в Корею.'),
  ('22222222-2222-4222-8222-222222222219', 'uz', 'Janubiy Koreya', 'Seul, Pusan, Jeju oroli va tibbiy turizm', 'Zamonaviy Seul, qadimiy saroylar, Pusan sohili va sog''lomlashtirish dasturlari.', array['Seul','Pusan','Jeju'], '{"visa":"Viza / K-ETA","flight":"Toshkentdan ~6 soat 30 daqiqa","season":"Bahor va Kuz"}'::jsonb, 'Janubiy Koreyaga turlar — Seul', 'Seul, Pusan va Jejuga sayohat dasturlari.'),
  ('22222222-2222-4222-8222-222222222219', 'en', 'South Korea', 'Seoul, Busan, Jeju Island & wellness travel', 'Royal palaces and cutting-edge design in Seoul alongside Busan and Jeju Island.', array['Seoul','Busan','Jeju'], '{"visa":"Visa / K-ETA","flight":"~6h 30m from Tashkent","season":"Spring & Autumn"}'::jsonb, 'South Korea & Seoul Tours', 'Curated Seoul, Busan, and Jeju travel packages.'),
  ('22222222-2222-4222-8222-222222222220', 'ru', 'Казахстан', 'Алматы, горный курорт Шымбулак, Чарын и Астана', 'Уикенды в горах Заилийского Алатау, Большое Алматинское озеро и деловые поездки в Астану.', array['Алматы','Астана','Шымбулак'], '{"visa":"Без визы до 30 дней","flight":"~1 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Казахстан — Алматы и Астана', 'Горные уикенды и корпоративные поездки в Казахстан.'),
  ('22222222-2222-4222-8222-222222222220', 'uz', 'Qozog''iston', 'Olmaota, Shimbuloq tog'' kurorti va Ostona', 'Olmaota tog''lari, Charyn kanyoni va Ostona shahriga qulay hafta oxiri turlari.', array['Olmaota','Ostona','Shimbuloq'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~1 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Qozog''istonga turlar — Olmaota', 'Olmaota va Shimbuloqqa dam olish hamda biznes turlari.'),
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
  ('33333333-3333-4333-8333-333333330001', 'intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'domestic', 'group', 0, null, 'USD', 'per_person', 2, 1, null, null, 12, 1, 12, null, 'Отели 3–4* в Бухаре (под запрос)', '3*–4*', 'Standard / Twin', 'Завтрак и ужин (HB)', 'published', true, false, 1, 99),
  ('33333333-3333-4333-8333-333333330002', 'devyatidnevnoe-poezdnoe-puteshestvie-po-uzbekistanu', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 9, 8, null, null, 12, 2, 12, null, 'Отели 3–4* и традиционные гестхаусы', '3*–4* & Guesthouse', 'Standard / Heritage Twin', 'Завтраки и ужины (HB)', 'published', true, false, 2, 98),
  ('33333333-3333-4333-8333-333333330003', 'ocharovanie-uzbekistana-8-dnej', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 8, 7, null, null, 12, 2, 12, null, 'Отели 3–4* по маршруту', '3*–4*', 'Standard / Twin', 'Завтраки и ужины (HB)', 'published', true, false, 3, 97),
  ('33333333-3333-4333-8333-333333330004', 'zolotoj-treugolnik-uzbekistan-tadzhikistan-kyrgyzstan-8-dnej', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'international', 'group', 0, null, 'USD', 'per_person', 8, 8, null, null, 12, 2, 12, null, 'Отели и гостевые дома по маршруту', '3*–4* & Boutique', 'Standard / Twin', 'Завтраки и ужины (HB)', 'published', true, false, 4, 95),
  ('33333333-3333-4333-8333-333333330005', 'umra-plyus-uzbekistan', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'family', 0, null, 'USD', 'per_person', 4, 3, null, null, 16, 2, 16, null, 'Халяль-дружественные отели 3–4*', '3*–4*', 'Standard / Family', 'Завтрак, обед и ужин (халяль)', 'published', false, true, 5, 94),
  ('33333333-3333-4333-8333-333333330006', 'uzbekistan-ziarah-fergana', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 10, 8, null, null, 12, 2, 12, null, 'Отели 3–4* по маршруту', '3*–4*', 'Standard / Twin', 'Завтраки, обеды и ужины (халяль)', 'published', false, false, 6, 92),
  ('33333333-3333-4333-8333-333333330007', 'uzbekistan-ziarah', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 8, 7, null, null, 12, 2, 12, null, 'Отели 3–4*', '3*–4*', 'Standard / Twin', 'Завтраки, обеды и ужины (халяль)', 'published', false, false, 7, 90),
  ('33333333-3333-4333-8333-333333330008', 'sokrovishcha-fergany-margilan-rishtan-kokand-1-den', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'domestic', 'individual', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 1, 12, null, null, null, null, 'По программе', 'published', true, false, 8, 96),
  ('33333333-3333-4333-8333-333333330009', 'degustaciya-vin-v-serdce-fergany', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'domestic', 'individual', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 2, 12, null, null, null, null, 'Дегустация', 'published', false, false, 9, 88),
  ('33333333-3333-4333-8333-333333330010', 'master-klass-po-kozhe-v-fergane', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'individual', 0, null, 'USD', 'per_person', 1, 0, null, null, 8, 1, 8, null, null, null, null, null, 'published', false, false, 10, 86),
  ('33333333-3333-4333-8333-333333330011', 'fergana-tur-v-kompleks-valley-horses-s-progulkoj-na-loshadyah-2-chasa', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'domestic', 'family', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 1, 12, null, null, null, null, null, 'published', false, false, 11, 89),
  ('33333333-3333-4333-8333-333333330012', 'hamzahakimzoda', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111104', 'domestic', 'group', 0, null, 'USD', 'per_person', 1, 0, null, null, 12, 2, 12, null, null, null, null, 'Традиционный обед у горного ручья', 'published', false, false, 12, 87)
on conflict (slug) do update set destination_id = excluded.destination_id, category_id = excluded.category_id, tour_type = excluded.tour_type, travel_type = excluded.travel_type, base_price = excluded.base_price, old_price = excluded.old_price, currency = excluded.currency, price_type = excluded.price_type, days = excluded.days, nights = excluded.nights, start_date = excluded.start_date, end_date = excluded.end_date, available_seats = excluded.available_seats, min_group_size = excluded.min_group_size, max_group_size = excluded.max_group_size, single_supplement = excluded.single_supplement, hotel_name = excluded.hotel_name, hotel_category = excluded.hotel_category, room_type = excluded.room_type, meal_plan = excluded.meal_plan, status = excluded.status, is_featured = excluded.is_featured, is_special_offer = excluded.is_special_offer, sort_order = excluded.sort_order, popularity_score = excluded.popularity_score;

insert into public.tour_translations (tour_id, locale, title, city, short_description, full_description, included_items, excluded_items, itinerary, additional_conditions, seo_title, seo_description) values
  ('33333333-3333-4333-8333-333333330001', 'ru', 'Интенсивный тур: Самарканд и Бухара (2 дня / 1 ночь)', 'Ташкент – Самарканд – Бухара – Ташкент', 'Для путешественников с ограниченным временем: экспресс-тур с быстрыми переездами на скоростном поезде «Афросиоб».', 'Для кого: путешественники с ограниченным временем, желающие увидеть главные жемчужины Узбекистана. Формат: экспресс-тур с быстрыми переездами на поезде «Афросиоб». Стоимость: по запросу (ориентировочный бюджет программ от $200).', array['Трансферы по программе','Проживание 1 ночь в Бухаре','Завтрак и ужин','Экскурсии с профессиональным гидом','Билеты на скоростной поезд «Афросиоб»','Входные билеты в памятники'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Ташкент – Самарканд – Бухара","description":"Утренняя встреча в отеле, трансфер на вокзал, скоростной поезд в Самарканд (2 ч 10 мин). Программа: Площадь Регистан, Мечеть Биби-Ханым, Сиабский базар, Обсерватория Улугбека, Некрополь Шахи-Зинда, Мавзолей Гур-Эмир. Свободное время. Вечером поезд в Бухару (1,5 часа), ночёвка в отеле."},{"day":2,"title":"Бухара – Ташкент","description":"Завтрак. Старый город Бухары (ЮНЕСКО): Мавзолей Саманидов, Мавзолей Чашма-Аюб, Крепость Арк, Минарет Калян и комплекс Мири-Араб, Мечеть Магоки-Аттари, Медресе Улугбека и Абдулазизхана, Торговые купола, Комплекс Ляби-Хауз. Свободное время для покупок. Вечером — перелёт в Ташкент."}]'::jsonb, 'Стоимость рассчитывается индивидуально (форматы: индивидуальный, групповой до 12 человек, семейный).', 'Интенсивный тур: Самарканд и Бухара (2 дня / 1 ночь) — Dilrabo Travel', 'Экспресс-тур в Самарканд и Бухару на поезде Афросиоб от Dilrabo Travel.'),
  ('33333333-3333-4333-8333-333333330001', 'uz', 'Intensiv tur: Samarqand va Buxoro (2 kun / 1 kecha)', 'Toshkent – Samarqand – Buxoro – Toshkent', 'Vaqti cheklangan sayyohlar uchun: «Afrosiyob» tezyurar poyezdida O''zbekistonning asosiy durdonalari bo''ylab ekspress-tur.', 'Kimlar uchun: qisqa vaqt ichida Samarqand va Buxoroning eng muhim tarixiy obidalarini ko''rishni istagan sayyohlar uchun «Afrosiyob» poyezdida qulay ekspress dastur.', array['Dastur bo''yicha transferlar','Buxoroda 1 kecha mehmonxonada yashash','Nonushta va kechki ovqat','Professional gid hamrohligidagi ekskursiyalar','«Afrosiyob» poyezdi chiptalari','Obidalarga kirish chiptalari'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent – Samarqand – Buxoro","description":"Ertalab vokzalga transfer, Samarqandga tezyurar poyezd (2 soat 10 daq). Registon maydoni, Bibixonim masjidi, Siyob bozori, Ulug''bek rasadxonasi, Shohi Zinda, Go''ri Amir maqbarasi. Kechqurun Buxoroga poyezd (1,5 soat), mehmonxonada tunash."},{"day":2,"title":"Buxoro – Toshkent","description":"Nonushta. Buxoro Eski shahri (YUNESKO): Somoniylar maqbarasi, Chashmai Ayyub, Ark qo''rg''oni, Minorai Kalon va Mir Arab, Magoki Attor, Ulug''bek va Abdulazizxon madrasalari, Savdo gumbazlari, Labi Hovuz. Kechqurun Toshkentga parvoz."}]'::jsonb, 'Narx so''rov bo''yicha hisoblanadi (individual, 12 kishigacha guruh yoki oilaviy format).', 'Intensiv tur: Samarqand va Buxoro — Dilrabo Travel', 'Afrosiyob poyezdida Samarqand va Buxoroga 2 kunlik ekspress tur.'),
  ('33333333-3333-4333-8333-333333330001', 'en', 'Intensive Tour: Samarkand and Bukhara (2 days / 1 night)', 'Tashkent – Samarkand – Bukhara – Tashkent', 'For travelers short on time: an express cultural itinerary via the high-speed Afrosiyob train.', 'Ideal for visitors seeking Uzbekistan''s iconic UNESCO gems on a compact schedule via high-speed Afrosiyob rail.', array['All transfers','1 night accommodation in Bukhara','Breakfast and dinner','Guided excursions','Afrosiyob train tickets','Entrance fees'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent – Samarkand – Bukhara","description":"Morning transfer to the station and Afrosiyob train to Samarkand (2h 10m). Registan Square, Bibi-Khanym Mosque, Siyob Bazaar, Ulugh Beg Observatory, Shah-i-Zinda, Gur-e-Amir. Evening train to Bukhara (1.5h), overnight."},{"day":2,"title":"Bukhara – Tashkent","description":"Breakfast. Old Town of Bukhara (UNESCO): Samanid Mausoleum, Chashma-Ayub, Ark Fortress, Kalyan Minaret & Mir-i-Arab, Magoki-Attori, Ulugh Beg & Abdulaziz Khan Madrasahs, Trading Domes, Lyabi-Hauz. Evening flight to Tashkent."}]'::jsonb, 'Price on request (Private, Small Group up to 12, or Family).', 'Intensive Tour: Samarkand & Bukhara — Dilrabo Travel', '2-day express tour to Samarkand and Bukhara via Afrosiyob train.'),
  ('33333333-3333-4333-8333-333333330002', 'ru', 'Девятидневное поездное путешествие по Узбекистану', 'Ташкент – Коканд – Маргилан – Риштан – Самарканд – Бухара', 'Для ценителей культурного туризма: комфортное путешествие на поездах через Ферганскую долину, Самарканд и Бухару.', 'Для кого: ценители культурного туризма, желающие глубоко погрузиться в традиции. Формат: комфортное путешествие с переездами на поезде, проживанием в отелях и гестхаусах. Особенность программы: возможность заказать индивидуальный тур в Самарканд с дополнительными днями в городе.', array['Все трансферы и переезды','Проживание 8 ночей','Питание (завтраки и ужины)','Экскурсии с гидом','Входные билеты'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Прибытие в Ташкент","description":"Встреча в аэропорту, отель, обзорная экскурсия: метро, католический костел, немецкая кирха, медресе Кукельдаш, комплекс Хаст-Имам, базар Чор-Су."},{"day":2,"title":"Ташкент – Коканд – Маргилан","description":"Поездка в Коканд (дворец Худояр-хана, мечеть Джума), переезд в Маргилан, проживание в традиционном гестхаусе."},{"day":3,"title":"Маргилан – Риштан – Ташкент","description":"Шёлковая фабрика «Ёдгорлик», мастерская риштанской керамики, возвращение в Ташкент."},{"day":4,"title":"Ташкент – Самарканд","description":"Переезд поездом в Самарканд, свободное время."},{"day":5,"title":"Самарканд — день экскурсий","description":"Мавзолей Гур-Эмир, площадь Регистан (3 медресе), мечеть Биби-Ханым, базар, некрополь Шахи-Зинда, обсерватория Улугбека, руины Афросиаба."},{"day":6,"title":"Самарканд – Бухара","description":"Переезд поездом, размещение и свободное время."},{"day":7,"title":"Бухара — погружение в историю","description":"Ансамбль Пои-Калян, крепость Арк, площадь Ляби-Хауз, мавзолей Самани. Вечером — ужин с национальным шоу."},{"day":8,"title":"Бухара – Ташкент","description":"Свободное утро, после обеда возвращение поездом в Ташкент."},{"day":9,"title":"Вылет","description":"Трансфер в аэропорт."}]'::jsonb, 'Стоимость: по запросу.', 'Девятидневное поездное путешествие по Узбекистану — Dilrabo Travel', '9 дней на поездах по Узбекистану: Ташкент, Коканд, Маргилан, Риштан, Самарканд и Бухара.'),
  ('33333333-3333-4333-8333-333333330002', 'uz', 'O''zbekiston bo''ylab 9 kunlik poyezd sayohati', 'Toshkent – Qo''qon – Marg''ilon – Rishton – Samarqand – Buxoro', 'Madaniy turizm ixlosmandlari uchun: poyezdda Farg''ona vodiysi, Samarqand va Buxoro bo''ylab chuqur sayohat.', 'An''analarga chuqur sho''ng''ishni istaganlar uchun poyezdda qulay sayohat, mehmonxona va an''anaviy mehmon uylarida yashash hamda Samarqandda qo''shimcha kunlar qo''shish imkoniyati.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3–4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkentga kelish","description":"Aeroportda kutib olish, mehmonxona, shahar bo''ylab ekskursiya: metro, Ko''kaldosh madrasasi, Hast Imom majmuasi, Chorsu bozori."},{"day":2,"title":"Toshkent – Qo''qon – Marg''ilon","description":"Qo''qonda Xudoyorxon saroyi va Juma masjidi, Marg''ilonga o''tish va an''anaviy mehmon uyida tunash."},{"day":3,"title":"Marg''ilon – Rishton – Toshkent","description":"«Yodgorlik» ipakchilik fabrikasi, Rishton kulolchilik ustaxonasi, Toshkentga qaytish."},{"day":4,"title":"Toshkent – Samarqand","description":"Samarqandga poyezdda safar, erkin vaqt."},{"day":5,"title":"Samarqand — ekskursiya kuni","description":"Go''ri Amir, Registon maydoni, Bibixonim, Siyob bozori, Shohi Zinda, Ulug''bek rasadxonasi, Afrosiyob."},{"day":6,"title":"Samarqand – Buxoro","description":"Buxoroga poyezdda kelish va joylashish."},{"day":7,"title":"Buxoro — tarixga sho''ng''ish","description":"Poi Kalon majmuasi, Ark qo''rg''oni, Labi Hovuz, Somoniylar maqbarasi, milliy shou bilan kechki ovqat."},{"day":8,"title":"Buxoro – Toshkent","description":"Erkin tong, tushdan keyin Toshkentga poyezd."},{"day":9,"title":"Uchib ketish","description":"Aeroportga transfer."}]'::jsonb, 'Narx so''rov bo''yicha.', 'O''zbekiston bo''ylab 9 kunlik poyezd sayohati — Dilrabo Travel', 'Toshkent, Qo''qon, Marg''ilon, Rishton, Samarqand va Buxoro bo''ylab 9 kunlik tur.'),
  ('33333333-3333-4333-8333-333333330002', 'en', 'A Nine-Day Train Journey Through Uzbekistan', 'Tashkent – Kokand – Margilan – Rishtan – Samarkand – Bukhara', 'For cultural travelers seeking deep immersion: comfortable rail travel across Fergana Valley, Samarkand, and Bukhara.', 'Comfortable rail journey staying in boutique hotels and traditional guesthouses with optional extra days in Samarkand.', array['Airport meet & greet and farewell transfer','All program transfers','3–4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Arrival in Tashkent","description":"Airport pickup, hotel check-in, city tour: Tashkent Metro, Kukeldash Madrasah, Khast-Imam Complex, Chorsu Bazaar."},{"day":2,"title":"Tashkent – Kokand – Margilan","description":"Visit Khudayar Khan Palace & Juma Mosque in Kokand, transfer to Margilan, overnight in a traditional guesthouse."},{"day":3,"title":"Margilan – Rishtan – Tashkent","description":"Yodgorlik silk factory, Rishtan pottery workshop, return to Tashkent."},{"day":4,"title":"Tashkent – Samarkand","description":"Train to Samarkand, leisure time."},{"day":5,"title":"Samarkand Highlights","description":"Gur-e-Amir, Registan Square, Bibi-Khanym, Siyob Bazaar, Shah-i-Zinda, Ulugh Beg Observatory, Afrosiyob."},{"day":6,"title":"Samarkand – Bukhara","description":"Train to Bukhara, check-in."},{"day":7,"title":"Bukhara Heritage","description":"Po-i-Kalyan, Ark Fortress, Lyabi-Hauz, Samanid Mausoleum, evening dinner with folklore show."},{"day":8,"title":"Bukhara – Tashkent","description":"Free morning, afternoon train to Tashkent."},{"day":9,"title":"Departure","description":"Airport transfer."}]'::jsonb, 'Price on request.', '9-Day Train Journey Through Uzbekistan — Dilrabo Travel', '9-day Uzbekistan rail tour covering Fergana Valley, Samarkand, and Bukhara.'),
  ('33333333-3333-4333-8333-333333330003', 'ru', 'Очарование Узбекистана (8 дней)', 'Ташкент – Ургенч – Хива – Бухара – Самарканд – Ташкент', 'Для путешественников, желающих увидеть максимум за оптимальное время: Хива, пустыня Кызылкум, Бухара и Самарканд.', 'Сбалансированная программа с перелётами, поездами и комфортными переездами через главные города Великого Шёлкового пути.', array['Встреча и проводы в аэропорту','Все трансферы по программе','Проживание в отелях 3–4*','Завтраки и ужины','Профессиональные гиды','Входные билеты в музеи','Туристическая страховка'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Прибытие в Ташкент","description":"Встреча в аэропорту, трансфер в отель, отдых."},{"day":2,"title":"Ташкент – Ургенч – Хива","description":"Утренняя экскурсия по Ташкенту (Хаст-Имам, Чорсу, площадь Независимости). Перелёт в Ургенч и переезд в Хиву (35 км)."},{"day":3,"title":"Хива – Ичан-Кала","description":"Целый день во внутреннем городе Хивы (ЮНЕСКО): улочки, мечети и караван-сараи."},{"day":4,"title":"Хива – Бухара через пустыню","description":"Переезд через пустыню Кызылкум (420 км), обед в чайхане, вечернее прибытие в Бухару."},{"day":5,"title":"Бухара — экскурсия","description":"Мавзолей Самани, Мири-Араб, Ляби-Хауз, купола и медресе. Ужин с национальным шоу."},{"day":6,"title":"Бухара – Самарканд","description":"Караван-сарай Раббати-Малик по пути. Площадь Регистан и мавзолей Гур-Эмир."},{"day":7,"title":"Самарканд – Ташкент","description":"Мастерская бумаги, обсерватория Улугбека, Шахи-Зинда, Биби-Ханым, Сиабский базар. Вечером поезд в Ташкент."},{"day":8,"title":"Вылет","description":"Трансфер в аэропорт."}]'::jsonb, 'Стоимость: по запросу.', 'Очарование Узбекистана (8 дней) — Dilrabo Travel', 'Классический тур на 8 дней: Ташкент, Хива, Бухара и Самарканд.'),
  ('33333333-3333-4333-8333-333333330003', 'uz', 'O''zbekiston jozibasi (8 kun)', 'Toshkent – Urganch – Xiva – Buxoro – Samarqand – Toshkent', 'Optimal vaqt ichida maksimal taassurotlar: Xiva (Ichan-Qal''a), Qizilqum cho''li, Buxoro va Samarqand.', 'Aviareyslar, poyezdlar va qulay transferlar bilan uyg''unlashtirilgan 8 kunlik klassik sayohat dasturi.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3–4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkentga kelish","description":"Aeroportda kutib olish, mehmonxonaga joylashish."},{"day":2,"title":"Toshkent – Urganch – Xiva","description":"Toshkent ekskursiyasi va Urganchga parvoz, Xivaga transfer."},{"day":3,"title":"Xiva – Ichan-Qal''a","description":"YUNESKO ro''yxatidagi qadimiy Xiva bo''ylab to''liq kun."},{"day":4,"title":"Xiva – Buxoro","description":"Qizilqum cho''li orqali sayohat va Buxoroga yetib kelish."},{"day":5,"title":"Buxoro","description":"Somoniylar maqbarasi, Mir Arab, Labi Hovuz va milliy shou."},{"day":6,"title":"Buxoro – Samarqand","description":"Raboti Malik karvonsaroyi, Registon va Go''ri Amir."},{"day":7,"title":"Samarqand – Toshkent","description":"Qog''oz ustaxonasi, Ulug''bek rasadxonasi, Shohi Zinda, Toshkentga poyezd."},{"day":8,"title":"Uchib ketish","description":"Aeroportga transfer."}]'::jsonb, 'Narx so''rov bo''yicha.', 'O''zbekiston jozibasi (8 kun) — Dilrabo Travel', 'Toshkent, Xiva, Buxoro va Samarqand bo''ylab 8 kunlik tur.'),
  ('33333333-3333-4333-8333-333333330003', 'en', 'The Charm of Uzbekistan (8 days)', 'Tashkent – Urgench – Khiva – Bukhara – Samarkand – Tashkent', 'Balanced 8-day discovery covering Tashkent, Khiva, the Kyzylkum Desert, Bukhara, and Samarkand.', 'A well-paced itinerary combining domestic flights, high-speed trains, and scenic desert transfers.', array['Airport meet & greet and farewell transfer','All program transfers','3–4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent Arrival","description":"Airport pickup and hotel rest."},{"day":2,"title":"Tashkent – Urgench – Khiva","description":"Tashkent sightseeing and flight to Urgench."},{"day":3,"title":"Khiva – Ichan Kala","description":"Full day inside UNESCO-listed Ichan Kala."},{"day":4,"title":"Khiva – Bukhara","description":"Drive across Kyzylkum Desert (420 km) to Bukhara."},{"day":5,"title":"Bukhara Tour","description":"Historic ensembles, domes, and traditional evening show."},{"day":6,"title":"Bukhara – Samarkand","description":"Rabat-i-Malik stopover, Registan Square, and Gur-e-Amir."},{"day":7,"title":"Samarkand – Tashkent","description":"Paper mill, Observatory, Shah-i-Zinda, and evening train."},{"day":8,"title":"Departure","description":"Airport transfer."}]'::jsonb, 'Price on request.', 'The Charm of Uzbekistan (8 days) — Dilrabo Travel', '8-day classic Uzbekistan tour across Khiva, Bukhara, and Samarkand.'),
  ('33333333-3333-4333-8333-333333330004', 'ru', 'Золотой Треугольник: Узбекистан, Таджикистан, Кыргызстан', 'Фергана – Коканд – Риштан – Худжанд – Маргилан – Ош', 'Аутентичный опыт Центральной Азии вне стандартных маршрутов: Ферганская долина, Худжанд и горы Кыргызстана.', 'Этот тур рассчитан на путешественников, ищущих аутентичность, комфорт и глубокое культурное погружение, — настоящий опыт Центральной Азии через три страны.', array['Все трансферы и переезды на комфортном транспорте','Проживание 8 ночей','Завтраки и ужины','Экскурсии с гидом','Входные билеты'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Фергана – Коканд","description":"Встреча в аэропорту Ферганы, трансфер в Коканд, ужин."},{"day":2,"title":"Коканд и керамика Риштана","description":"Дворец Худояр-хана, медресе Норбутабий и мастерская Алишера Назирова в Риштане."},{"day":3,"title":"Коканд – Худжанд (Таджикистан)","description":"Переезд через границу в Худжанд, размещение и ужин."},{"day":4,"title":"Худжанд","description":"Крепость и музей Согда, мавзолей шейха Муслихиддина, базар Панджшанбе."},{"day":5,"title":"Худжанд – Маргилан – Фергана","description":"Маргиланская шёлковая фабрика, возвращение в Фергану."},{"day":6,"title":"Фергана – Ош (Кыргызстан)","description":"Переезд в Ош, гора Сулейман-Тоо (ЮНЕСКО) и базар Джайма."},{"day":7,"title":"Ош – Горная экскурсия","description":"Выезд в горы Кыргызстана, район Alpine Dome."},{"day":8,"title":"Ош – Отъезд","description":"Трансфер в аэропорт Оша."}]'::jsonb, 'Стоимость: по запросу.', 'Золотой Треугольник: Узбекистан, Таджикистан, Кыргызстан — Dilrabo Travel', '8-дневный тур по трём странам Центральной Азии от Dilrabo Travel.'),
  ('33333333-3333-4333-8333-333333330004', 'uz', 'Oltin Uchburchak: O''zbekiston, Tojikiston, Qirg''iziston', 'Farg''ona – Qo''qon – Rishton – Xo''jand – Marg''ilon – O''sh', 'Markaziy Osiyoning 3 mamlakati bo''ylab haqiqiy madaniy va tog'' sayohati (8 kun).', 'Farg''ona vodiysi hunarmandchiligi, Tojikistondagi qadimiy Xo''jand va Qirg''izistonning O''sh hamda tog'' manzaralarini birlashtirgan noyob marshrut.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3–4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Farg''ona – Qo''qon","description":"Farg''ona aeroportida kutib olish, Qo''qonga transfer."},{"day":2,"title":"Qo''qon va Rishton","description":"Xudoyorxon saroyi va Rishtondagi Alisher Nazirov kulolchilik ustaxonasi."},{"day":3,"title":"Qo''qon – Xo''jand","description":"Tojikiston chegarasidan o''tib Xo''jandga joylashish."},{"day":4,"title":"Xo''jand ekskursiyasi","description":"Xo''jand qal''asi, So''g''d muzeyi va Panjshanba bozori."},{"day":5,"title":"Xo''jand – Marg''ilon – Farg''ona","description":"Marg''ilon ipak fabrikasi va Farg''onaga qaytish."},{"day":6,"title":"Farg''ona – O''sh (Qirg''iziston)","description":"Sulaymon-Too tog''i (YUNESKO) va Jayma bozori."},{"day":7,"title":"O''sh – Tog'' sayohati","description":"Qirg''iziston tog''lari va Alpine Dome hududi."},{"day":8,"title":"O''sh – Jo''nab ketish","description":"O''sh aeroportiga transfer."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Oltin Uchburchak: 3 mamlakat bo''ylab tur — Dilrabo Travel', 'O''zbekiston, Tojikiston va Qirg''iziston bo''ylab 8 kunlik sayohat.'),
  ('33333333-3333-4333-8333-333333330004', 'en', 'Golden Triangle: Uzbekistan, Tajikistan, Kyrgyzstan', 'Fergana – Kokand – Rishtan – Khujand – Margilan – Osh', 'Authentic Central Asia off the beaten track across three neighboring republics (8 days).', 'Designed for travelers seeking genuine cultural immersion across the Fergana Valley, Khujand, and Osh.', array['Airport meet & greet and farewell transfer','All program transfers','3–4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Fergana – Kokand","description":"Arrival in Fergana and transfer to Kokand."},{"day":2,"title":"Kokand & Rishtan","description":"Khudayar Khan Palace and Rishtan ceramics master workshop."},{"day":3,"title":"Kokand – Khujand","description":"Cross into Tajikistan and settle in Khujand."},{"day":4,"title":"Khujand Discovery","description":"Khujand Fortress, Sughd Museum, and Panjshanbe Bazaar."},{"day":5,"title":"Khujand – Margilan – Fergana","description":"Margilan silk factory visit and drive to Fergana."},{"day":6,"title":"Fergana – Osh (Kyrgyzstan)","description":"Sulaiman-Too Sacred Mountain (UNESCO) & Jayma Bazaar."},{"day":7,"title":"Osh Mountain Excursion","description":"Day trip to Kyrgyzstan highlands (Alpine Dome)."},{"day":8,"title":"Departure from Osh","description":"Airport transfer."}]'::jsonb, 'Price on request.', 'Golden Triangle 3-Country Central Asia Tour — Dilrabo Travel', '8-day cross-border tour in Uzbekistan, Tajikistan, and Kyrgyzstan.'),
  ('33333333-3333-4333-8333-333333330005', 'ru', 'Умра Плюс Узбекистан (4 дня)', 'Ташкент – Самарканд – Амирсай', 'Сочетание духовных зияратов в Самарканде с исторической программой и горным курортом Амирсай.', 'Этот тур сочетает духовные зияраты в Самарканде с насыщенной исторической программой и комфортным отдыхом в горах Амирсая.', array['Все трансферы и переезды','Проживание 3 ночи','Питание (завтрак, обед и ужин)','Экскурсии с гидом','Входные билеты'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Ташкент","description":"Прибытие, трансфер в отель, халяльный ужин, Tashkent City Mall и Magic City."},{"day":2,"title":"Ташкент – Самарканд – Ташкент","description":"Поезд «Афросиаб», комплекс Имама аль-Бухари, джума-намаз, Регистан, Биби-Ханым, базар Сиаб."},{"day":3,"title":"Ташкент (Амирсай)","description":"Горный курорт Амирсай, канатная дорога и посещение оленьей фермы."},{"day":4,"title":"Ташкент","description":"Комплекс Хазрати Имам (Коран Усмана), базар Чорсу, площадь Амир Темура."}]'::jsonb, 'Стоимость: по запросу.', 'Умра Плюс Узбекистан (4 дня) — Dilrabo Travel', 'Духовный зиярат-тур: Ташкент, Самарканд (Имам аль-Бухари) и Амирсай.'),
  ('33333333-3333-4333-8333-333333330005', 'uz', 'Umra Plyus O''zbekiston (4 kun)', 'Toshkent – Samarqand – Amirsoy', 'Samarqanddagi ma''naviy ziyoratlar, tarixiy dastur va Amirsoy tog'' kurortida dam olish.', 'Ushbu tur Imom al-Buxoriy ziyorati, Toshkentdagi Hazrati Imom majmuasi va Amirsoy tog'' kurortini birlashtiradi.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3–4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent","description":"Kutib olish, halol kechki ovqat, Tashkent City Mall va Magic City."},{"day":2,"title":"Toshkent – Samarqand – Toshkent","description":"Afrosiyob poyezdi, Imom al-Buxoriy majmuasi, Registon va Siyob bozori."},{"day":3,"title":"Amirsoy","description":"Amirsoy tog'' kurorti, dor yo''li va bug''ular fermasi."},{"day":4,"title":"Toshkent","description":"Hazrati Imom majmuasi (Usmon Qur''oni), Chorsu bozori."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Umra Plyus O''zbekiston (4 kun) — Dilrabo Travel', 'Samarqand ziyorati va Amirsoy tog'' sayohati.'),
  ('33333333-3333-4333-8333-333333330005', 'en', 'Umrah Plus Uzbekistan (4 days)', 'Tashkent – Samarkand – Amirsoy', 'Spiritual Ziyarat in Samarkand combined with heritage landmarks and Amirsoy mountain resort.', 'Combines Imam al-Bukhari Ziyarat in Samarkand, Khazrati Imam Complex in Tashkent, and Amirsoy alpine excursion.', array['Airport meet & greet and farewell transfer','All program transfers','3–4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent","description":"Arrival, halal dinner, Tashkent City Mall & Magic City."},{"day":2,"title":"Tashkent – Samarkand – Tashkent","description":"Afrosiyob train, Imam al-Bukhari Complex, Registan, Bibi-Khanym."},{"day":3,"title":"Amirsoy","description":"Mountain resort cable car and deer farm visit."},{"day":4,"title":"Tashkent","description":"Khazrati Imam Complex (Uthman Quran) & Chorsu Bazaar."}]'::jsonb, 'Price on request.', 'Umrah Plus Uzbekistan (4 days) — Dilrabo Travel', '4-day Ziyarat and Amirsoy tour in Uzbekistan.'),
  ('33333333-3333-4333-8333-333333330006', 'ru', 'Uzbekistan Ziarah + Фергана (10 дней)', 'Ташкент – Самарканд – Бухара – Амирсай – Фергана – Наманган', 'Духовное путешествие по святым городам Узбекистана и святыням Ферганской долины с главным зияратом Имама аль-Бухари.', 'Откройте для себя Узбекистан — духовное сердце исламской цивилизации в Центральной Азии и родину Имама аль-Бухари, с посещением Самарканда, Бухары, Амирсая, Коканда, Риштана, Маргилана и Намангана.', array['Встреча и проводы в аэропорту','Все трансферы по программе','Проживание в отелях 3–4*','Завтраки и ужины','Профессиональные гиды','Входные билеты в музеи','Туристическая страховка'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Прибытие в Ташкент","description":"Встреча, халяль-ужин, Tashkent City и Magic City."},{"day":2,"title":"Ташкент – Самарканд","description":"Поезд в Самарканд, зиярат Имама аль-Бухари, Биби-Ханым."},{"day":3,"title":"Самарканд","description":"Регистан, Шахи-Зинда, мавзолей Хазрата Данияра, базар Сиаб."},{"day":4,"title":"Самарканд – Бухара","description":"Поезд в Бухару, дворец Ситораи Мохи Хоса."},{"day":5,"title":"Бухара","description":"Исмаил Самани, Арк, Пои-Калон, Мири-Араб, Ляби-Хауз."},{"day":6,"title":"Бухара – Ташкент","description":"Базар Бухары и возвращение поездом в Ташкент."},{"day":7,"title":"Ташкент (Амирсай)","description":"Горный курорт Амирсай и оленья ферма."},{"day":8,"title":"Ташкент – Ферганская долина","description":"Коканд (дворец Худояр-хана), Риштан (керамика), Маргилан (шёлковая фабрика)."},{"day":9,"title":"Фергана – Наманган – Ташкент","description":"Зиярат-святыни Намангана (Махдуми Азам, Султан Увайс Кораний)."},{"day":10,"title":"Ташкент","description":"Комплекс Хазрати Имам, Чорсу, прощальный обед и вылет."}]'::jsonb, 'Стоимость: по запросу.', 'Uzbekistan Ziarah + Фергана (10 дней) — Dilrabo Travel', '10-дневный зиярат-тур по Узбекистану и Ферганской долине.'),
  ('33333333-3333-4333-8333-333333330006', 'uz', 'Uzbekistan Ziarah + Farg''ona (10 kun)', 'Toshkent – Samarqand – Buxoro – Amirsoy – Farg''ona – Namangan', 'Imom al-Buxoriy ziyorati, Samarqand, Buxoro va Farg''ona vodiysi muqaddas qadamjolari bo''ylab 10 kunlik safar.', 'O''zbekistonning islom sivilizatsiyasi markazlari va Farg''ona-Namangan ziyoratgohlarini qamrab olgan 10 kunlik dastur.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3–4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent","description":"Kutib olish, halol kechki ovqat."},{"day":2,"title":"Samarqand","description":"Imom al-Buxoriy majmuasi ziyorati."},{"day":3,"title":"Samarqand","description":"Registon, Shohi Zinda, Xo''ja Doniyor maqbarasi."},{"day":4,"title":"Buxoro","description":"Sitorai Mohi Xosa saroyi."},{"day":5,"title":"Buxoro","description":"Somoniylar, Ark, Poi Kalon, Labi Hovuz."},{"day":6,"title":"Buxoro – Toshkent","description":"Buxoro bozori va Toshkentga poyezd."},{"day":7,"title":"Amirsoy","description":"Amirsoy tog'' kurorti."},{"day":8,"title":"Farg''ona vodiysi","description":"Qo''qon, Rishton va Marg''ilon."},{"day":9,"title":"Namangan ziyoratlari","description":"Maxdumi A''zam, Sulton Uvays Qaroniy."},{"day":10,"title":"Toshkent","description":"Hazrati Imom, Chorsu va aeroport."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Uzbekistan Ziarah + Farg''ona (10 kun) — Dilrabo Travel', 'O''zbekiston va Farg''ona vodiysi bo''ylab 10 kunlik ziyorat turi.'),
  ('33333333-3333-4333-8333-333333330006', 'en', 'Uzbekistan Ziarah + Fergana (10 days)', 'Tashkent – Samarkand – Bukhara – Amirsoy – Fergana – Namangan', 'Spiritual heritage tour across Samarkand, Bukhara, Amirsoy, and the sacred sites of the Fergana Valley.', 'Discover Uzbekistan, the spiritual heart of Islamic civilization in Central Asia and homeland of Imam al-Bukhari.', array['Airport meet & greet and farewell transfer','All program transfers','3–4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent","description":"Arrival, halal dinner, Tashkent City."},{"day":2,"title":"Samarkand","description":"Imam al-Bukhari Memorial Complex Ziyarat."},{"day":3,"title":"Samarkand","description":"Registan, Shah-i-Zinda, Mausoleum of St. Daniel."},{"day":4,"title":"Bukhara","description":"Train to Bukhara, Sitorai Mokhi-Khosa Palace."},{"day":5,"title":"Bukhara","description":"Samanid Mausoleum, Ark, Po-i-Kalyan, Lyabi-Hauz."},{"day":6,"title":"Bukhara – Tashkent","description":"Bazaar & return train."},{"day":7,"title":"Amirsoy","description":"Amirsoy alpine resort trip."},{"day":8,"title":"Fergana Valley","description":"Kokand Palace, Rishtan ceramics, Margilan silk."},{"day":9,"title":"Namangan Ziyarat","description":"Sacred shrines of Namangan, return to Tashkent."},{"day":10,"title":"Tashkent Departure","description":"Khazrati Imam Complex & airport transfer."}]'::jsonb, 'Price on request.', 'Uzbekistan Ziarah + Fergana (10 days) — Dilrabo Travel', '10-day Islamic heritage and Fergana Valley tour.'),
  ('33333333-3333-4333-8333-333333330007', 'ru', 'Uzbekistan Ziarah (8 дней)', 'Ташкент – Самарканд – Бухара – Амирсай', 'Классический зиярат-маршрут по святыням Ташкента, Самарканда и Бухары с поездкой в горы Амирсая.', 'Откройте для себя Узбекистан — духовное сердце исламской цивилизации в Центральной Азии и родину Имама аль-Бухари.', array['Встреча и проводы в аэропорту','Все трансферы по программе','Проживание в отелях 3–4*','Завтраки и ужины','Профессиональные гиды','Входные билеты в музеи','Туристическая страховка'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Ташкент","description":"Прибытие, халяль-ужин и прогулка."},{"day":2,"title":"Самарканд","description":"Комплекс Имама аль-Бухари и Биби-Ханым."},{"day":3,"title":"Самарканд","description":"Регистан, Шахи-Зинда, базар Сиаб."},{"day":4,"title":"Бухара","description":"Переезд поездом и Ситораи Мохи Хоса."},{"day":5,"title":"Бухара","description":"Пои-Калон, Мири-Араб, Арк и Ляби-Хауз."},{"day":6,"title":"Бухара – Ташкент","description":"Возвращение скоростным поездом."},{"day":7,"title":"Амирсай","description":"Горный курорт Амирсай и оленья ферма."},{"day":8,"title":"Ташкент","description":"Комплекс Хазрати Имам, Чорсу и вылет."}]'::jsonb, 'Стоимость: по запросу.', 'Uzbekistan Ziarah (8 дней) — Dilrabo Travel', '8-дневный зиярат-тур по Ташкенту, Самарканду и Бухаре.'),
  ('33333333-3333-4333-8333-333333330007', 'uz', 'Uzbekistan Ziarah (8 kun)', 'Toshkent – Samarqand – Buxoro – Amirsoy', 'Toshkent, Samarqand va Buxoro ziyoratgohlari hamda Amirsoy tog'' sayohati (8 kun).', 'Imom al-Buxoriy majmuasi, Hazrati Imom va Buxoro muqaddas obidalari bo''ylab 8 kunlik ziyorat turi.', array['Aeroportda kutib olish va kuzatish','Dastur bo''yicha barcha transferlar','3–4* mehmonxonalarda yashash','Nonushta va kechki ovqatlar','Professional gidlar xizmati','Muzey va obidalarga kirish chiptalari','Sayyohlik sug''urtasi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Toshkent","description":"Kutib olish va halol kechki ovqat."},{"day":2,"title":"Samarqand","description":"Imom al-Buxoriy majmuasi."},{"day":3,"title":"Samarqand","description":"Registon va Shohi Zinda."},{"day":4,"title":"Buxoro","description":"Sitorai Mohi Xosa."},{"day":5,"title":"Buxoro","description":"Poi Kalon, Mir Arab, Labi Hovuz."},{"day":6,"title":"Toshkent","description":"Tezyurar poyezdda qaytish."},{"day":7,"title":"Amirsoy","description":"Amirsoy tog'' kurorti."},{"day":8,"title":"Toshkent","description":"Hazrati Imom, Chorsu va aeroport."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Uzbekistan Ziarah (8 kun) — Dilrabo Travel', '8 kunlik ziyorat turi.'),
  ('33333333-3333-4333-8333-333333330007', 'en', 'Uzbekistan Ziarah (8 days)', 'Tashkent – Samarkand – Bukhara – Amirsoy', '8-day spiritual heritage journey across Tashkent, Samarkand, Bukhara, and Amirsoy.', 'Explore Uzbekistan''s Islamic monuments including Imam al-Bukhari, Po-i-Kalyan, and Khazrati Imam.', array['Airport meet & greet and farewell transfer','All program transfers','3–4* hotel accommodation','Breakfasts and dinners','Professional licensed guides','Museum and monument entrance tickets','Travel medical insurance'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Tashkent","description":"Arrival and halal dinner."},{"day":2,"title":"Samarkand","description":"Imam al-Bukhari Complex."},{"day":3,"title":"Samarkand","description":"Registan and Shah-i-Zinda."},{"day":4,"title":"Bukhara","description":"Sitorai Mokhi-Khosa Palace."},{"day":5,"title":"Bukhara","description":"Po-i-Kalyan, Mir-i-Arab, Lyabi-Hauz."},{"day":6,"title":"Tashkent","description":"High-speed rail return."},{"day":7,"title":"Amirsoy","description":"Amirsoy alpine excursion."},{"day":8,"title":"Departure","description":"Khazrati Imam & airport transfer."}]'::jsonb, 'Price on request.', 'Uzbekistan Ziarah (8 days) — Dilrabo Travel', '8-day Islamic heritage tour of Uzbekistan.'),
  ('33333333-3333-4333-8333-333333330008', 'ru', 'Сокровища Ферганы. Маргилан-Риштан-Коканд (1 день)', 'Фергана – Маргилан – Риштан – Коканд', 'Производство шёлка в Маргилане, создание керамики в Риштане и исторический дворец Худояр-хана в Коканде.', 'Откройте для себя искусство производства шёлка, создайте собственный шедевр из керамики и исследуйте исторический дворец Худояр-хана во время этого захватывающего однодневного тура по Фергане.', array['Комфортный транспорт по долине','Профессиональный гид','Посещение шёлковой фабрики, гончарной мастерской и дворца Худояр-хана'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Маргилан – Риштан – Коканд","description":"Утренний выезд в Маргилан (шёлкоткацкое производство), переезд в Риштан (мастер-класс по керамике) и экскурсия во дворец Худояр-хана в Коканде."}]'::jsonb, 'Стоимость: по запросу.', 'Сокровища Ферганы: Маргилан, Риштан, Коканд (1 день) — Dilrabo Travel', 'Однодневный тур по ремесленным центрам Ферганской долины.'),
  ('33333333-3333-4333-8333-333333330008', 'uz', 'Farg''ona xazinalari. Marg''ilon-Rishton-Qo''qon (1 kun)', 'Farg''ona – Marg''ilon – Rishton – Qo''qon', 'Marg''ilonda ipak to''qish san''ati, Rishtonda kulolchilik va Qo''qondagi Xudoyorxon saroyiga 1 kunlik sayohat.', 'Ushbu bir kunlik Farg''ona turi davomida ipak ishlab chiqarish sirlarini kashf eting, o''z qo''lingiz bilan sopol buyum yasang va tarixiy Xudoyorxon saroyini tomosha qiling.', array['Vodiy bo''ylab qulay transport','Professional gid','Ipak fabrikasi, kulolchilik ustaxonasi va Xudoyorxon saroyiga tashrif'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Marg''ilon – Rishton – Qo''qon","description":"Marg''ilon ipakchilik markazi, Rishtonda kulolchilik mahorat darsi va Qo''qon Xudoyorxon o''rdasiga ekskursiya."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Farg''ona xazinalari (1 kun) — Dilrabo Travel', 'Marg''ilon, Rishton va Qo''qon bo''ylab 1 kunlik ekskursiya.'),
  ('33333333-3333-4333-8333-333333330008', 'en', 'Treasures of Fergana. Margilan-Rishtan-Kokand (1 day)', 'Fergana – Margilan – Rishtan – Kokand', 'Discover silk weaving in Margilan, create ceramics in Rishtan, and explore Khudayar Khan Palace in Kokand.', 'Discover the art of silk production, craft your own ceramic piece, and explore the historic Khudayar Khan Palace during this one-day Fergana Valley tour.', array['Private transport across the valley','Licensed local guide','Visits to silk factory, pottery studio, and Khudayar Khan Palace'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Margilan – Rishtan – Kokand","description":"Morning visit to Margilan silk weavers, afternoon pottery workshop in Rishtan, and Khudayar Khan Palace in Kokand."}]'::jsonb, 'Price on request.', 'Treasures of Fergana (1 day) — Dilrabo Travel', 'Full-day craft and heritage tour of Margilan, Rishtan, and Kokand.'),
  ('33333333-3333-4333-8333-333333330009', 'ru', 'Дегустация вин в сердце Ферганы (2 часа)', 'Фергана', 'Для тех, кто ценит локальные вкусы и ищет не просто экскурсию, а вкусный опыт с характером.', 'Для кого: кто ценит локальные вкусы, ищет не просто экскурсию, а вкусный опыт с характером. Продолжительность: 2 часа.', array['Экскурсия с гидом','Дегустационная программа'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"2-часовая дегустация в Фергане","description":"Знакомство с историей виноделия долины и дегустация."}]'::jsonb, 'Продолжительность: 2 часа. Стоимость: по запросу.', 'Дегустация вин в сердце Ферганы — Dilrabo Travel', 'Гастрономическая 2-часовая экскурсия и дегустация в Фергане.'),
  ('33333333-3333-4333-8333-333333330009', 'uz', 'Farg''ona markazida vino degustatsiyasi (2 soat)', 'Farg''ona', 'Mahalliy ta''mlarni qadrlaydiganlar uchun 2 soatlik maxsus ekskursiya va degustatsiya.', 'Davomiyligi: 2 soat. Mahalliy ichimliklar tarixi va degustatsiya dasturi.', array['Gid hamrohligi','Degustatsiya dasturi'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"2 soatlik degustatsiya","description":"Farg''ona an''analari bilan tanishuv va degustatsiya."}]'::jsonb, 'Davomiyligi: 2 soat. Narx so''rov bo''yicha.', 'Farg''onada vino degustatsiyasi — Dilrabo Travel', 'Farg''onada 2 soatlik gastronomik ekskursiya.'),
  ('33333333-3333-4333-8333-333333330009', 'en', 'Wine Tasting in the Heart of Fergana (2 hours)', 'Fergana', 'A 2-hour curated tasting experience for travelers who appreciate local flavors.', 'Duration: 2 hours. Guided introduction to local winemaking heritage and curated tasting.', array['Guided tour','Tasting session'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"2-Hour Tasting Experience","description":"Explore Fergana''s local cellar traditions with guided tasting."}]'::jsonb, 'Duration: 2 hours. Price on request.', 'Wine Tasting in Fergana — Dilrabo Travel', '2-hour guided tasting tour in Fergana.'),
  ('33333333-3333-4333-8333-333333330010', 'ru', 'Мастер-класс по коже в Фергане', 'Фергана', 'С мастером Элдорбеком — основателем бренда Elnur Leather. Создайте собственное изделие и поддержите социальный проект.', 'Погрузитесь в традиции узбекского кожевенного ремесла и создайте собственное изделие под руководством талантливого мастера Элдорбека (Elnur Leather). Этот мастер-класс — не только творческий опыт, но и возможность поддержать социально значимый проект.', array['Материалы для изделия','Работа с мастером Элдорбеком'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Мастер-класс в студии Elnur Leather","description":"Знакомство с кожевенным делом и изготовление собственного изделия."}]'::jsonb, 'Стоимость: по запросу.', 'Мастер-класс по коже в Фергане — Dilrabo Travel', 'Творческий мастер-класс с Элдорбеком (Elnur Leather) в Фергане.'),
  ('33333333-3333-4333-8333-333333330010', 'uz', 'Farg''onada charm mahorat darsi', 'Farg''ona', 'Elnur Leather asoschisi usta Eldorbek bilan o''zbek charm hunarmandchiligi va ijodiy mahorat darsi.', 'Usta Eldorbek rahbarligida o''zingizning charm buyumingizni yarating va ijtimoiy ahamiyatga ega loyihani qo''llab-quvvatlang.', array['Barcha materiallar','Usta Eldorbek bilan amaliy dars'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Elnur Leather ustaxonasida dars","description":"Charmga ishlov berish va shaxsiy buyum tayyorlash."}]'::jsonb, 'Narx so''rov bo''yicha.', 'Farg''onada charm mahorat darsi — Dilrabo Travel', 'Farg''onada usta Eldorbek bilan charm buyum yasash.'),
  ('33333333-3333-4333-8333-333333330010', 'en', 'Leather Workshop in Fergana', 'Fergana', 'With master Eldorbek, founder of Elnur Leather. Craft your own leather piece and support a social project.', 'Immerse yourself in Uzbek leathercraft traditions and make a handmade piece guided by master Eldorbek.', array['Crafting materials','Hands-on session with Eldorbek'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Elnur Leather Workshop","description":"Introduction to leathercraft and crafting your own keepsake."}]'::jsonb, 'Price on request.', 'Leather Workshop in Fergana — Dilrabo Travel', 'Artisan leathercraft experience in Fergana.'),
  ('33333333-3333-4333-8333-333333330011', 'ru', 'Фергана: Тур в комплекс «Valley Horses» с прогулкой на лошадях', 'Фергана (Valley Horses)', 'Конный комплекс, где выращивают легендарных ферганских «небесных коней» — прогулка на лошадях (2 часа).', 'Приглашаем вас отправиться в уникальный конный комплекс Valley Horses, где выращивают легендарных ферганских лошадей — тех самых «небесных коней», известных со времён древних китайских хроник.', array['Экскурсия по комплексу Valley Horses','Прогулка на лошадях (2 часа)'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Комплекс Valley Horses (2 часа)","description":"Знакомство с породой ферганских скакунов и конная прогулка."}]'::jsonb, 'Продолжительность: 2 часа. Стоимость: по запросу.', 'Тур в комплекс Valley Horses в Фергане — Dilrabo Travel', '2-часовая конная прогулка с легендарными ферганскими лошадьми.'),
  ('33333333-3333-4333-8333-333333330011', 'uz', 'Farg''ona: «Valley Horses» majmuasiga otda sayr turi (2 soat)', 'Farg''ona (Valley Horses)', 'Afsonaviy Farg''ona «samoviy otlari» boqiladigan majmuaga 2 soatlik ekskursiya va ot minish.', 'Qadimgi solnomalarda tilga olingan afsonaviy Farg''ona arg''umoqlari yetishtiriladigan «Valley Horses» majmuasiga tashrif va otda sayr.', array['Valley Horses majmuasi bo''ylab ekskursiya','Otda sayr (2 soat)'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Valley Horses majmuasi (2 soat)","description":"Farg''ona otlari bilan tanishuv va ot sayri."}]'::jsonb, 'Davomiyligi: 2 soat. Narx so''rov bo''yicha.', 'Farg''ona Valley Horses ot sayri — Dilrabo Travel', 'Valley Horses majmuasiga 2 soatlik sayohat.'),
  ('33333333-3333-4333-8333-333333330011', 'en', 'Fergana: Tour to the Valley Horses Complex with Horseback Riding', 'Fergana (Valley Horses)', 'Visit the Valley Horses complex home to Fergana''s legendary ''heavenly horses'' with 2-hour horseback riding.', 'Discover the unique Valley Horses equestrian center preserving the ancient lineage of Fergana''s famed heavenly horses.', array['Complex guided tour','2-hour horseback riding session'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Valley Horses Experience (2 hours)","description":"Meet Fergana horses and enjoy a guided ride."}]'::jsonb, 'Duration: 2 hours. Price on request.', 'Valley Horses Complex Tour, Fergana — Dilrabo Travel', '2-hour equestrian tour in Fergana Valley.'),
  ('33333333-3333-4333-8333-333333330012', 'ru', 'Фергана: культура, женщины и традиции (4–6 часов)', 'Фергана', 'От литературного наследия Хамзы и драмы «Нурхон» до 500-летней мельницы, местного базара и обеда у горного ручья.', 'Откройте для себя Фергану через истории сильных женщин, древние традиции и живую культуру. Вас ждёт путешествие от литературного наследия Хамзы и драмы «Нурхон» до 500-летней мельницы, базара и традиционного обеда у горного ручья.', array['Сопровождение гида','Трансфер','Экскурсионная программа (4–6 часов)'], array['Обеды (по желанию)','Отели категории 5*','Личные расходы и сувениры','Дополнительные экскурсии вне программы'], '[{"day":1,"title":"Культурное путешествие по Фергане (4–6 часов)","description":"Наследие Хамзы и история «Нурхон», 500-летняя водяная мельница, локальный базар и обед у горного ручья."}]'::jsonb, 'Продолжительность: 4–6 часов. Стоимость: по запросу.', 'Фергана: культура, женщины и традиции — Dilrabo Travel', 'Авторский культурный тур на 4–6 часов в Фергане.'),
  ('33333333-3333-4333-8333-333333330012', 'uz', 'Farg''ona: madaniyat, ayollar va an''analar (4–6 soat)', 'Farg''ona', 'Hamza merosi va «Nurxon» dramasidan 500 yillik tegirmon, mahalliy bozor va tog'' soyi bo''yidagi tushlikkacha.', 'Farg''onani kuchli ayollar hikoyalari, qadimiy an''analar va jonli madaniyat orqali kashf eting (davomiyligi 4–6 soat).', array['Gid xizmati','Transport','4–6 soatlik madaniy dastur'], array['Tushliklar (ixtiyoriy)','5* toifadagi mehmonxonalar','Shaxsiy xarajatlar va suvenirlar','Dasturdan tashqari qo''shimcha ekskursiyalar'], '[{"day":1,"title":"Madaniyat va an''analar marshruti","description":"Hamza va «Nurxon» merosi, 500 yillik tegirmon, mahalliy bozor va tog'' soyi bo''yida tushlik."}]'::jsonb, 'Davomiyligi: 4–6 soat. Narx so''rov bo''yicha.', 'Farg''ona: madaniyat, ayollar va an''analar — Dilrabo Travel', 'Farg''onada 4–6 soatlik madaniy sayohat.'),
  ('33333333-3333-4333-8333-333333330012', 'en', 'Fergana: Culture, Women and Traditions (4–6 hours)', 'Fergana', 'From Hamza''s literary heritage and the drama ''Nurkhon'' to a 500-year-old watermill, bazaar, and lunch by a mountain stream.', 'Discover Fergana through stories of inspiring women, living traditions, a 500-year-old mill, local bazaar, and mountain-stream lunch.', array['Licensed guide','Transport','4–6 hour cultural program'], array['Lunches (optional)','5* hotel upgrades','Personal expenses and souvenirs','Optional excursions outside the program'], '[{"day":1,"title":"Culture, Women & Traditions (4–6 hours)","description":"Hamza heritage, 500-year-old mill, local market walk, and lunch beside a mountain stream."}]'::jsonb, 'Duration: 4–6 hours. Price on request.', 'Fergana: Culture, Women and Traditions — Dilrabo Travel', '4–6 hour cultural tour in Fergana.')
on conflict (tour_id, locale) do update set title = excluded.title, city = excluded.city, short_description = excluded.short_description, full_description = excluded.full_description, included_items = excluded.included_items, excluded_items = excluded.excluded_items, itinerary = excluded.itinerary, additional_conditions = excluded.additional_conditions, seo_title = excluded.seo_title, seo_description = excluded.seo_description;

delete from public.tour_images where tour_id in ('33333333-3333-4333-8333-333333330001', '33333333-3333-4333-8333-333333330002', '33333333-3333-4333-8333-333333330003', '33333333-3333-4333-8333-333333330004', '33333333-3333-4333-8333-333333330005', '33333333-3333-4333-8333-333333330006', '33333333-3333-4333-8333-333333330007', '33333333-3333-4333-8333-333333330008', '33333333-3333-4333-8333-333333330009', '33333333-3333-4333-8333-333333330010', '33333333-3333-4333-8333-333333330011', '33333333-3333-4333-8333-333333330012');
insert into public.tour_images (tour_id, storage_path, url, is_main, sort_order, alt_ru, alt_uz, alt_en) values
  ('33333333-3333-4333-8333-333333330001', null, 'https://dilrabotravel.com/thumb/2/5LRiV6JXDs_H74UpX6eoEA/1200r/d/stp25_55509430_2.jpg', true, 1, 'Самарканд и Бухара', 'Samarqand va Buxoro', 'Samarkand and Bukhara'),
  ('33333333-3333-4333-8333-333333330001', null, 'https://dilrabotravel.com/thumb/2/ClVIxdwglUJ0NXOHJ8lfiQ/1200r/d/samarqand1.jpg', false, 2, 'Самарканд', 'Samarqand', 'Samarkand'),
  ('33333333-3333-4333-8333-333333330001', null, 'https://dilrabotravel.com/thumb/2/ZbJpdGCadyHWwc9eR4exJw/1200r/d/samarkand-eternal-city.jpg', false, 3, 'Вечный город Самарканд', 'Boqiy shahar Samarqand', 'Samarkand Eternal City'),
  ('33333333-3333-4333-8333-333333330002', null, 'https://dilrabotravel.com/thumb/2/1j82HEg-MgrynWNGGz_UPQ/1200r/d/stp25_55509431_2.jpg', true, 1, 'Поездное путешествие по Узбекистану', 'O''zbekiston bo''ylab poyezd sayohati', 'Train journey in Uzbekistan'),
  ('33333333-3333-4333-8333-333333330002', null, 'https://dilrabotravel.com/thumb/2/fYyGzbdLcY_uW7C5LCpS4w/1200r/d/scale_1200_006726.jpg', false, 2, 'Архитектура Узбекистана', 'O''zbekiston me''morchiligi', 'Uzbekistan architecture'),
  ('33333333-3333-4333-8333-333333330002', null, 'https://dilrabotravel.com/thumb/2/peP0cjUOJXP9cMvd6XSVbA/1200r/d/dsc06449-min-2.jpg', false, 3, 'Улицы древних городов', 'Qadimiy shahar ko''chalari', 'Historic streets'),
  ('33333333-3333-4333-8333-333333330003', null, 'https://dilrabotravel.com/thumb/2/d7_8geyXGXHhymXucpdY3A/1200r/d/bhara-tancy.jpg', true, 1, 'Очарование Узбекистана', 'O''zbekiston jozibasi', 'Charm of Uzbekistan'),
  ('33333333-3333-4333-8333-333333330003', null, 'https://dilrabotravel.com/thumb/2/WmDdLyZnbliQsg9wVAJ4GQ/1200r/d/hiva-uzbekistan-dostoprimechatelnosti-94-foto-89.webp', false, 2, 'Хива Ичан-Кала', 'Xiva Ichan-Qal''a', 'Khiva Ichan Kala'),
  ('33333333-3333-4333-8333-333333330004', null, 'https://dilrabotravel.com/thumb/2/un2eCIgSI68ptSt0RDc1sg/1200r/d/f24d4e54c975654d3ddb85e406ada583.jpg', true, 1, 'Золотой Треугольник Центральной Азии', 'Markaziy Osiyo Oltin Uchburchagi', 'Golden Triangle Central Asia'),
  ('33333333-3333-4333-8333-333333330004', null, 'https://dilrabotravel.com/thumb/2/937r-8vwBs6zXvpYWj7dLQ/1200r/d/three_country_silk_road_valley_tour_8_days.jpg', false, 2, 'Маршрут по трём странам', 'Uch mamlakat marshruti', 'Three country valley tour'),
  ('33333333-3333-4333-8333-333333330005', null, 'https://dilrabotravel.com/thumb/2/ggOYbNGf-qXj5ENykaNt0A/1200r/d/5c17bea4-cc5d-abaf-cbb5-b3407b29936d_lists_slider_8606.jpg', true, 1, 'Умра Плюс Узбекистан', 'Umra Plyus O''zbekiston', 'Umrah Plus Uzbekistan'),
  ('33333333-3333-4333-8333-333333330006', null, 'https://dilrabotravel.com/thumb/2/Kp0stufqTGgJhJ7q20LdKw/1200r/d/17086-2160w.jpg', true, 1, 'Uzbekistan Ziarah + Фергана', 'Uzbekistan Ziarah + Farg''ona', 'Uzbekistan Ziarah + Fergana'),
  ('33333333-3333-4333-8333-333333330007', null, 'https://dilrabotravel.com/thumb/2/airtqwsc-BU6jW7L5ZfdRg/1200r/d/346345665.jpg', true, 1, 'Uzbekistan Ziarah', 'Uzbekistan Ziarah', 'Uzbekistan Ziarah'),
  ('33333333-3333-4333-8333-333333330008', null, 'https://dilrabotravel.com/thumb/2/UDjVOde747l5-VMvbSQHXg/1200r/d/22.jpg', true, 1, 'Сокровища Ферганы', 'Farg''ona xazinalari', 'Treasures of Fergana'),
  ('33333333-3333-4333-8333-333333330008', null, 'https://dilrabotravel.com/thumb/2/--Ghj-eFMJ37fzCIsYkzKw/1200r/d/100-kukon_unarmandlari_219607.jpg', false, 2, 'Ремесленники Коканда', 'Qo''qon hunarmandlari', 'Kokand artisans'),
  ('33333333-3333-4333-8333-333333330009', null, 'https://dilrabotravel.com/thumb/2/qui24IVw8oTqg1D5bwuUwA/1200r/d/snimok_ekrana_2025-08-28_114712.png', true, 1, 'Дегустация вин в Фергане', 'Farg''onada vino degustatsiyasi', 'Wine tasting in Fergana'),
  ('33333333-3333-4333-8333-333333330010', null, 'https://dilrabotravel.com/thumb/2/Ez3s-yko7ht652kfQXdqqw/1200r/d/eb2d8c45e8a05683974e0f15fcc71907.png', true, 1, 'Мастер-класс по коже в Фергане', 'Farg''onada charm mahorat darsi', 'Leather workshop in Fergana'),
  ('33333333-3333-4333-8333-333333330011', null, 'https://dilrabotravel.com/thumb/2/xyJSZySZJjf84kAEKFgJ8Q/1200r/d/vodiy_tulporlar66.jpg', true, 1, 'Ферганские лошади Valley Horses', 'Valley Horses Farg''ona otlari', 'Valley Horses Fergana'),
  ('33333333-3333-4333-8333-333333330012', null, 'https://dilrabotravel.com/thumb/2/fsYDCGiOsAKlEiNTNQGgtg/1200r/d/smart_crop_516x290.jpg', true, 1, 'Фергана: культура, женщины и традиции', 'Farg''ona: madaniyat, ayollar va an''analar', 'Fergana Culture Women and Traditions')
;

-- =============================================================================
-- REVIEWS (5 Verified Dilrabo Travel Reviews)
-- =============================================================================
insert into public.reviews (id, tour_id, author_name, author_location, rating, status, is_featured) values
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333330008', 'Сергей Романов', 'Яндекс Справочник', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444402', null, 'Динара Миннегулова', 'Яндекс Справочник', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333330001', 'Sabina Tadjibaeva', 'Яндекс Справочник', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444404', null, 'Карина Альбах', 'Яндекс Справочник', 5, 'published', false),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333330009', 'Денис', 'Яндекс Справочник', 5, 'published', false)
on conflict (id) do update set author_name = excluded.author_name, author_location = excluded.author_location, rating = excluded.rating, status = excluded.status, is_featured = excluded.is_featured;

insert into public.reviews_translations (review_id, locale, content, trip_label) values
  ('44444444-4444-4444-8444-444444444401', 'ru', 'Прекрасная организация экскурсии Коканд – Риштан! Особая благодарность водителю Мухамаду и гиду Насибе за профессионализм и душевный приём.', 'Экскурсия Коканд – Риштан'),
  ('44444444-4444-4444-8444-444444444401', 'uz', 'Qo''qon – Rishton ekskursiyasi a''lo darajada tashkil etildi! Haydovchi Muhammad va gid Nasibaga samimiy munosabat va professionallik uchun alohida rahmat.', 'Qo''qon – Rishton ekskursiyasi'),
  ('44444444-4444-4444-8444-444444444401', 'en', 'Wonderful organization of the Kokand – Rishtan excursion! Special thanks to driver Mukhamad and guide Nasiba for their professionalism and warmth.', 'Kokand – Rishtan Excursion'),
  ('44444444-4444-4444-8444-444444444402', 'ru', 'Потрясающее путешествие в Шахимардан! Невероятные горы, чистые реки и безупречная организация всей поездки командой Dilrabo Travel.', 'Путешествие в Шахимардан'),
  ('44444444-4444-4444-8444-444444444402', 'uz', 'Shohimardonga ajoyib sayohat! Betakror tog''lar, zilol soylar va Dilrabo Travel jamoasining mukammal tashkilotchiligi.', 'Shohimardonga sayohat'),
  ('44444444-4444-4444-8444-444444444402', 'en', 'Amazing trip to Shakhimardan! Breathtaking mountains, crystal rivers, and seamless organization by Dilrabo Travel.', 'Trip to Shakhimardan'),
  ('44444444-4444-4444-8444-444444444403', 'ru', 'Путешествие в Бухару прошло на одном дыхании — тёплая атмосфера, сплочённая группа и насыщенная программа.', 'Путешествие в Бухару'),
  ('44444444-4444-4444-8444-444444444403', 'uz', 'Buxoro sayohati juda iliq muhitda, ahil jamoa va mazmunli dastur bilan bir nafasda o''tdi.', 'Buxoro sayohati'),
  ('44444444-4444-4444-8444-444444444403', 'en', 'Our journey to Bukhara felt effortless — warm atmosphere, cohesive group spirit, and a rich cultural program.', 'Bukhara Journey'),
  ('44444444-4444-4444-8444-444444444404', 'ru', 'Отличный отдых в горах! Очень чёткая организация, внимательные и профессиональные гиды.', 'Отдых в горах'),
  ('44444444-4444-4444-8444-444444444404', 'uz', 'Tog''da ajoyib dam olish! Juda aniq tashkilotchilik, e''tiborli va tajribali gidlar.', 'Tog''da dam olish'),
  ('44444444-4444-4444-8444-444444444404', 'en', 'Great mountain retreat! Clear logistics and attentive, knowledgeable guides.', 'Mountain Retreat'),
  ('44444444-4444-4444-8444-444444444405', 'ru', 'Большое спасибо гиду Ильхому за организацию вечерней экскурсии и дегустации на Ферганском вино-водочном заводе!', 'Фергана • Дегустация'),
  ('44444444-4444-4444-8444-444444444405', 'uz', 'Farg''onadagi kechki ekskursiya va degustatsiyani a''lo tashkil etgan gid Ilhomga katta rahmat!', 'Farg''ona • Degustatsiya'),
  ('44444444-4444-4444-8444-444444444405', 'en', 'Many thanks to guide Ilkhom for organizing an unforgettable evening tour and tasting in Fergana!', 'Fergana • Tasting Tour')
on conflict (review_id, locale) do update set content = excluded.content, trip_label = excluded.trip_label;

-- =============================================================================
-- BANNERS, SITE SETTINGS & CMS PAGES
-- =============================================================================
insert into public.banners (key, image_url, link_url, sort_order, is_active, title_ru, title_uz, title_en, subtitle_ru, subtitle_uz, subtitle_en, cta_ru, cta_uz, cta_en) values
  ('hero_main', 'https://dilrabotravel.com/thumb/2/XCvEMVgUtRWLQQzOYAZiaQ/2000r2000/d/stp25_55498150_2.jpg', '/tours', 1, true, 'Путешествия по Узбекистану и Ферганской долине', 'O''zbekiston va Farg''ona vodiysi bo''ylab sayohatlar', 'Journeys Across Uzbekistan & Fergana Valley', 'Официальный туроператор СП «DILRABO TRAVEL» (с 2018 года): туры на поезде «Афросиаб», Зиярат, Золотой Треугольник и авторские маршруты по Фергане в группах до 12 человек.', '«DILRABO TRAVEL» turoperatori (2018-yildan beri): «Afrosiyob» poyezdi turlari, Ziyorat, Oltin Uchburchak va Farg''ona vodiysi bo''ylab 12 kishigacha kichik guruh turlari.', 'Official tour operator DILRABO TRAVEL (est. 2018): Afrosiyob rail journeys, Ziyarat tours, Golden Triangle, and bespoke Fergana Valley crafts in small groups up to 12 guests.', 'Найти тур', 'Turni tanlash', 'Find Your Tour')
on conflict (key) do update set image_url = excluded.image_url, link_url = excluded.link_url, title_ru = excluded.title_ru, title_uz = excluded.title_uz, title_en = excluded.title_en, subtitle_ru = excluded.subtitle_ru, subtitle_uz = excluded.subtitle_uz, subtitle_en = excluded.subtitle_en, cta_ru = excluded.cta_ru, cta_uz = excluded.cta_uz, cta_en = excluded.cta_en;

insert into public.site_settings (key, value) values
  ('brand', '{"name":"Dilrabo Travel","tagline_ru":"Туроператор по Узбекистану и Центральной Азии • С 2018 года","tagline_uz":"O''zbekiston va Markaziy Osiyo bo''ylab turoperator • 2018-yildan beri","tagline_en":"Uzbekistan & Central Asia Tour Operator • Est. 2018","default_locale":"ru"}'::jsonb),
  ('contacts', '{"phone":"+998 55 807 00 87","phone_secondary":"+998 99 233 00 87","email":"info@dilrabotravel.uz","address_ru":"г. Фергана, ул. Фаробий, 23В (филиалы: Ташкент, Андижан, Наманган, Коканд, Джизак)","address_uz":"Farg''ona sh., Farobiy ko''chasi, 23V (filiallar: Toshkent, Andijon, Namangan, Qo''qon, Jizzax)","address_en":"23V Farobiy St., Fergana (branches: Tashkent, Andijan, Namangan, Kokand, Jizzakh)","telegram":"https://t.me/+998558070087","whatsapp":"https://wa.me/998992330087","instagram":"https://dilrabotravel.com","work_hours_ru":"Пн–Вс: 08:00 – 23:00","work_hours_uz":"Du–Ya: 08:00 – 23:00","work_hours_en":"Mon–Sun: 08:00 – 23:00"}'::jsonb)
on conflict (key) do update set value = excluded.value;

insert into public.pages (id, slug, is_published) values
  ('55555555-5555-4555-8555-555555555501', 'about', true),
  ('55555555-5555-4555-8555-555555555502', 'corporate', true),
  ('55555555-5555-4555-8555-555555555503', 'faq', true),
  ('55555555-5555-4555-8555-555555555504', 'privacy', true),
  ('55555555-5555-4555-8555-555555555505', 'terms', true)
on conflict (slug) do nothing;

insert into public.page_translations (page_id, locale, title, subtitle, content, seo_title, seo_description) values
  ('55555555-5555-4555-8555-555555555501', 'ru', 'О компании Dilrabo Travel', 'С 2018 года организуем путешествия в малых группах по Узбекистану и миру', '{"history":"Dilrabo Travel основана в Фергане в 2018 году и объединяет 6 филиалов по Узбекистану: Фергана, Ташкент, Андижан, Наманган, Коканд и Джизак.","mission":"Открывать подлинную культуру Шёлкового пути, Ферганской долины и зарубежных курортов с заботой о каждом госте.","values":["Малые группы от 2 до 12 человек","Экспертные гиды и ремесленные мастер-классы","Инклюзивные маршруты и 6 офисов поддержки"]}'::jsonb, 'О компании Dilrabo Travel', 'История, миссия, филиалы и команда туроператора Dilrabo Travel.'),
  ('55555555-5555-4555-8555-555555555501', 'uz', 'Dilrabo Travel kompaniyasi haqida', '2018-yildan beri O''zbekiston va dunyo bo''ylab kichik guruhli sayohatlar', '{"history":"Dilrabo Travel 2018-yilda Farg''onada tashkil etilgan bo''lib, bugungi kunda Farg''ona, Toshkent, Andijon, Namangan, Qo''qon va Jizzaxda 6 ta filialga ega.","mission":"Ipak yo''li, Farg''ona vodiysi va xorijiy yo''nalishlarni samimiy mehmondo''stlik bilan kashf etish.","values":["2 dan 12 kishigacha kichik guruhlar","Tajribali gidlar va hunarmandchilik dasturlari","Inkluziv marshrutlar va 6 ta ofis ko''magi"]}'::jsonb, 'Kompaniya haqida — Dilrabo Travel', 'Dilrabo Travel turoperatorining tarixi, missiyasi va filiallari.'),
  ('55555555-5555-4555-8555-555555555501', 'en', 'About Dilrabo Travel', 'Small-group journeys across Uzbekistan & the world since 2018', '{"history":"Founded in Fergana in 2018, Dilrabo Travel operates 6 offices across Uzbekistan: Fergana, Tashkent, Andijan, Namangan, Kokand, and Jizzakh.","mission":"Share authentic Silk Road heritage, Fergana crafts, and global travel with genuine personal care.","values":["Small groups of 2–12 guests","Scholar guides & artisan workshops","Inclusive routes & 6-branch support"]}'::jsonb, 'About Dilrabo Travel', 'History, mission, branches, and team of Dilrabo Travel.')
on conflict (page_id, locale) do update set title = excluded.title, subtitle = excluded.subtitle, content = excluded.content, seo_title = excluded.seo_title, seo_description = excluded.seo_description;
