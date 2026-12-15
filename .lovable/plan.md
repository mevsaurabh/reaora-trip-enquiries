# Dark mode for RIAORA Travels

## What you will get

- A sun/moon button in the top bar (and inside the phone menu) that switches the whole site between light and dark.
- The first visit follows the visitor's phone or computer setting; after they tap the button, their choice is remembered on that device.
- The dark look stays on brand: deep navy backgrounds, slightly lighter navy cards, cream text, and the same orange buttons. Photos are never recoloured.
- Every page is covered: Home, Explore Trips, each trip page, Destinations, Services, About, Contact, Plan Your Trip, Log in / Sign up, My account and the Admin dashboard.

## Steps

1. Define the dark colours
   - Add a dark set of the site's colour values (background, cards, text, borders, form fields, soft highlight areas, shadows) alongside the current light set.
   - Orange stays the same in both modes.

2. Make navy text readable in dark mode
   - Headings and labels currently use the navy colour as text, which would vanish on a navy background.
   - Give them a "heading" colour that is navy in light mode and cream in dark mode, and apply it everywhere navy is used as text (about 57 places across 14 files).
   - Navy blocks that are meant to stay navy (footer, banners, "why travel with us" strip) keep their look, with a small contrast tweak so they still stand apart from the dark page.

3. Add the switch
   - Sun/moon button in the header next to "Log in", and a matching row in the phone menu.
   - Remembers the visitor's choice on their device; no account needed.

4. Prevent a flash of the wrong mode
   - Apply the saved choice before the page paints, so a dark-mode visitor never sees a bright flash on load.

5. Dark Reader setting
   - Keep the existing instruction that tells the Dark Reader add-on to leave the site alone, since the site will now have its own dark mode.

6. Check every page in both modes
   - Open each page listed above in light and dark, on desktop and phone widths, and confirm text is readable, forms and buttons are clear, and all photos show.
   - Confirm the choice survives a reload and that the switch works on Vercel-style builds (no Lovable-only pieces involved).

## Technical details

- `src/styles.css`: add a `.dark { ... }` block (oklch) overriding `--background`, `--foreground`, `--card`, `--popover`, `--muted`, `--muted-foreground`, `--accent`, `--border`, `--input`, `--navy`, `--shadow-card`, sidebar tokens; the `dark` custom variant already exists. Add a new token `--heading` (`:root` = navy, `.dark` = cream) registered as `--color-heading`.
- Replace `text-secondary` used as a text colour with `text-heading` in routes and `src/components/site/*` (Logo, SiteHeader, TripCard, EnquiryForm, AuthCard, index, trips, trip detail, destinations, services, about, contact, account, admin). `bg-secondary` / `bg-navy` surfaces are left as surfaces.
- New `src/components/site/ThemeToggle.tsx` plus a small `src/hooks/use-theme.ts`: reads/writes `localStorage["riaora-theme"]`, toggles the `dark` class on `<html>`, falls back to `prefers-color-scheme`. No new dependency (`next-themes` is not installed and is not needed).
- `src/routes/__root.tsx`: inline pre-paint script in the head that sets the `dark` class from storage / system setting; `suppressHydrationWarning` on `<html>`; add `color-scheme` so native form controls and scrollbars match.
- `src/components/ui/sonner.tsx` already uses theme tokens, so toasts follow automatically.
- AGENTS.md: record the `text-heading` rule and the theme storage key. Memory: add the dark palette to the brand design note.
- No database or sign-in changes.

## Optional ideas

- A three-way choice (Light / Dark / Match device) instead of a simple two-way switch.
- Save the choice to the traveller's account so it follows them across devices.
