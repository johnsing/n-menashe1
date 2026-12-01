# N-MENASHE

A Hebrew-first, RTL Torah community site: daily zmanim on a live departure
board, the full Tanakh in a Hebrew reader, weekly parasha pages, shared video
teachings, a moderated Q&A space, and a bilingual contact and home page.

The template follows Israeli UX, accessibility (IS 5568 / WCAG 2.0 AA), privacy,
and formatting conventions. It is a starting point, not a legal certification:
replace the placeholder organisation details and have the legal pages reviewed
before launch.

## Project structure

| Path | Purpose |
| --- | --- |
| `app/` | App Router routes, layouts, and global styles. Public URLs come from this folder. |
| `components/` | Shared shell and UI used across routes. |
| `lib/` | Shared formatting, metadata, i18n, consent, and site configuration. |
| `features/` | Feature-specific code grouped by domain: `admin`, `home`, `contact`, `library`, `qa`, `videos`, and `zmanim`. |
| `supabase/` | SQL migrations for shared videos, Q&A, the contact inbox, and the admin allowlist. |
| `docs/archive/` | Historical notes that no longer describe the current app. |
| `.github/workflows/` | CI checks for lint, tests, and the production build. |
| `public/` | Static assets. |

Imports use the `@/*` alias from `tsconfig.json`, for example `@/components/Footer` or `@/features/videos/lib/video-data`.

## Features

### Hebrew-first and bilingual

- `<html lang="he" dir="rtl">` with a persisted Hebrew/English switch. The
  locale is stored in a `locale` cookie, applied before paint by a small inline
  bootstrap script, and synced across tabs by a client provider.
- Layouts use logical CSS properties (`inset-inline-*`, `margin-inline-*`,
  `padding-inline-*`, `text-align: start/end`) so they mirror automatically.
- **Heebo** is loaded with `next/font/google` and exposed as `--font-heebo`.
- The shell, home page, contact page, cookie UI, and footer are bilingual. The
  legal pages remain Hebrew-only by design. The Tanakh library, videos, Q&A, and
  zmanim board are English legacy content, explicitly marked `lang="en"` and
  `dir="ltr"` so screen readers and bidi layout stay correct.

### Accessibility

- Semantic landmarks: one `<header>`, one `<main id="main-content">`, `<nav>`,
  `<section>`, and `<footer>`.
- A "דלג לתוכן הראשי" skip link is the first focusable element.
- Visible `:focus-visible` outlines, 44px touch targets, keyboard-operable
  menus, and a focus-trapped cookie settings dialog that restores focus.
- Form labels, `aria-invalid`, `aria-describedby`, an error summary, and a live
  status region on the contact form.
- Reduced-motion support, logical reading order, and dark-mode tokens with
  contrast-checked text colours.
- A dedicated Hebrew accessibility statement at `/accessibility`.

### Privacy and legal

- Granular cookie consent with necessary, analytics, and marketing categories.
  Choices are versioned and stored in `localStorage` under
  `n-menashe-cookie-consent`; no analytics or marketing script is loaded by
  default.
- Cookie settings can be reopened from the footer at any time.
- Hebrew legal templates at `/privacy` (מדיניות פרטיות) and `/terms`
  (תנאי שימוש), plus `/accessibility` (הצהרת נגישות).

### Israeli formatting

- Phone links use `tel:+972...` and display `05X-XXXXXXX` or `0X-XXX-XXXX`.
- Currency is displayed in shekels with a leading `₪`.
- Dates are displayed as `DD/MM/YYYY`.
- Helpers live in `lib/format.ts` and are covered by unit tests.

### SEO notes

- Page titles, descriptions, and matching Open Graph tags come from
  `pageMetadata()` in `lib/metadata.ts`, so a shared link never inherits the
  home-page description.
- Static pages ship their metadata in the initial HTML. Dynamic routes
  (`/watch`, Tanakh chapters) use Next's streaming metadata: the tags are
  appended to `<body>` for JavaScript-capable crawlers and kept in `<head>` for
  HTML-limited bots. Lighthouse's SEO audit can flag the streamed `/watch`
  description as missing even though Googlebot and social crawlers receive it.

### Existing site features

- **Zmanim Train** — daily zmanim (dawn → nightfall) on an animated transit
  board: live clock, countdown pills, status indicators, and a location picker
  (Israeli cities + browser geolocation). Fridays show **candle lighting**,
  Saturdays show **havdalah**, and the weekly **parasha** appears in the header.
- **Tanakh library** — all 39 books (Torah, Nevi'im, Ketuvim). Pick a book,
  choose a chapter, and read the Hebrew text (RTL) from the free Sefaria API.
- **Parashat** — weekly Torah portion pages with an aliyah reader.
- **Videos** — a thumbnail grid of Torah and holiday lessons. Visitors browse
  and watch; adding or removing videos happens in the protected `/admin`
  dashboard and the shared list is stored in Supabase. Playback happens on the
  dedicated `/watch?v=<id>` page; the grid never autoplays.
- **Admin dashboard** — Supabase Auth sign-in at `/admin/login`, an allowlisted
  `admin_users` table, video moderation, Q&A moderation, and a contact inbox.
  Site details remain a read-only status page because they live in code.
- **Q&A** — a shared question feed stored in Supabase. Visitors can read
  published questions and submit a new question; they cannot answer, vote, or
  edit. Answers, publication, and deletion happen in `/admin/qa`.
- **Hebrew date** — computed in the browser with `@hebcal/core`, using the
  visitor's timezone, and refreshed automatically at local midnight.
- **Pull to refresh** — on touch devices, pull down from the top of any page to
  reload it; a small indicator tracks the pull and arms at the threshold.
- Dark theme, mobile-first layout, and a floating tab bar.

## Tech stack

- Next.js 16 (App Router, Turbopack) · React 19 · TypeScript
- Tailwind CSS v4 with CSS custom properties in `app/globals.css`
- `next/font/google` (Heebo)
- `@hebcal/core` and the Hebcal API (Hebrew dates, zmanim, Shabbat times)
- Sefaria API (biblical text)
- Supabase (shared video library, Q&A, admin auth, contact inbox)
- lenis (smooth scrolling) · react-icons
- Vitest (unit tests for time, date, and Israeli formatting helpers)

## Getting started

### Prerequisites

- Node.js 20.9 or newer (a current LTS release is recommended)
- npm

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Supabase setup (videos, Q&A, contact inbox, admin)

The public site runs without Supabase, but the shared video library, Q&A,
contact inbox, and admin dashboard need a Supabase project:

1. Create a project at [supabase.com](https://supabase.com/).
2. Run both migrations in the SQL editor, in order:
   - `supabase/migrations/20261130000000_admin_dashboard.sql` creates the
     `videos`, `contact_messages`, and `admin_users` tables, enables RLS, and
     replaces the old public video insert/delete policies.
   - `supabase/migrations/20261130000100_qa_questions.sql` creates
     `qa_questions`, enables RLS, and exposes only published questions to the
     public. Questions are inserted through a server action with the service
     role, so there is no anonymous insert policy.
   - `supabase/migrations/20261201000000_qa_public_columns.sql` revokes the
     public `asker_email` column so anonymous PostgREST queries cannot read
     contact details, even on published questions.
3. Create an email/password user in **Authentication → Users**.
4. Allowlist that email for admin access:

   ```sql
   insert into public.admin_users (email)
   values ('admin@example.com')
   on conflict (email) do nothing;
   ```

5. Copy the environment example and fill in your project values:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
     (or the older `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are public.
   - `SUPABASE_SERVICE_ROLE_KEY` is **server-only** and bypasses RLS. Never
     expose it with a `NEXT_PUBLIC_` prefix or commit it.
   - `ADMIN_SESSION_SECRET` signs the admin session cookie. Use at least 32
     random characters. On Windows:

     ```powershell
     node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
     ```

6. Sign in at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

To work on the admin UI locally without creating a Supabase Auth user, set
`ADMIN_DEV_BYPASS=true` in `.env.local` and restart `npm run dev`. `/admin` then
opens directly. The bypass only applies while `NODE_ENV=development`; production
builds always require Supabase Auth and the `admin_users` allowlist. The service
role key is still needed to load or change data.

The dashboard is bilingual. Use the language button in the sidebar (or on the
login page) to switch between Hebrew and English. The choice is stored in the
same `locale` cookie as the public site, so the language follows you across the
site and the dashboard.

`NEXT_PUBLIC_SITE_URL` sets the canonical origin used by `metadataBase` and the
generated Open Graph image. It defaults to `https://n-menashe.com`.

If the public Supabase values are missing, `/videos` shows a setup message and
the rest of the site still works. If the service role or session secret is
missing, `/admin/login` explains which variables are needed. Contact submissions
return a friendly error until the inbox is configured.

### Admin access and security

- Add or remove admin emails in `public.admin_users`. Access is re-checked on
  every admin page and every server action, so removal takes effect on the next
  request.
- Rotate `ADMIN_SESSION_SECRET` to invalidate every admin session immediately.
  Sessions last 8 hours.
- The contact and Q&A forms have a honeypot, server-side validation, and an
  in-memory per-IP rate limit. Admin sign-in is rate-limited too. The limiter is
  per server instance, so add an edge/WAF rule as well when the site grows.
- Every response gets a Content Security Policy plus HSTS, `nosniff`,
  clickjacking, and referrer headers (`next.config.ts`). Admin responses are
  marked `noindex` and `no-store`.
- Public Q&A reads request only non-private columns, and the privacy migration
  removes `asker_email` from the anon/authenticated grants.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser or commit it.

## Customising the template

- **Organisation details** — edit `lib/site.ts` to replace the placeholder
  phone number, email addresses, address, accessibility coordinator, and
  `lastUpdated` date. The footer, contact page, and legal pages read from it.
- **Bilingual copy** — edit the `he` and `en` dictionaries in
  `lib/i18n.ts`. Both dictionaries are type-checked against the same keys.
- **Page metadata** — use `pageMetadata()` from `lib/metadata.ts` for new
  pages. It keeps the document title, meta description, and Open Graph tags in
  sync; pass `locale: "en_US"` for English legacy pages.
- **Colours and spacing** — edit the design tokens at the top of
  `app/globals.css`. `--accent-ink` is the dark-gold text colour for light
  surfaces; `--accent` is the bright gold for dark surfaces.
- **Contact form** — `features/contact/ContactForm.tsx` validates locally and
  submits through a server action to the `contact_messages` table. Review
  submissions at `/admin/messages`; the service role key and migration are
  required.
- **Q&A** — public visitors submit questions through
  `features/qa/actions.ts`; the row is created with status `new`. Publish it,
  write an answer, archive it, or delete it at `/admin/qa`. Run the Q&A
  migration first.
- **Legal copy** — review `/accessibility`, `/privacy`, and `/terms` with the
  organisation's legal and accessibility advisers. The pages are templates.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |

## Data and storage

- [Hebcal](https://www.hebcal.com/) — zmanim, Shabbat times, Hebrew calendar.
- [Sefaria](https://www.sefaria.org/) — biblical text (Hebrew).
- [Supabase](https://supabase.com/) — shared videos, Q&A questions and answers,
  contact messages, admin authentication, and the `admin_users` allowlist.
  Admin writes and public Q&A submissions use the server-only service role
  after validation.
- [YouTube](https://www.youtube.com/) — privacy-enhanced
  (`youtube-nocookie.com`) embeds on `/watch` only.
- **Locale cookie** — `locale=he|en`, used by the pre-paint bootstrap and the
  client locale provider.
- **Admin session** — `n-menashe-admin`, an HTTP-only signed cookie with an
  8-hour lifetime. The signature uses `ADMIN_SESSION_SECRET`; the account must
  also exist in `admin_users`.
- **Cookie consent** — `n-menashe-cookie-consent` in `localStorage`. The record
  includes the schema version, analytics/marketing choices, and a timestamp.
- **Browser storage** — cookie-consent choices only. Q&A content is stored in
  Supabase and is shared across visitors.

Hebcal and Sefaria are free and need no API key.

## Testing

Vitest covers the pure time, date, and formatting helpers:

- `features/zmanim/utils/wifiStatus.test.ts` — board status and countdown labels
- `features/zmanim/lib/zmanim.test.ts` — timezone-aware Hebcal date keys
- `features/qa/lib/qa-data.test.ts` — relative timestamps
- `features/admin/lib/session.test.ts` — signed admin session round-trip,
  expiry, and tamper rejection
- `features/admin/lib/messages.test.ts` — Hebrew/English copy parity
- `lib/rate-limit.test.ts` — form rate limits, window resets, and key isolation
- `lib/format.test.ts` — Israeli phone, `₪` currency, and `DD/MM/YYYY` dates

## Accessibility notes

The site targets IS 5568 / WCAG 2.0 AA: semantic structure, keyboard access,
visible focus, contrast-checked tokens, labelled forms, reduced motion, and
bilingual `lang`/`dir` handling. Automated checks (Lighthouse, axe) are useful
but do not replace a manual audit with screen readers and keyboard-only testing.
Third-party embeds (YouTube, Sefaria, Hebcal) and user-generated content remain
outside the site's direct control; the accessibility statement lists these
limitations.

## License

MIT — see [LICENSE](LICENSE).
