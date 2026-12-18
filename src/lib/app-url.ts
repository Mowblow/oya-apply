import "server-only";

/** Public origin for links in emails, e.g. https://oya-apply.vercel.app (no trailing slash). */
export function appUrl(fallbackOrigin?: string) {
  const url = process.env.APP_URL || fallbackOrigin || "";
  return url.replace(/\/+$/, "");
}
