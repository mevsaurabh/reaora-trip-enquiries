<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## RIAORA Travels
- Backend is the owner's own Supabase project (not Lovable Cloud); auth is Supabase email/password; why: owner chose to run on their Supabase account.
- Public pages read trips/testimonials through server functions in src/lib/trips.functions.ts using a publishable-key client; why: SSR-friendly and RLS limits anon to published rows.
- Enquiries are inserted only server-side (submitEnquiry, service client) after zod validation; anon has no insert grant; why: no public write path to the table.
- submitEnquiry emails the owner with notifyOwner (@lovable.dev/email-js, LOVABLE_API_KEY) only after the row is saved, and its result never changes the visitor's answer; honeypot (`website`) submissions are stored but not emailed; why: no email domain is set up and a failed alert must not lose an enquiry.
- An enquiry is not a booking; keep bookings/payments a separate concept if added; why: business rule from the owner's plan.
- Traveller pages live under src/routes/_authenticated (ssr:false, redirect to /login); profiles row auto-created by trigger; submitEnquiry sets user_id from the verified bearer token only; why: client never chooses whose enquiry it is.
- Admin access = `admin` row in public.user_roles; emails listed in public.admin_emails get it automatically on sign-up via trigger; admin UI uses the browser client and RLS enforces access.
- Business contact details live in src/lib/site.ts (SITE); why: one place to update phone/WhatsApp/email.
- Trip cover images are links (public storage buckets are blocked in this workspace).
- Site images are real files in public/images, referenced through src/lib/images.ts and by trip rows as /images/<name>; never use .asset.json pointers or /__l5e/ URLs; why: the site is also deployed on Vercel, where Lovable-hosted asset URLs do not exist.
- The header/footer brand lockup is the logo icon image plus live text, not the full logo artwork; why: the artwork's tagline is unreadable at header size. The full artwork assets stay available for large placements.
- Home and trip-page banner layers use non-negative z-index values for the image, shade and text; why: keep the photo above the section background and the text above the photo.
- Root head sets `darkreader-lock`; why: the Dark Reader extension recoloured the banner in the owner's browser.
- Dark mode is the `dark` class on <html>, set before paint by the inline script from src/lib/theme.ts and stored in localStorage (`THEME_KEY`); no theme library; why: no flash of the wrong mode under SSR.
- Navy used as a text colour is `text-heading` (navy in light, cream in dark), never `text-secondary`/`text-navy`; `bg-navy` is for surfaces that stay dark in both modes; why: navy text vanishes on the dark background.
