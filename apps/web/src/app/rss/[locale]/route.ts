import { api, refresh, type PostList } from '@/lib/api';
import { dict, href, HTML_LANG, isLocale } from '@/lib/i18n';

const esc = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: l } = await params;
  if (!isLocale(l)) return new Response(null, { status: 404 });
  await refresh();
  const base = process.env.SITE_URL ?? 'http://localhost:3000', d = dict(l), { items } = await api<PostList>('/posts', l, { kind: 'news', size: 24 });
  const body = items.map((p) => { const u = esc(base + href(l, `/news/${encodeURIComponent(p.slug)}`)); return `<item><title>${esc(p.title)}</title><link>${u}</link><guid>${u}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`; }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(d.uni)}</title><link>${esc(base + href(l, '/'))}</link><description>${esc(d.news)}</description><language>${HTML_LANG[l]}</language>${body}</channel></rss>`, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
