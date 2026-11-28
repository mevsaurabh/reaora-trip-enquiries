create type public.app_role as enum ('admin','user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  destination text not null,
  departure_from text not null default '',
  summary text not null default '',
  description text not null default '',
  start_date date,
  end_date date,
  duration_days int not null default 1,
  duration_nights int not null default 0,
  price numeric,
  seats_total int,
  seats_left int,
  min_group int,
  max_group int,
  travel_type text not null default 'Group',
  cover_image text not null default '',
  accommodation text not null default '',
  transportation text not null default '',
  highlights text[] not null default '{}',
  inclusions text[] not null default '{}',
  exclusions text[] not null default '{}',
  itinerary jsonb not null default '[]',
  faqs jsonb not null default '[]',
  featured boolean not null default false,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.trips to anon, authenticated;
grant insert, update, delete on public.trips to authenticated;
grant all on public.trips to service_role;
alter table public.trips enable row level security;
create policy "Read trips" on public.trips for select to anon, authenticated
  using (status = 'published' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert trips" on public.trips for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update trips" on public.trips for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete trips" on public.trips for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'trip',
  trip_id uuid references public.trips(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  travellers int not null default 1,
  destination text,
  travel_dates text,
  budget text,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_trip_idx on public.enquiries (trip_id);
grant select, update, delete on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;
create policy "Admins read enquiries" on public.enquiries for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update enquiries" on public.enquiries for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete enquiries" on public.enquiries for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  city text not null default '',
  review text not null,
  rating int not null default 5,
  created_at timestamptz not null default now()
);
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Read testimonials" on public.testimonials for select to anon, authenticated using (true);
create policy "Admins insert testimonials" on public.testimonials for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update testimonials" on public.testimonials for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete testimonials" on public.testimonials for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));