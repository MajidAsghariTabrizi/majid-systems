import { NextResponse, type NextRequest } from 'next/server';

import { SITE } from '@/content/shared';
import { ROOT_LEVEL } from '@/lib/root-level';

/**
 * Locale routing rules (EN default, NO auto-detection):
 * - `/`            → 307 to /en (or /fa if the visitor explicitly chose FA before)
 * - `/en/...|/fa/...` → served; a qv_locale cookie remembers the last explicit locale
 * - legacy moved pages (/about, /contact, ...) → 308 to their /en equivalents
 * - bare hub paths (/insights, /solutions, /mind, /leadership, /explore) → 308 to the
 *   locale-prefixed route (same cookie rule as /)
 * - shared deep pages (/journey, /profile, /work, ...) and /api → untouched
 * - any other bare path (no file extension) → rewritten into /en|/fa so it reaches the
 *   branded, localized 404 with a real 404 status (2026-12-16)
 */

const LOCALES = new Set(['en', 'fa']);
const LOCALE_COOKIE = 'qv_locale';
const YEAR = 60 * 60 * 24 * 365;

/** Legacy root pages that moved under /en (permanent). */
const LEGACY: Record<string, string> = {
  '/about': '/en/about',
  '/contact': '/en/contact',
  '/services': '/en/services',
  '/method': '/en/method',
  '/system': '/en/system',
  '/lab': '/en/lab',
  '/proof': '/en/proof',
  '/privacy': '/en/privacy',
};

/**
 * Hub pages that exist only under a locale prefix (/en/... | /fa/...). The bare path
 * 308-redirects to the visitor's locale using the SAME qv_locale cookie rule as
 * "/" (EN default; FA only when explicitly chosen). The query string is preserved.
 * Exported so tests can verify the list without running the middleware.
 */
export const LOCALE_HUBS: Record<string, string> = {
  '/insights': '/insights',
  '/solutions': '/solutions',
  '/mind': '/mind',
  '/leadership': '/leadership',
  '/explore': '/explore',
};

/** The locale a bare path resolves to — the root gateway's rule, shared by the hub redirects. */
export function preferredLocale(remembered: string | undefined): 'en' | 'fa' {
  return remembered === 'fa' ? 'fa' : 'en';
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Redirects MUST use the canonical public origin. Behind nginx, Next 14.2
  // `next start` ignores the forwarded Host header when it absolutizes
  // middleware redirect targets: `new URL(req.url)` inherits the server's
  // INTERNAL bind origin (`next start -H 127.0.0.1` advertises
  // `localhost:3000`), which leaked to the public as
  // https://localhost:3000/... (ERR_CONNECTION_REFUSED). Next's middleware
  // runtime rejects relative Location headers (Invalid URL), so the redirect
  // target is built explicitly from the canonical public origin instead.
  // (Development keeps req.url so local dev stays local.)
  // Isolated preview opt-in (QV_PREVIEW_ORIGIN=1): keep redirect targets on the
  // request's own origin (Host / X-Forwarded-* headers) so a production build
  // served from another host never bounces to the public site. Unset = unchanged.
  const forwardedHost = req.headers.get('x-forwarded-host');
  const host = forwardedHost || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || (req.nextUrl.protocol || 'http:');
  const requestOrigin =
    process.env.QV_PREVIEW_ORIGIN === '1' && host
      ? new URL(proto.replace(/:$/, '') + '://' + host).origin
      : process.env.NODE_ENV === 'production'
        ? SITE.canonicalUrl
        : new URL(req.url).origin;
  const base = requestOrigin;

  function redirectTo(path: string, status: 307 | 308): NextResponse {
    return NextResponse.redirect(new URL(path + search, base), status);
  }

  // trailing slash → canonical single slash
  if (pathname !== '/' && pathname.endsWith('/')) {
    return redirectTo(pathname.replace(/\/+$/, ''), 308);
  }

  const seg = pathname.split('/')[1] ?? '';

  if (LOCALES.has(seg)) {
    const res = NextResponse.next();
    // A direct visit to an explicit locale URL IS an explicit choice — remember it
    // so the root gateway can honor it later. URLs always take precedence anyway.
    // Exception: prefetches and RSC data fetches are not visits. Without this guard,
    // prefetching the FA alternate of a page (/fa/mind?_rsc=…) flipped an EN visitor's
    // cookie to fa, and the next un-prefixed hub (/leadership, /explore…) opened in
    // Persian (observed on production 2026-11-30). Browsers mark document navigations
    // with Sec-Fetch-Dest: document; fetches carry 'empty'. Non-browser clients send no
    // Sec-Fetch-Dest and keep the old behaviour. In-app locale changes go through the
    // LocaleSwitcher, which sets the cookie itself, so no navigation path loses memory.
    const secFetchDest = req.headers.get('sec-fetch-dest');
    const isPrefetch =
      req.headers.get('next-router-prefetch') === '1' ||
      req.headers.get('rsc') === '1' ||
      (secFetchDest !== null && secFetchDest !== 'document');
    if (!isPrefetch) {
      res.cookies.set(LOCALE_COOKIE, seg, {
        path: '/',
        maxAge: YEAR,
        sameSite: 'lax',
      });
    }
    return res;
  }

  if (pathname === '/') {
    // English default. The ONLY input besides the URL is the explicit cookie —
    // never Accept-Language, never IP/geolocation.
    const remembered = req.cookies.get(LOCALE_COOKIE)?.value;
    const locale = preferredLocale(remembered);
    return redirectTo(`/${locale}`, 307);
  }

  const hub = LOCALE_HUBS[pathname];
  if (hub) {
    // e.g. /solutions?domain=cx → /fa/solutions?domain=cx when FA was explicitly chosen
    return redirectTo(`/${preferredLocale(req.cookies.get(LOCALE_COOKIE)?.value)}${hub}`, 308);
  }

  const legacy = LEGACY[pathname];
  if (legacy) {
    // e.g. /contact?intent=diagnostic → /en/contact?intent=diagnostic
    return redirectTo(legacy, 308);
  }

  // Unknown bare paths (2026-12-16): render inside the locale tree so the visitor gets the
  // branded, localized 404 instead of Next's default page. Rewritten, not redirected: the
  // address bar keeps the requested URL and the response stays a real 404. Paths that are
  // root-level routes (ROOT_LEVEL) or look like files are left exactly as before.
  if (!ROOT_LEVEL.has(pathname.split('/')[1] ?? '') && !/\.[a-z0-9]+$/i.test(pathname)) {
    // Target built on `base` (canonical public origin in production), NOT on a clone of the request URL:
    // behind nginx, `next start -H 127.0.0.1` absolutizes the request URL to the internal bind
    // origin (https://localhost:3000 once X-Forwarded-Proto is https), so the cloned target was a
    // cross-origin rewrite to an HTTP server over TLS. Next tried to proxy it, hit EPROTO, and
    // production answered 500 for every unknown bare path (live verification, 2026-12-16).
    // Same-origin on `base` keeps the rewrite inside the app and still returns a real 404.
    const url = new URL(`/${preferredLocale(req.cookies.get(LOCALE_COOKIE)?.value)}${pathname}${search}`, base);
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals and any file with an extension (assets, images, icons).
  matcher: ['/((?!_next/static|_next/image|.*\\..*).*)'],
};
