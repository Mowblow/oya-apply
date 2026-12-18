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
- **Gemini** via `@google/genai` (`src/lib/gemini.ts`), `GEMINI_API_KEY`. Called **only from server route handlers**.
- **Email** via Nodemailer + Gmail SMTP (`src/lib/mailer.ts`), `GMAIL_USER` / `GMAIL_APP_PASSWORD`.
- Every `/api/...` endpoint is a Next.js route handler: `src/app/api/<name>/route.ts`.
- **Scheduling**: an external cron calls `/api/send-reminders`. That route must reject any request without `Authorization: Bearer ${CRON_SECRET}`.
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
| accent | `#246eb9` | `bg-accent` | primary buttons, focus ring |
| accent-press | `#1b5590` | `hover:bg-accent-press` | primary hover/press |
| urgent | `#f06543` | `bg-urgent` | deadline within a week |
| check | `#f5ee9e` | `bg-check` | "we guessed this, confirm it" highlight |
| done / done-bg | `#2b6e26` / `#e2f4e0` | `text-done` / `bg-done-bg` | applied, matches |
| swoosh | `#4cb944` | `stroke-swoosh` | brand underline (`<Swoosh>`) |

- **Type:** Atkinson Hyperlegible 400/700 for body (`font-sans`, 16px base); Nunito 800 for headings and numbers (`font-display`). Page H1 30px/1.1, tracking -0.4px; section H2 19px.
- **Radii:** cards/sheets `rounded-card` (20px), controls `rounded-xl` (12px), countdown tiles `rounded-lg` (8px).
- **Controls:** primary button 56px tall (`primaryButton` in `src/components/ui/styles.ts`), inputs 52px, every touch target ≥44px. Focus: 3px accent outline, 2px offset.
- **Layout:** single column, `max-w-md`, 16px side padding (24px on onboarding). Use `<Screen>`, `<BackLink>`, `<DeadlineTile>`, `<OpportunityGroup>`, `<BottomNav>` for new screens.
- Use tokens through Tailwind utilities, never raw hex in components (HTML emails use `src/lib/tokens.ts`).

## Screens (static, sample data in `src/lib/sample-data.ts`)
`/` welcome · `/setup-email` · `/tracker` · `/applied` · `/add` · `/add/confirm` · `/share` (share-target landing) · `/opportunities/[id]` · `/preview/email` (reminder email from `src/emails/reminder.ts`).
