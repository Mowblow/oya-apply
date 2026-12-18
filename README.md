# Oya Apply

Mobile-first PWA built with Next.js, Supabase, Gemini and Gmail SMTP. See `CLAUDE.md` for the stack and rules.

## Local dev
```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```

## Database
Paste `supabase/schema.sql` into the Supabase SQL editor and run it.

## Check configuration
`GET /api/health` shows which environment variables are set.
