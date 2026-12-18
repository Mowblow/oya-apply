import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/lib/types";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export function errorJson(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return Response.json({ error: message, ...extra }, { status });
}

/** The signed-in user's Supabase client, user and profile, or a 401 response. */
export async function requireUser() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return { error: errorJson("Please sign in again.", 401) } as const;
  const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).maybeSingle<ProfileRow>();
  return { db, user, profile, timezone: profile?.timezone || "Africa/Lagos" } as const;
}
