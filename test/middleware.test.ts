// Middleware (2026-11-30 IA refactor): the bare hub paths must 308-redirect to
// the locale-prefixed route using the SAME qv_locale cookie rule as "/".
// Pure-function tests on the exported map + helper, plus a source-level guard
// that the handler wires them (the handler itself needs the Next runtime).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LOCALE_HUBS, preferredLocale } from '../src/middleware';

const HUBS = ['/insights', '/solutions', '/mind', '/leadership', '/explore'];
const read = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p), 'utf8');

test('middleware: legacy list covers the 5 bare hub paths', () => {
  assert.deepEqual(Object.keys(LOCALE_HUBS).sort(), [...HUBS].sort());
  for (const h of HUBS) assert.equal(LOCALE_HUBS[h], h);
});

test('middleware: hub targets follow the qv_locale cookie rule (EN default, FA only when chosen)', () => {
  assert.equal(preferredLocale(undefined), 'en');
  assert.equal(preferredLocale('en'), 'en');
  assert.equal(preferredLocale('fa'), 'fa');
  assert.equal(preferredLocale('de'), 'en');
  for (const h of HUBS) {
    assert.equal(`/${preferredLocale(undefined)}${LOCALE_HUBS[h]}`, `/en${h}`);
    assert.equal(`/${preferredLocale('fa')}${LOCALE_HUBS[h]}`, `/fa${h}`);
  }
});

test('middleware: handler wires the hub map with a 308 and keeps the origin logic intact', () => {
  const src = read('src/middleware.ts');
  assert.match(src, /const hub = LOCALE_HUBS\[pathname\]/);
  assert.match(src, /redirectTo\([^\n]*preferredLocale\(req\.cookies\.get\(LOCALE_COOKIE\)\?\.value\)[^\n]*\$\{hub\}`, 308\)/);
  assert.match(src, /const locale = preferredLocale\(remembered\);/);
  assert.match(src, /redirectTo\(`\/\$\{locale\}`, 307\)/);
  assert.match(src, /QV_PREVIEW_ORIGIN === '1'/);
  assert.match(src, /SITE\.canonicalUrl/);
  assert.match(src, /redirectTo\(legacy, 308\)/);
});

test('middleware: a locale URL is remembered only on real navigations, never on router prefetches', () => {
  // Production 2026-11-30: prefetching the FA alternate (/fa/mind?_rsc=…) flipped an EN
  // visitor's qv_locale cookie to fa; the next bare hub then opened in Persian.
  const src = read('src/middleware.ts');
  assert.match(src, /req\.headers\.get\('next-router-prefetch'\) === '1'/);
  assert.match(src, /req\.headers\.get\('rsc'\) === '1'/);
  assert.match(src, /secFetchDest !== null && secFetchDest !== 'document'/);
  const guard = src.indexOf("req.headers.get('next-router-prefetch') === '1'");
  const write = src.indexOf('res.cookies.set(LOCALE_COOKIE, seg');
  assert.ok(guard > 0 && write > guard, 'guard must precede the cookie write');
  assert.match(src, /if \(!isPrefetch\) \{\s*res\.cookies\.set\(LOCALE_COOKIE, seg/);
});

test('middleware: the branded-404 rewrite targets the public origin, never the internal bind origin', () => {
  // Production 2026-12-16: cloning the request URL absolutized the rewrite target to
  // https://localhost:3000 behind nginx (next start -H 127.0.0.1 + X-Forwarded-Proto: https), so
  // Next proxied the rewrite over TLS to an HTTP server, hit EPROTO and answered 500 for every
  // unknown bare path. The target must be built on `base` (canonical in production, the request
  // origin in dev and under QV_PREVIEW_ORIGIN) and must keep the query string.
  const src = read('src/middleware.ts');
  const at = src.indexOf('Unknown bare paths');
  assert.ok(at > 0, 'the branded-404 block must exist');
  const region = src.slice(at);
  const from = region.indexOf('const url = new URL(');
  assert.ok(from > 0, 'the rewrite target must be built with new URL()');
  const stmt = region.slice(from, region.indexOf(';', from) + 1).replace(/\s+/g, ' ').trim();
  assert.equal(stmt, "const url = new URL(`/${preferredLocale(req.cookies.get(LOCALE_COOKIE)?.value)}${pathname}${search}`, base);");
  assert.ok(!/req\.nextUrl\.clone\(\)/.test(region), 'the request-URL clone must not come back');
  assert.match(region, /NextResponse\.rewrite\(url\)/);
});
