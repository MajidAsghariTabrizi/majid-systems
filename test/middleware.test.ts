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