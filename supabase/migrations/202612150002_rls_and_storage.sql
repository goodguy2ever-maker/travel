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
