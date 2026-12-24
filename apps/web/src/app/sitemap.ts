import type { MetadataRoute } from 'next';
import { api } from '@/lib/api';
import { href, HTML_LANG, LOCALES } from '@/lib/i18n';

export const dynamic = 'force-dynamic';
type U = { slug: string; at?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? 'http://localhost:3000';
  const u = await api<{ pages: U[]; posts: U[]; faculties: U[]; chairs: U[] }>('/urls', 'uz');
  const fixed = ['/', '/yangiliklar', '/dasturlar', '/fakultetlar-va-kafedralar', '/staff', '/brm', '/aloqa', '/murojaat', '/ochiq-malumotlar', '/sayt-xaritasi', '/maxfiylik'].map((path) => ({ path, at: undefined as string | undefined }));
  const all = [...fixed, ...u.pages.map((x) => ({ path: `/${x.slug}`, at: x.at })), ...u.faculties.map((x) => ({ path: `/faculty/${x.slug}`, at: x.at })), ...u.chairs.map((x) => ({ path: `/chair/${x.slug}`, at: x.at })), ...u.posts.map((x) => ({ path: `/news/${x.slug}`, at: x.at }))];
  return all.map(({ path, at }) => ({ url: base + path, lastModified: at, alternates: { languages: Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], base + href(l, path)])) } }));
}
