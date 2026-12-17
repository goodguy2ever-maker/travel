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

