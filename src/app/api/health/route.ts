// Reports which env vars are present (true/false only — never the values).
export async function GET() {
  const names = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GEMINI_API_KEY",
    "GMAIL_USER",
    "GMAIL_APP_PASSWORD",
    "CRON_SECRET",
    "APP_URL",
  ] as const;
  const env = Object.fromEntries(names.map((n) => [n, Boolean(process.env[n])]));
  const ok = Object.values(env).every(Boolean);
  return Response.json({ ok, env }, { status: ok ? 200 : 500 });
}
