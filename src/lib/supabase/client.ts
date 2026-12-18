"use client";

import { createBrowserClient } from "@supabase/ssr";

// Browser client: uses only the public URL and anon key. Row Level Security protects the data.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
