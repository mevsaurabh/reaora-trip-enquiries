create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Travellers read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Travellers update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

create or replace function public.handle_new_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name',''),120), left(coalesce(new.raw_user_meta_data->>'phone',''),20))
  on conflict (id) do nothing;
  return new;
end; $$;
revoke execute on function public.handle_new_profile() from public, anon, authenticated;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute function public.handle_new_profile();

alter table public.enquiries add column user_id uuid;
create index enquiries_user_idx on public.enquiries (user_id);
create policy "Travellers read own enquiries" on public.enquiries for select to authenticated using (user_id = (select auth.uid()));