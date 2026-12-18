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
> **TODO — not yet supplied.** The tokens in `src/app/globals.css` are placeholders.
> Replace this section and the `:root` / `@theme` block there when the real tokens are given.

- Colors: `--background` `#ffffff`, `--foreground` `#111827` (placeholder)
- Brand / theme color: `#111827` (placeholder; also in `manifest.ts` and `layout.tsx` viewport)
- Font: Geist Sans / Geist Mono
- Use tokens through Tailwind utilities (`bg-background`, `text-foreground`), never raw hex in components.
