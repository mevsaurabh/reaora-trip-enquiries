alter table public.testimonials add column is_visible boolean not null default true;
drop policy "Read testimonials" on public.testimonials;
create policy "Visitors read visible testimonials" on public.testimonials for select to anon using (is_visible = true);
create policy "Users read testimonials" on public.testimonials for select to authenticated
  using (is_visible = true or (select public.has_role((select auth.uid()), 'admin')));