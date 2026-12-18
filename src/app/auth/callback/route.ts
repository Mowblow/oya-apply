import { NextResponse } from "next/server";
import { DateTime } from "luxon";
import { createClient } from "@/lib/supabase/server";
import { sendTestEmail } from "@/lib/test-email";
import { firstName } from "@/lib/types";

// GET /auth/callback — Google sign-in returns here (via Supabase). Creates the profile on first sign-in.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const tzParam = url.searchParams.get("tz") ?? "";
  const timezone = DateTime.now().setZone(tzParam).isValid && tzParam ? tzParam : "Africa/Lagos";
  if (!code) return NextResponse.redirect(new URL("/?error=signin", url.origin));

  const db = await createClient();
  const { data, error } = await db.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/?error=signin", url.origin));
  const user = data.user;

  const { data: existing } = await db.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (existing) return NextResponse.redirect(new URL("/tracker", url.origin));

  const fullName = (user.user_metadata?.full_name as string) || (user.user_metadata?.name as string) || "";
  const { error: insertError } = await db.from("profiles").insert({
    id: user.id,
    full_name: fullName,
    email: user.email ?? "",
    timezone,
    reminders_enabled: true,
  });
  if (insertError) return NextResponse.redirect(new URL("/?error=profile", url.origin));

  try {
    if (user.email) await sendTestEmail(user.email, firstName(fullName));
  } catch {
    // The setup screen has "Send it again".
  }
  return NextResponse.redirect(new URL("/setup-email", url.origin));
}
