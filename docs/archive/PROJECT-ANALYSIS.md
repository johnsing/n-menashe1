# N-MENASHE — Project Analysis

> **Archived:** This document describes an earlier snapshot of the project.
> See [`README.md`](../../README.md) for the current structure, setup, and routes.

> Generated: 2026-11-12 · Repo: `n-menashe1` · Local path: `C:\Users\tzuri\n-menashe1`

## Overview

A mobile-first Torah web app ("Heritage library & media"):

- **Zmanim Train** — daily prayer times presented as a live transit-departure board
- **Library** — the full Tanakh (39 books / 929 chapters) with a chapter reader powered by the Sefaria API
- **Parashat** — weekly Torah portion pages, read by aliyah
- **Videos** — thumbnail lesson library, privacy-enhanced YouTube playback on `/watch`, plus add-by-ID in a shared Supabase library
- **Audio** — shiurim with a persistent Spotify-style player
- **Q&A** — community question feed (browser-local demo)

## Stack

- Next.js 16.4.3 (App Router, Turbopack) · React 19.3 · TypeScript (strict)
- Tailwind CSS v4 + one consolidated `app/globals.css`
- `@hebcal/core` (Hebrew dates) · Hebcal API (zmanim, shabbat) · Sefaria API (biblical text)
- `zustand` (audio player) · `lenis` (smooth scrolling) · `react-icons`

## Routes

| Route | Type | Notes |
|---|---|---|
| `/` | Static | Home / section cards |
| `/calendar` | Static | Zmanim Train board |
| `/library` | Static | Bookshelf index (redesigned 2026-11-12) |
| `/library/[book]` | SSG | Chapter list, 39 paths |
| `/library/[book]/[chapter]` | Dynamic + ISR | Sefaria text, 24h revalidate (reader redesigned 2026-11-12) |
| `/library/parashat` | Static | 54 parashiyot index (redesigned 2026-11-13) |
| `/library/parashat/[slug]` | SSG | Sefaria range reader (redesigned 2026-11-13) |
| `/videos` | Static | Thumbnail lesson library + local add-by-ID; playback only on `/watch` |
| `/watch?v=<id>` | Dynamic | Full-page YouTube player; invalid IDs return 404 |
| `/audio` | Static | Audio library + persistent player |
| `/qa` | Static (client data) | localStorage Q&A feed |
| `/qa/[id]` | Dynamic (client data) | Question + answers |

Legacy `/videos/watch/youtube/:id` links 307-redirect to the canonical
`/watch?v=<id>` URL.

## Project structure

| Path | Purpose |
|---|---|
| `app/` | App Router routes and route shell (`layout.tsx`, `globals.css`, error/loading/not-found) |
| `components/` | Shared shell and UI (header, footer, consent, legal layout, providers) |
| `lib/` | Shared formatting, metadata, i18n, consent, and site configuration |
| `features/` | Feature code grouped by domain: `home`, `contact`, `library`, `qa`, `videos`, `zmanim` |
| `public/` | Static assets |

`@/*` resolves from the repository root, so shared imports are
`@/components/...`, `@/lib/...`, and `@/features/...`.

## Health check (measured)

| Check | Result |
|---|---|
| `npm run lint` | ✅ Pass, 0 errors |
| `npm run build` | ✅ Pass — 104 pages generated |
| Production dependency audit | ✅ 0 vulnerabilities |
| Dev dependency audit | ⚠️ 7 moderate (eslint/@typescript-eslint tooling only) |
| Browser console (`/library`) | ✅ No errors |
| Lighthouse (`/library/genesis/1`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/library/parashat`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/library/parashat/bereshit`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/calendar`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/qa`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/qa/[id]`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/videos`) | ✅ 100 accessibility, best practices, SEO |
| Lighthouse (`/watch?v`) | ✅ 100 accessibility, best practices, SEO |

## Strengths

- Strict TypeScript; clean lint and production build
- Hydration-safe clock/location/localStorage via `useSyncExternalStore`
- Timezone-correct date handling (`Intl.DateTimeFormat.formatToParts`)
- All books and parashiyot pre-generated; chapters ISR-cached from Sefaria
- Good route boundaries: `error.tsx`, `loading.tsx`, `not-found.tsx`
- Reduced-motion support, focus-visible styles, `aria` labels on interactive elements
- Privacy-enhanced YouTube (`youtube-nocookie.com`) embeds
- Sanitized Sefaria HTML before `dangerouslySetInnerHTML`
- Audio singleton design keeps playback alive across navigation
- Audio bar uses per-slice zustand selectors (only the seek row subscribes to
  `timeupdate`), Media Session metadata/controls, buffering state, persisted
  volume and recently-played history

## Issues found (ranked)

### 1. Hebrew date can be stale / hydration mismatch
`components/Header/HebrewDate.tsx` used to compute the date in a `useState`
initializer. Statically prerendered pages froze the build-day date in the HTML;
after midnight the client and server could disagree (hydration warning + stale
flash), and it never updated if the app stayed open past midnight.
**Fixed (2026-11-20):** the component starts empty, computes the date after
mount in the visitor's timezone, and reschedules at local midnight and when the
tab becomes visible again.

### 2. Dead CSS files — resolved
The five leftover stylesheets (`app/zmanim-board.css`, `app/audio/player.css`,
`app/qa/qa.css`, `app/qa/qa-extras.css`, `app/library/css/reader.css`) were
deleted; only `app/globals.css` remains.

### 3. README is out of date — resolved
The README now documents the current features, Supabase setup, the local-only
Q&A demo, demo audio tracks, and the test commands. An MIT `LICENSE` file was
added, and `.env.example` documents the publishable-key and legacy anon-key
variable names.

### 4. Q&A is browser-local only
`features/qa/*` stores all questions, answers and votes in `localStorage`. Data is
never shared between users, and `/qa/[id]` server-renders a "Loading…" state
before hydration. A real community feed needs route handlers + a database.

### 5. Unused config leftovers
- `components.json` (shadcn) is unused; its `@/lib/utils` alias doesn't exist

### 6. No tests / CI / LICENSE — partially resolved
Vitest 4 is configured with `npm test`, covering `formatTime`,
`getWifiStatus`/`formatCountdown`/`formatIn`, `toApiDate`, and `relTime`. An
MIT `LICENSE` file was added. CI is still missing.

### 7. Minor performance / polish
- `@hebcal/core` is bundled into the client only to format one date;
  `Intl.DateTimeFormat("en-u-ca-hebrew", …)` can do this natively
- Location ids contain spaces/diacritics (`"maalot tarshīhā"`,
  `"bet she’an"`); ASCII slugs are safer in URLs/storage
- `/library` is now a Server Component (good); `/qa` and `/qa/[id]` remain
  fully client-rendered

### 8. Security notes (low risk)
The regex sanitizer in `features/library/sefaria.ts` uses a narrow allowlist and a
trusted source, so risk is small. A parser-based sanitizer
(`sanitize-html`/DOMPurify) is more robust if sources ever change.

### 9. Next.js 16 forward-looking note
The app uses the classic model (`export const revalidate`,
`fetch(..., { next: { revalidate } })`). This is valid while
`cacheComponents` is disabled. If Cache Components is enabled later, migrate
to `use cache` + `cacheLife`; `runtime`/`preferredRegion` are deprecated.

## Recent changes (2026-11-12–21)

- `app/library/page.tsx` redesigned as a wooden bookcase:
  vertical book spines, brass section plaques, shelf planks, hover lift,
  brass bookends, Parashat plaque. Now a static Server Component with metadata.
- `app/library/[book]/page.tsx` redesigned as an opened book:
  a leather cover colour-matched to the book's spine, gilt "Start reading"
  action, Sefaria link, parchment chapter grid with 44px+ tap targets, and a
  previous/next book pager. Remains an SSG page (39 paths).
- `features/library/bookDesign.ts` added as the shared binding palette. Colours cycle
  with the canon order (adjacent volumes always differ); spine height and width
  still vary deterministically by slug hash. It also exports `SECTION_HEBREW`
  for the book and chapter headers.
- `app/library/[book]/[chapter]/page.tsx` redesigned as an open manuscript:
  a leather title band in the book's binding colour with a gold chapter
  medallion and reading-progress bar, a parchment leaf with right-to-left
  Hebrew verses and a bookmark ribbon, a chapter pager, and a Sefaria credit.
  Single-chapter books collapse the pager to one contents card. Stays a
  dynamic ISR route; all Sefaria fetching, sanitizing and 404 validation kept.
- `app/library/parashat/page.tsx` redesigned as the annual reading scroll:
  a walnut-and-brass title band with a "54" watermark, binding-coloured jump
  tabs for the five Chumashim, and one parchment index of all 54 portions with
  their Hebrew names, transliterations, ranges and cycle numbers. Remains a
  static Server Component with 44px+ tap targets.
- `app/library/parashat/[slug]/page.tsx` redesigned as an open Torah scroll:
  a binding-coloured leather title band with annual-cycle progress, wooden
  rollers and a parchment leaf, a cycle-number ribbon, right-to-left Hebrew
  verses with a numbered gutter, adjacent-portion pager, back-to-top link and
  Sefaria credit. Keeps the 24h ISR fetch, HTML sanitizing, 404 validation and
  all 54 SSG paths. Shared Chumash labels now live in
  `features/library/data/parashat.ts`.
- `app/globals.css`: replaced unused `.library-tabs`/`.library-tab` styles with
  the "Library bookcase" section, and added the "Book page (chapter list)",
  "Chapter reader", "Parashat index" and "Parashat reader" sections. Verified
  at 320/390/768/1280px in light and dark themes; Lighthouse 100 for
  accessibility, best practices and SEO.
- `/calendar` (Zmanim Train) rebuilt as a responsive live departure board:
  a station header with a second-by-second clock, timezone label, full date,
  next-zman time/countdown and parasha chip; a visible Location field with a
  geolocation button; a semantic `<ol>` timetable with icon rail, Hebrew name,
  countdown pill and status column; skeleton, empty and friendly error states;
  and a theme-aware `--zt-*` stylesheet with light/dark tokens. Verified at
  320/360/390/768/1024/1280/1920px and in dark mode with no horizontal
  overflow; offline fetch at 320px shows "Times unavailable" and a 44px retry
  button; Lighthouse 100 accessibility, best practices and SEO.
- `/qa` redesigned as a responsive community study-hall feed: a hero with
  live question/answer/resolved totals and an always-visible ask action; a
  search field with a clear control; wrapped topic chips and a segmented sort;
  a results summary; question cards with a vote rail, wrapped titles, tags and
  metadata; and a skeleton-free empty state with a reset action. The ask
  dialog now traps focus, restores it on close, locks background scroll and
  becomes a bottom sheet on phones, with 44px+ controls and 16px inputs to
  prevent iOS zoom. Verified from 280px through 1920px plus dark mode and
  extreme zoom with no document overflow; Lighthouse 100 accessibility, best
  practices and SEO.
- `/qa/[id]` redesigned as a readable question page: a breadcrumb, a featured
  question card with vote rail and gold accent, a larger title and excerpt,
  wrapped tags and metadata; an answers header with count and live response
  note, article-style answer cards that preserve line breaks, a friendly
  no-answers state, and a labeled answer form. View counting, voting, answer
  posting and `localStorage` persistence are unchanged. The header date wrapper
  was simplified so the date ellipsizes instead of overflowing at extreme zoom.
  Verified from 280px through 1920px, dark mode, 195px zoom and long unbroken
  content with no overflow; keyboard focus order and focus rings checked;
  Lighthouse 100 accessibility, best practices and SEO on answered and
  unanswered questions.
- `/videos` rebuilt as a YouTube-style thumbnail grid. The old featured card
  and separate "More teachings" block were removed, so every lesson uses the
  same card: a 16:9 still, a two-line title, speaker, and a YouTube chip.
  The grid is three columns at desktop widths, two at 768px, and one at phone
  widths. Cards are thumbnails, never inline players: every card uses
  `i.ytimg.com/vi/<id>/hqdefault.jpg` through `next/image`. Every poster and
  title links to `/watch`, the only page that loads a player. The hero
  video-count badge and all card iframes were removed, so no video loads or
  plays on `/videos`; a dashed empty state appears when the library has no
  entries. The curated list lives in `features/videos/lib/video-data.ts`. An **Add
  video** button opens an accessible dialog that accepts a YouTube **ID only**
  (full links are rejected with guidance), a required title, an optional
  **Name** (the speaker), and a required category (`Pasal-Ho` or `Numei-Ho`,
  defined once in `VIDEO_CATEGORIES`). Additions are validated and saved by
  `features/videos/lib/video-store.ts` to the shared Supabase `videos` table (`id`,
  `title`, `speaker`, `category`, `created_at`), and
  every visitor sees them. The library shows a setup error if
  `NEXT_PUBLIC_SUPABASE_URL` or the publishable key is missing. Shared rows are
  merged with the curated list, can be removed from their tile after a
  confirmation, and let `/watch` render the real title in server metadata. The
  grid has category chips with counts (All / Pasal-Ho / Numei-Ho); each card
  and the watch page show the video's category as a small tag. The
  public RLS policies allow anyone to add or delete, so deletion is guarded
  only by that confirmation and should be tightened for production. Verified at
  320/390/768/1280px in light and dark themes with zero iframes, 16:9 posters,
  44px remove buttons, 3/2/1 grid columns and no horizontal overflow;
  poster/title clicks open the matching `/watch` URL. Add/reload/duplicate/
  remove and focus-trap flows passed at 195px and 390px.
- The shareable player moved from `/videos/watch/[provider]/[id]` to the
  canonical `/watch?v=<id>` URL. Card titles and posters now use the new URL.
  The old YouTube route was removed, and `next.config.ts` 307-redirects it so
  existing bookmarks keep working. The page validates the ID before rendering
  and rejects invalid or retired provider-scoped links. The retired `provider`
  query is rejected, so old provider-scoped links cannot load a mismatched
  video. Any valid ID renders on demand, so a shared video plays from a
  direct URL even when its title has not loaded yet, using a generic title
  until the Supabase row resolves; a `MutationObserver` keeps the tab title in
  sync once it does. The page now opens on a clean custom poster
  with a 68px play button; the YouTube iframe is only created after that
  click, which keeps YouTube's title chip, red play button, copy-link control
  and "Watch on YouTube" chrome out of the initial view. The iframe then
  autoplays with `rel=0&playsinline=1&enablejsapi=1`; YouTube's own player UI
  is still shown during playback because its embed terms do not allow covering
  or restyling it. That includes the **More videos** pause overlay
  (`ytp-pause-overlay`): `rel=0` only limits suggestions to the same channel,
  and a tested `controls=0` variant still showed the overlay while removing
  the playback controls, so the overlay is left untouched. Below the player,
  the page lists "More teachings" cards. At 900px and up the player and details
  sit side by side. Verified at
  320/390/768/1280px in light and dark themes with zero iframes before play, a
  16:9 poster, no overflow, local title sync and no application console
  errors; Chromium autoplay after the poster click advanced playback, while
  headless Firefox left the player cued because its autoplay policy blocks
  audible start.
- Embed permissions are trimmed to `picture-in-picture; fullscreen` in
  `features/videos/lib/video-data.ts`. `iframeAllow()` prepends `autoplay` for every
  browser except Firefox: Chromium and Safari need that delegation before the
  poster-click autoplay can start with sound, while Firefox does not implement
  the permission and logs `Skipping unsupported feature name “autoplay”` for
  each iframe that names it. The remaining playback console noise (CSP and
  cookie notices, Quirks-Mode frames, Firefox fingerprinting messages,
  YouTube's minified-script warnings) is emitted from YouTube's own iframe
  documents and cannot be changed from this app.
- The header Hebrew date is now computed after mount in the visitor's timezone
  instead of during prerender, and it reschedules at local midnight and when
  the tab becomes visible. This removes the hydration mismatch and stale-date
  flash.
- Vitest 4 is configured with `npm test` and `npm run test:watch`. The suite
  covers `formatTime`, `getWifiStatus`/`formatCountdown`/`formatIn`,
  `toApiDate`, and `relTime` using fixed dates and fake timers.
- `README.md` was rewritten to match the current app: Supabase setup, the
  browser-local Q&A demo, demo audio tracks, the test commands, and the real
  data sources. An MIT `LICENSE` file was added and `.env.example` documents
  the publishable-key and legacy anon-key variable names.
- Mobile pull-to-refresh added in `components/PullToRefresh.tsx` and mounted
  outside `<SmoothScroll>` in `app/layout.tsx`, so the fixed indicator is not
  affected by Lenis. It activates only for a mostly vertical downward drag that
  starts at `scrollY <= 0.5`, ignores dialogs, the tab bar, the player, and form
  controls, resists the pull (64px arms, 96px maximum), and reloads after a
  220ms confirmation state. Styles live in the "Pull to refresh" section of
  `app/globals.css`. Verified below and above the threshold, ignored targets,
  normal scrolling, and a real reload; the production build includes `.ptr`
  and `ptr-spin` in its CSS chunk.

## Suggested next steps

1. Decide on a real Q&A backend (or label it clearly as a local demo in the
   UI). The README now calls it a local demo, but the page itself still reads
   as a community feed.
2. Add CI (for example GitHub Actions) that runs `npm run lint`, `npm test`,
   and `npm run build` on pushes and pull requests.
3. Consider replacing the `@hebcal/core` client dependency with
   `Intl.DateTimeFormat("en-u-ca-hebrew", …)` if bundle size matters; the
   header only needs the local date.
