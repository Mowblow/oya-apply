# Oya Apply

@AGENTS.md

## Stack
- **Next.js (App Router) + TypeScript + Tailwind CSS v4**, deployed on **Vercel**. Source lives in `src/`.
- **Mobile-first, installable PWA**: `src/app/manifest.ts`, `public/sw.js`, icons in `public/icons/`. Design for ~375px width first, then scale up with `sm:`/`md:`.
- **Supabase** for auth and Postgres.
  - `src/lib/supabase/client.ts` — browser client (anon key, RLS applies).
  - `src/lib/supabase/server.ts` — server client as the signed-in user (cookies, RLS applies).
  - `src/lib/supabase/admin.ts` — service-role client (bypasses RLS). Server only.
  - `src/proxy.ts` — refreshes the auth session on every page request (Next 16 renamed `middleware` to `proxy`).
  - All SQL goes in `supabase/schema.sql`, kept re-runnable, pasted into the Supabase SQL editor. Every table has RLS enabled.
  - Schema changes for an existing project go in `supabase/migrations/NNN_*.sql` as `ALTER`/`create if not exists` only. Fresh projects run `schema.sql` then every migration in order.
  - Sign-in: Google OAuth or an email magic link (`signInWithOtp`), both land on `/auth/callback` (handles `code` and `token_hash`), which creates the profile and sends new users to `/onboarding`.
  - `profiles.is_admin` can't be changed by users (trigger `protect_profile_admin`); set it in the SQL editor. It unlocks `/stats` (`admin_stats()` RPC, service role only).
- **Gemini** via `@google/genai` (`src/lib/gemini.ts`), `GEMINI_API_KEY`. Called **only from server route handlers**.
- **Email** via Nodemailer + Gmail SMTP (`src/lib/mailer.ts`), `GMAIL_USER` / `GMAIL_APP_PASSWORD`.
- Every `/api/...` endpoint is a Next.js route handler: `src/app/api/<name>/route.ts`.
- **Scheduling**: an external cron calls `POST /api/send-reminders` with header `x-cron-secret: ${CRON_SECRET}`; anything else gets 401. Reminders are claimed atomically by the SQL function `claim_due_reminders` so none is sent twice.
- **Links in emails** use `APP_URL`. Token links (`/api/applied`, `/api/unsubscribe`) work signed-out: GET shows a confirm button, POST makes the change (so email link scanners can't trigger it).
- `/api/health` reports which env vars are set (booleans only).

## Rules
- **No secrets in client code.** Only `NEXT_PUBLIC_*` variables may be read in `"use client"` files. Server-only modules start with `import "server-only"`. Never prefix a secret with `NEXT_PUBLIC_`.
- Every new env var goes into `.env.example` (with a comment) and `/api/health`.
- After each change: `npm run lint` and `npm run build` must pass; commit with a clear message and push.

## Design tokens
Source of truth: the "Oya Apply screens" design canvas. Defined in `src/app/globals.css` (`@theme`) and mirrored in `src/lib/tokens.ts` for emails/manifest/icons. Keep them in sync.

| Token | Hex | Tailwind | Use |
|---|---|---|---|
| bg | `#fdfffc` | `bg-bg` | page background, theme color |
| surface | `#eef3f8` | `bg-surface` | grouped lists, segmented controls, hover |
| card | `#ffffff` | `bg-card` | cards, inputs |
| ink | `#17253a` | `text-ink` | text, selected chips |
| muted | `#4e5a6a` | `text-muted` | secondary text |
| line | `#c9d3de` | `border-line` | borders, dividers |
| accent | `#246eb9` | `bg-accent` | ONLY the main button on each screen (and focus ring) |
| accent-press | `#1b5590` | `hover:bg-accent-press` | primary hover/press |
| urgent | `#f06543` | `bg-urgent` | ONLY deadlines within 3 days (with dark text) |
| check | `#f5ee9e` | `bg-check` | ONLY fields the AI guessed |
| done / done-bg | `#2b6e26` / `#e2f4e0` | `text-done` / `bg-done-bg` | applied, matches |
| swoosh | `#4cb944` | `stroke-swoosh` | brand underline (`<Swoosh>`) |
| on-accent / on-fill / on-done | | `text-on-accent` / `text-on-fill` / `text-on-done` | text on the blue button / on urgent, check and done-bg fills |

**Dark mode:** Profile → Appearance is System (default), Light or Dark. The choice is saved in `localStorage["oya:theme"]` and `profiles.theme`, and a script in `<head>` (`THEME_SCRIPT` in `src/lib/theme.ts`) puts the class `dark` or `light` on `<html>` before paint. `<ThemeWatcher>` follows the phone live while on System. **This device's choice always wins**: `<ThemeSync>` only seeds a device that has never chosen; it must never overwrite a local choice with the profile copy, which can be stale. Dark values (in `globals.css`): bg `#101823`, surface `#1a2533`, card `#1f2c3c`, ink `#e9eef4`, muted `#a9b6c4`, line `#2c3a4b`, accent `#4d93dc` with dark text (`on-accent` `#101823`). Orange/yellow/green fills keep dark text (`text-on-fill`). Never use `text-white`/`text-black`; use the tokens.

- **Type:** Atkinson Hyperlegible 400/700 for body (`font-sans`, 16px minimum everywhere); Nunito 800 for headings and numbers (`font-display`). Sizes are fluid `clamp()` tokens in `@theme`: `text-base` 16→18px, `text-lg` 17→19, `text-h2` 19→24, `text-title` 22→28, `text-h3` 26→34, `text-h1` 30→44 (tracking -0.4px), `text-hero` 42→68, `text-countdown`. Never use `text-[NNpx]`. Text inside the fixed 72px countdown tiles stays at a fixed `text-[1rem]`.
- **Radii:** cards/sheets `rounded-card` (20px), controls `rounded-xl` (12px), countdown tiles `rounded-lg` (8px). No gradients, shadows, emoji or small uppercase labels above headings.
- **Controls:** primary button at least 56px tall (`min-h-*`, so text can grow) (`primaryButton` in `src/components/ui/styles.ts`), inputs 52px, every touch target ≥44px. Focus: 3px accent outline, 2px offset.
- **Layout (fully responsive):** no fixed widths or heights except icons, tap targets (min 44px) and the 72px countdown tiles. No phone-sized frames. Use flex/grid, `min-`/`max-` and `clamp()`. Pages are `min-h-dvh` and grow with their content. Side padding is `px-page` (16px on phones, growing to 48px). Paragraphs are capped at 65ch (global rule), but the layout uses the full width.
  - Signed-in screens use `<AppShell current=…>` (`tone="surface"` for Confirm/Edit). Under 768px it shows `<BottomNav>` fixed to the viewport (pass `bottomNav` on Tracker/Applied; it adds the bottom padding). From 768px it shows a `<Sidebar>` (logo, Tracker, Add opportunity, Applied, Profile, with `aria-current`). On phones Profile is reached from the avatar in `<AppHeader>`. Content is capped at 88rem.
  - Pattern for working screens (Detail, Confirm/Edit, Profile, Add): a reading column plus, from 1024px, a side panel `clamp(18–20rem, 26–28vw, 24–25rem)` holding the main button(s), sticky via the `tall:` variant (≥1024px wide and ≥50rem tall). On phones the main button(s) sit in a bar stuck to the bottom of the screen (`sticky bottom-0 bleed-page … pb-[max(1rem,env(safe-area-inset-bottom))]`). Where the phone order differs from the desktop columns, the column wrappers are `display: contents` on phones and `order-*` sets the phone order, so don't drop those classes.
  - Tracker: the open opportunity closing soonest is shown first and big (`<FeaturedOpportunity>`, orange only within 3 days), then `<OpportunityGroup>` lists (This week / Later / Closed). A row is tile + name on phones; from 1024px it spreads into columns (eligibility pill, checklist progress). Filter chips are one swipeable row on phones and wrap from 768px.
  - Detail: deadline countdown and eligibility answer first (side by side from 640px), then What you need (checklist with progress), Can you apply?, How to apply. Side panel: Open the application / I’ve applied, Event starts, Next reminder, What you get.
  - Confirm/Edit: Deadline, Can you apply?, What you need, How to apply, What you get in the reading column; save bar, Name/Type/Organisation, Event, Application link and Delete in the side panel.
  - Welcome is a landing page from 1024px (logo bar; pitch and sign-in left, `<ProductShowcase>` right); one column on phones with `<AppPreview>`. Onboarding and email setup use `<SplitScreen step=… preview=…>`: from 1024px a sticky surface panel (logo, step bar, headline, preview) beside the form.
  - Shared status pieces live in `src/components/opportunity/Status.tsx`: `<EligibilityPill>` and `<NeedsProgress>`.
  - Check every page at 360, 390, 768, 1024, 1280 and 1440px, light and dark: no sideways scroll, nothing clipped, nothing under the bottom nav.
  - Use `<BackLink>`, `<DeadlineTile>` and `<OpportunityGroup>` for new screens.
- Use tokens through Tailwind utilities, never raw hex in components (HTML emails use `src/lib/tokens.ts`).

## Screens
`/` welcome (Google or email link) · `/onboarding` (About you) · `/setup-email` · `/tracker` · `/applied` · `/add` · `/add/confirm` · `/share` (Android share target) · `/opportunities/[id]` · `/opportunities/[id]/edit` · `/profile` · `/stats` (admins) · `/preview/email`.
Signed-out users are sent to `/` by `src/proxy.ts`; signed-in users skip `/` to `/tracker`.

## Domain rules (keep in code, not in the model)
- `deadlineAt` is built in UTC with luxon (`src/lib/dates.ts`): no time → 23:59, no timezone → the user's.
- Eligibility overall (`overallFrom` in `src/lib/types.ts`): any does_not_meet → "You don't qualify"; else any unsure → "Check these"; else "You qualify"; no rules → "No eligibility rules found".
- Reminder schedule: `src/lib/reminders/schedule.ts` (pure, 09:00 local). Max 5 per opportunity, one email per user per day (`profiles.last_reminder_email_on`).
- Every Gemini call is logged to `extraction_logs`, with `fetch_ms`, `model_ms`, `save_ms`, `total_ms`.
- Events: category `event`. `deadline_at` is the registration deadline; `event_starts_at` is the start (00:00 = all day). No registration deadline → the deadline is the event start. Detail offers an `.ics` from `/api/opportunities/[id]/calendar`.
- Reading (`/api/extract`, `src/lib/read/pipeline.ts`): streams NDJSON steps (opening → reading → checking → done). Page fetch 8s timeout, main text only, max 15,000 chars; links normalised and cached in `link_reads` for 14 days (cached reads don't count). 15 reads per user per day. On a Gemini 429/quota error the post is saved with status `reading` and `read_input`; the cron (`/api/send-reminders`) retries it via `src/lib/read/retry.ts`, 3 attempts in all, then saves it with `needs_review`.
