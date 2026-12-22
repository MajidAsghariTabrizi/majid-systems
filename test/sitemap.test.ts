// Sitemap (2026-11-30 IA refactor): the core localized pages must be listed in
// BOTH locales, each URL carrying reciprocal EN/FA/x-default alternates; the
// leadership pathway must exist for EN and FA; and every pre-existing entry
// (books, insights, shared tree, work, notes, solutions) must stay in place.
import test from 'node:test';
import { SERVICE_PILLARS } from '../src/content/service-pillars';
import assert from 'node:assert/strict';
import sitemap from '../src/app/sitemap';
import { SITE } from '../src/content/shared';

const BASE = SITE.canonicalUrl;
const CORE = ['', '/explore', '/services', '/system', '/lab', '/method', '/proof', '/about', '/contact', '/privacy', '/mind', '/mind/flows', '/insights/enterprise-ai-stack', '/insights/books'];

test('sitemap: the 14 core localized pages are listed in EN and FA with reciprocal alternates', () => {
  const byUrl = new Map(sitemap().map((e) => [e.url, e]));
  for (const p of CORE) {
    for (const locale of ['en', 'fa'] as const) {
      const url = `${BASE}/${locale}${p}`;
      const entry = byUrl.get(url);
      assert.ok(entry, `missing ${url}`);
      const languages = (entry.alternates?.languages ?? {}) as Record<string, string>;
      assert.equal(languages.en, `${BASE}/en${p}`, `${url}: en alternate`);
      assert.equal(languages.fa, `${BASE}/fa${p}`, `${url}: fa alternate`);
      assert.equal(languages['x-default'], `${BASE}/en${p}`, `${url}: x-default`);
    }
  }
});

test('sitemap: the three pillar pages are listed in EN and FA with reciprocal alternates', () => {
  const byUrl = new Map(sitemap().map((e) => [e.url, e]));
  for (const p of SERVICE_PILLARS) {
    for (const locale of ['en', 'fa'] as const) {
      const url = `${BASE}/${locale}${p.href}`;
      const entry = byUrl.get(url);
      assert.ok(entry, `missing ${url}`);
      const languages = (entry.alternates?.languages ?? {}) as Record<string, string>;
      assert.equal(languages.en, `${BASE}/en${p.href}`, `${url}: en alternate`);
      assert.equal(languages.fa, `${BASE}/fa${p.href}`, `${url}: fa alternate`);
      assert.equal(languages['x-default'], `${BASE}/en${p.href}`, `${url}: x-default`);
    }
  }
});

test('sitemap: leadership pathway listed for /en/leadership and /fa/leadership', () => {
  const urls = new Set(sitemap().map((e) => e.url));
  assert.ok(urls.has(`${BASE}/en/leadership`));
  assert.ok(urls.has(`${BASE}/fa/leadership`));
});

test('sitemap: the two public-repository studies are listed next to the four case studies (Stage 5)', () => {
  const urls = new Set(sitemap().map((e) => e.url));
  for (const u of ['/work/bandpass', '/work/credence', '/work/phoenix', '/work/smart-trader', '/work/free-best-router', '/work/universal-engineering-agent']) {
    assert.ok(urls.has(`${BASE}${u}`), `missing ${u}`);
  }
});

test('sitemap: the repository-study loop emits the third study without a sitemap edit (2026-12-22)', () => {
  const entry = sitemap().find((e) => e.url === `${BASE}/work/dsh-workbench-context`);
  assert.ok(entry, 'missing /work/dsh-workbench-context');
  assert.equal(entry!.priority, 0.85);
  assert.equal(entry!.lastModified?.toISOString().slice(0, 10), '2026-12-22');
});

test('sitemap: pre-existing entries are preserved', () => {
  const urls = new Set(sitemap().map((e) => e.url));
  const kept = ['/en', '/journey', '/profile', '/work', '/notes', '/engineering', '/open-source', '/resume', '/en/solutions', '/fa/solutions', '/en/insights', '/fa/insights', '/en/insights/books', '/fa/insights/methodology'];
  for (const u of kept) assert.ok(urls.has(`${BASE}${u}`), `missing ${u}`);
});