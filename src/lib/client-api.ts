// Small fetch helper for client components. Returns { data } or { error }.
export async function api<T = Record<string, unknown>>(
  url: string,
  init: { method?: string; body?: unknown } = {},
): Promise<{ data?: T; error?: string; status: number; extra?: Record<string, unknown> }> {
  try {
    const res = await fetch(url, {
      method: init.method ?? (init.body ? "POST" : "GET"),
      headers: init.body ? { "content-type": "application/json" } : undefined,
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { error: json.error ?? "Something went wrong. Please try again.", status: res.status, extra: json };
    return { data: json as T, status: res.status };
  } catch {
    return { error: "You seem to be offline. Check your connection and try again.", status: 0 };
  }
}

export const DRAFT_KEY = "oya:draft";
