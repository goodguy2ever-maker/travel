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
