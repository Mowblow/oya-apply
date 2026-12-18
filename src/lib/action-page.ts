import "server-only";

import { tokens as t } from "@/lib/tokens";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Small standalone page for links in emails (no sign-in needed). A GET only shows a button;
 * the change happens on POST, so email link scanners that open links can't trigger it.
 */
export function actionPage(opts: {
  title: string;
  body: string;
  form?: { action: string; token: string; button: string };
  link?: { href: string; label: string };
  status?: number;
}) {
  const form = opts.form
    ? `<form method="post" action="${esc(opts.form.action)}"><input type="hidden" name="token" value="${esc(opts.form.token)}"><button type="submit">${esc(opts.form.button)}</button></form>`
    : "";
  const link = opts.link ? `<a class="quiet" href="${esc(opts.link.href)}">${esc(opts.link.label)}</a>` : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(opts.title)} · Oya Apply</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Nunito:wght@800&display=swap">
<style>
body{margin:0;background:${t.bg};color:${t.ink};font:16px/1.5 'Atkinson Hyperlegible',Arial,sans-serif}
main{max-width:28rem;margin:0 auto;min-height:100dvh;box-sizing:border-box;padding:48px 24px 32px;display:flex;flex-direction:column;gap:16px}
h1{margin:24px 0 0;font:800 30px/1.1 Nunito,Arial,sans-serif;letter-spacing:-.4px}
p{margin:0;font-size:17px;color:${t.muted}}
button,.quiet{display:flex;align-items:center;justify-content:center;height:56px;border-radius:12px;font:700 17px 'Atkinson Hyperlegible',Arial,sans-serif;text-decoration:none;cursor:pointer}
button{width:100%;border:0;background:${t.accent};color:#fff;margin-top:16px}button:hover{background:${t.accentPress}}
.quiet{color:${t.ink};border:1.5px solid ${t.line}}
:focus-visible{outline:3px solid ${t.accent};outline-offset:2px}
</style></head><body><main><img src="/brand/logo.png" alt="Oya Apply" width="120" style="height:auto">
<h1>${esc(opts.title)}</h1><p>${esc(opts.body)}</p>${form}${link}</main></body></html>`;
  return new Response(html, { status: opts.status ?? 200, headers: { "content-type": "text/html; charset=utf-8" } });
}

export async function tokenFrom(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("token");
  if (q) return q;
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("form")) {
    const form = await req.formData().catch(() => null);
    const v = form?.get("token");
    if (typeof v === "string") return v;
  }
  return null;
}
