import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import { createClient } from "@/lib/supabase/server";

// GET /auth/callback — Google sign-in and email sign-in links return here.
// Handles both the PKCE ?code= flow and the ?token_hash=&type= email-template flow
// (the latter also works when the link opens in a different browser than the one that asked).
// Creates the profile on first sign-in, then sends new users to onboarding.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const tzParam = url.searchParams.get("tz") ?? "";
  const timezone = tzParam && DateTime.now().setZone(tzParam).isValid ? tzParam : "Africa/Lagos";
  const to = (path: string) => NextResponse.redirect(new URL(path, url.origin));

  const db = await createClient();
  let user = null;
  if (tokenHash && type) {
    const { data, error } = await db.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return to("/?error=link");
    user = data.user;
  } else if (code) {
    const { data, error } = await db.auth.exchangeCodeForSession(code);
    if (error) return to(`/?error=${url.searchParams.get("type") || error.code === "flow_state_not_found" ? "link" : "signin"}`);
    user = data.user;
  } else {
    return to(`/?error=${url.searchParams.get("error_code") === "otp_expired" ? "link" : "signin"}`);
  }
  if (!user) return to("/?error=signin");

  const { data: existing } = await db.from("profiles").select("onboarded").eq("id", user.id).maybeSingle();
  if (existing) return to(existing.onboarded ? "/tracker" : "/onboarding");

  const meta = user.user_metadata ?? {};
  const fullName = (meta.full_name as string) || (meta.name as string) || "";
  const first = (meta.given_name as string) || fullName.split(/\s+/)[0] || "";
  const { error: insertError } = await db.from("profiles").insert({
    id: user.id,
    full_name: fullName,
    first_name: first,
    email: user.email ?? "",
    timezone,
    reminders_enabled: true,
    onboarded: false,
  });
  if (insertError) return to("/?error=profile");
  return to("/onboarding");
}
