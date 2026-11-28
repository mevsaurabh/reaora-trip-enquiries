drop policy "Read trips" on public.trips;
create policy "Visitors read published trips" on public.trips for select to anon using (status = 'published');
create policy "Users read trips" on public.trips for select to authenticated
  using (status = 'published' or (select public.has_role((select auth.uid()), 'admin')));