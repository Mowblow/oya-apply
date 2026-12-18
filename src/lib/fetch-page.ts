import "server-only";

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

function isPrivate(ip: string) {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v === "::";
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

export const PAGE_TIMEOUT_MS = 8_000;
export const PAGE_MAX_CHARS = 15_000;

export type PageResult =
  | { ok: true; text: string; ms: number }
  | { ok: false; reason: "invalid" | "blocked" | "timeout" | "http" | "type" | "short"; ms: number };

/** Keep the main content: <main>/<article> if present, else <body> minus nav, header, footer, aside, forms. */
export function htmlToMainText(html: string) {
  const pick = (tag: string) => {
    const m = html.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
    return m && m[1].replace(/<[^>]+>/g, "").trim().length > 400 ? m[1] : null;
  };
  let part = pick("main") ?? pick("article") ?? html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  part = part
    .replace(/<(script|style|noscript|svg|template|nav|header|footer|aside|form|iframe|button|select)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const text = part
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr|section|article|ul|ol|table)>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&#8217;/g, "’")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return ((title ? `${title}\n\n` : "") + text).slice(0, PAGE_MAX_CHARS);
}

/** Normalise a link for caching: https, no hash, no tracking parameters. */
export function normaliseUrl(rawUrl: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : `https://${rawUrl.trim()}`);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    url.hash = "";
    for (const k of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|igshid|mc_|ref$|si$)/i.test(k)) url.searchParams.delete(k);
    }
    return url.toString();
  } catch {
    return null;
  }
}

/** Fetch a public web page (8s limit) and return its main text, max 15,000 characters. */
export async function fetchPageText(rawUrl: string): Promise<PageResult> {
  const started = Date.now();
  const ms = () => Date.now() - started;
  const norm = normaliseUrl(rawUrl);
  if (!norm) return { ok: false, reason: "invalid", ms: ms() };
  const url = new URL(norm);
  // Don't let the server be pointed at internal addresses.
  try {
    const host = url.hostname.replace(/^\[|\]$/g, "");
    const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => isPrivate(a.address))) return { ok: false, reason: "blocked", ms: ms() };
  } catch {
    return { ok: false, reason: "invalid", ms: ms() };
  }

  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      headers: { "user-agent": "Mozilla/5.0 (compatible; OyaApplyBot/1.0)", accept: "text/html,text/plain" },
    });
    if (!res.ok) return { ok: false, reason: "http", ms: ms() };
    const type = res.headers.get("content-type") ?? "";
    if (!/text\/html|text\/plain|application\/xhtml/.test(type)) return { ok: false, reason: "type", ms: ms() };
    const body = (await res.text()).slice(0, 3_000_000);
    const text = type.includes("text/plain") ? body.slice(0, PAGE_MAX_CHARS) : htmlToMainText(body);
    if (text.length < 300) return { ok: false, reason: "short", ms: ms() };
    return { ok: true, text, ms: ms() };
  } catch (e) {
    const timeout = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    return { ok: false, reason: timeout ? "timeout" : "http", ms: ms() };
  }
}
