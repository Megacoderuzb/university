import { NextResponse, type NextRequest } from 'next/server';

const PREFIXED = /^\/(ru|en|cn)(?=\/|$)/;

/** O'zbekcha sahifalar eski saytdagidek prefikssiz ochiladi: /universitet-haqida → ichkarida /uz/universitet-haqida */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/uz(\/|$)/.test(pathname)) {
    const u = req.nextUrl.clone();
    u.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(u, 308);
  }
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV === 'development';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://uzswlu.uz https://hemis.uzswlu.uz",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws:' : ''}`,
    // uzswlu.uz: hujjatlar sahifaning o'zida o'qiladi (components/doc-shelf.tsx)
    "frame-src 'self' https://uzswlu.uz https://www.youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('x-path', pathname.replace(PREFIXED, '') || '/');
  headers.set('content-security-policy', csp);

  const bare = PREFIXED.test(pathname) || /^\/admin(\/|$)/.test(pathname);
  const u = req.nextUrl.clone();
  if (!bare) u.pathname = '/uz' + (pathname === '/' ? '' : pathname);
  const res = bare ? NextResponse.next({ request: { headers } }) : NextResponse.rewrite(u, { request: { headers } });
  res.headers.set('content-security-policy', csp);
  return res;
}

export const config = { matcher: ['/((?!api/|uploads/|_next/|sitemap.xml|robots.txt|rss/|\\.well-known/|.*\\.(?:png|svg|ico|webp|webmanifest|woff2)$).*)'] };
