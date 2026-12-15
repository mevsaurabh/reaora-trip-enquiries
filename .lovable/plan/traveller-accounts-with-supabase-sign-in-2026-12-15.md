# Traveller accounts with Supabase sign-in

Travellers can create an account, log in and see their own enquiries. The admin sign-in at /admin stays as it is.

## What travellers get
- **Sign up** page: name, phone, email, password. Supabase sends a confirmation email.
- **Log in** page with a "Forgot password?" link.
- **Reset password** page, opened from the email link.
- **My account** page: edit name and phone, and see every enquiry they sent with its status (new, contacted, quoted, booked, closed).
- Header shows **Log in** for visitors, and the traveller's name with My account / Log out once signed in.
- Enquiry forms fill in name, phone and email for signed-in travellers, and the enquiry is linked to their account. Visitors can still enquire without an account.

## Steps
1. Database: add a traveller profile (name, phone) that is created automatically at sign-up, and link enquiries to the account that sent them. Travellers can only see and edit their own profile and their own enquiries.
2. Build the Sign up, Log in, Forgot password and Reset password pages in the RIAORA style.
3. Build the My account page, which only signed-in travellers can open.
4. Update the header and the enquiry forms.
5. Test sign-up, log-in, password reset, the account page and an enquiry from a signed-in traveller.

## What you need to do in Supabase
- Authentication → Providers: turn on **Email**.
- Authentication → URL Configuration: set the Site URL to your live address, and add your preview and live addresses as redirect links (including `/reset-password`).
- Optional: in Authentication → Email Templates, change the confirmation and reset emails to say RIAORA.

## Technical details
- Migration: `public.profiles` (id → auth.users on delete cascade, full_name, phone, timestamps + updated_at trigger), RLS own-row select/update, grants to authenticated/service_role. The signup trigger inserts the profile from `raw_user_meta_data` (handled alongside the existing admin-grant trigger).
- `enquiries.user_id uuid` (nullable, indexed); policy "Travellers read own enquiries" (`user_id = auth.uid()`).
- `submitEnquiry` stays server-side with the service client. When a bearer token is present, it resolves the user and sets `user_id` server-side; the client never sends user_id.
- Routes: `/signup`, `/login`, `/forgot-password`, `/reset-password` (public), `/account` (guarded with the session, redirects to `/login`). A shared session hook comes from `supabase.auth.onAuthStateChange`.
- Sign-up uses `emailRedirectTo: origin + "/account"`. Reset uses `redirectTo: origin + "/reset-password"` and `updateUser({ password })`.
- Admins stay in `user_roles`. Traveller accounts get no admin rights.

## Optional ideas
- "Continue with Google" sign-in (needs Google set up in Supabase).
- Saved/wishlist trips on the account page.
