# Set up RIAORA's database and sign-in on your own Supabase project

Your new Supabase project ("Reora Trip") is connected but empty: none of the site's tables exist there yet, so trips, reviews, enquiries and the admin area won't work until this is done.

## What you'll get
- All site data recreated on your Supabase project: trips, reviews, enquiries and admin roles.
- The 5 sample trips and 3 sample reviews loaded again, so the site looks the same as before.
- Admin sign-in at /admin with email and password, working against your Supabase project.
- The email you choose automatically becomes an admin when it signs up.
- Enquiry forms saving to your Supabase project.

## Steps
1. Create the tables and access rules in one step: admin roles, trips, enquiries, reviews (with the visible/hidden flag), and the private admin email list.
2. Load the sample trips and reviews.
3. Add your admin email to the admin list (waiting on you).
4. Point the site's server code at the new project so the public pages and enquiry form read and write there.
5. Test: home page shows trips, a trip page opens, an enquiry saves, and admin sign-in works.

## What you need to do in Supabase
- In Supabase → Authentication → Providers, make sure **Email** is turned on.
- In Authentication → URL Configuration, add your site addresses (preview and published) as allowed redirect links, so confirmation emails bring people back to the site.

## Technical details
- Single migration recreating: `app_role` enum, `user_roles` + `has_role()` (security definer), `trips`, `enquiries`, `testimonials` (`is_visible`), `admin_emails` (service_role only), `grant_admin_on_signup()` trigger on `auth.users`. GRANTs + RLS as before: anon reads published trips / visible testimonials; admins write; enquiries admin-read/update only, inserted server-side via service role.
- Seed migration for trips and testimonials.
- `.env` still points at the old Cloud backend; `src/lib/public.server.ts` reads `SUPABASE_URL`/`SUPABASE_PUBLISHABLE_KEY`. Fix by refreshing the backend connection so env values match ref zcywoxzvuaoduvdmldcx (not hand-editing), and confirm `client.server.ts` uses the stored service role key.
- Data from the old backend (any real enquiries) is not copied; only the seed data.
