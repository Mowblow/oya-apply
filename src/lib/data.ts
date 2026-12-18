import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { OpportunityRow, ProfileRow } from "@/lib/types";

/** Signed-in user's client and profile for server components; redirects to Welcome if signed out. */
export async function getSession(opts: { allowNotOnboarded?: boolean } = {}) {
  // Request-time only: Supabase's auth reads the clock (Date.now), which Next 16 doesn't
  // allow while prerendering or runtime-prefetching.
  await connection();
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/");
  const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).maybeSingle<ProfileRow>();
  if (!profile) redirect("/?error=profile");
  if (!profile.onboarded && !opts.allowNotOnboarded) redirect("/onboarding");
  return { db, user, profile };
}

export async function listOpportunities(statuses: string[]) {
  const { db, profile } = await getSession();
  const { data } = await db
    .from("opportunities")
    .select("*")
    .in("status", statuses)
    .order("deadline_at", { ascending: true, nullsFirst: false });
  return { profile, opportunities: (data ?? []) as OpportunityRow[] };
}
