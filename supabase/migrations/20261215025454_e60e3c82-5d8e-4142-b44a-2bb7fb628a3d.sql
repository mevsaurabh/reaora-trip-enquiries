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
create index trips_status_idx on public.trips (status);
grant select on public.trips to anon, authenticated;
grant insert, update, delete on public.trips to authenticated;
grant all on public.trips to service_role;
alter table public.trips enable row level security;
create policy "Visitors read published trips" on public.trips for select to anon using (status = 'published');
create policy "Users read trips" on public.trips for select to authenticated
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
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Visitors read visible testimonials" on public.testimonials for select to anon using (is_visible = true);
create policy "Users read testimonials" on public.testimonials for select to authenticated
  using (is_visible = true or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert testimonials" on public.testimonials for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update testimonials" on public.testimonials for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete testimonials" on public.testimonials for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.admin_emails (email text primary key);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create or replace function public.grant_admin_on_signup()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.admin_emails where lower(email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.grant_admin_on_signup() from public, anon, authenticated;

create trigger on_auth_user_created_grant_admin
after insert on auth.users for each row execute function public.grant_admin_on_signup();

insert into public.trips (slug,title,destination,departure_from,summary,description,duration_days,duration_nights,min_group,max_group,travel_type,cover_image,accommodation,transportation,highlights,inclusions,exclusions,itinerary,faqs,featured,status) values
('rewa-to-varanasi','Rewa to Varanasi','Varanasi','Rewa','Ghats, Ganga aarti and the oldest living city — with a group of new friends.','Experience the spiritual heart of India. Walk the ancient ghats, watch the evening Ganga aarti, take a sunrise boat ride and explore Sarnath — all with a friendly group travelling from Rewa.',3,2,10,30,'Group','/__l5e/assets-v1/ac66ed29-5577-4131-94b3-d99f8a95aa28/varanasi.jpg','Comfortable hotel near the ghats, twin sharing','AC bus from Rewa and back, local transfers',ARRAY['Evening Ganga aarti at Dashashwamedh Ghat','Sunrise boat ride on the Ganges','Kashi Vishwanath temple visit','Day trip to Sarnath'],ARRAY['Return travel from Rewa','2 nights hotel stay','Breakfast and dinner','Boat ride','Trip coordinator'],ARRAY['Lunch','Personal expenses','Temple special darshan fees'],'[{"day":1,"title":"Rewa to Varanasi","description":"Morning departure from Rewa. Check in, freshen up and walk to Dashashwamedh Ghat for the evening aarti."},{"day":2,"title":"Sunrise boat ride and temples","description":"Sunrise boat ride, Kashi Vishwanath, lanes of old Banaras and a group dinner."},{"day":3,"title":"Sarnath and return","description":"Visit Sarnath in the morning, then head back to Rewa by evening."}]','[{"q":"Can I join alone?","a":"Yes — most of our travellers join solo and leave with new friends."},{"q":"When will dates and price be announced?","a":"Soon. Send an enquiry and we will share them with you first."}]',true,'published'),
('khajuraho-heritage-weekend','Khajuraho Heritage Weekend','Khajuraho','Rewa','UNESCO temples, light and sound show and Raneh Falls.','A short heritage break to the world-famous temples of Khajuraho with a stop at Raneh Falls.',2,1,8,25,'Heritage','/__l5e/assets-v1/ca37bd9b-4f1e-47ea-b82a-d56bd7abc757/khajuraho.jpg','Heritage resort, twin sharing','AC tempo traveller',ARRAY['Western group of temples','Light and sound show','Raneh Falls canyon'],ARRAY['Transport','1 night stay','Breakfast','Guide'],ARRAY['Entry tickets','Lunch and dinner'],'[{"day":1,"title":"Temples and light show","description":"Drive to Khajuraho, guided temple tour, evening light and sound show."},{"day":2,"title":"Raneh Falls and return","description":"Morning at Raneh Falls, return by evening."}]','[]',true,'published'),
('rishikesh-adventure-escape','Rishikesh Adventure Escape','Rishikesh','Rewa','Rafting, cafés, camping by the river and the Beatles Ashram.','River rafting, riverside camping and slow evenings at Triveni Ghat in the yoga capital of the world.',5,4,10,24,'Adventure','/__l5e/assets-v1/73a58b57-863b-40d7-84d8-ef21d1729d51/rishikesh.jpg','Riverside camps and a hotel','Train and private cab',ARRAY['White water rafting','Riverside camping','Triveni Ghat aarti','Beatles Ashram'],ARRAY['Travel','Stay','Rafting','Breakfast and dinner'],ARRAY['Lunch','Personal expenses'],'[]','[]',true,'published'),
('manali-snow-trip','Manali Snow Trip','Manali','Rewa','Snow, mountains, bonfires and Solang Valley.','A winter group trip to Manali with Solang Valley, Old Manali cafés and bonfire nights.',6,5,12,30,'Group','/__l5e/assets-v1/9a69e428-f476-4739-b2c8-eb931155ac5e/manali.jpg','Hotels with mountain views','Volvo bus and local cabs',ARRAY['Solang Valley snow','Hadimba temple','Old Manali cafés','Bonfire nights'],ARRAY['Travel','Stay','Breakfast and dinner'],ARRAY['Adventure activities','Lunch'],'[]','[]',false,'published'),
('goa-beach-getaway','Goa Beach Getaway','Goa','Rewa','Beaches, sunsets and Portuguese lanes.','Sun, sand and new friends on a relaxed group trip to North and South Goa.',5,4,10,30,'Leisure','/__l5e/assets-v1/afd59169-9599-489a-bff8-141f3046af8b/goa.jpg','Beach-side resort','Train and private cab',ARRAY['North Goa beaches','Fontainhas','Sunset cruise'],ARRAY['Travel','Stay','Breakfast'],ARRAY['Lunch and dinner','Water sports'],'[]','[]',false,'published');
insert into public.testimonials (customer_name, city, review, rating) values
('Aditi Sharma','Rewa','I joined alone and came back with ten new friends. Everything was so well organised.',5),
('Rohit Patel','Satna','The Varanasi aarti with the group was unforgettable. Already waiting for the next trip!',5),
('Sneha Gupta','Jabalpur','Safe, fun and stress-free. The coordinators made everyone feel like family.',5);