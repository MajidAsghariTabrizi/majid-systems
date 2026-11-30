// Routes (2026-11-30 IA refactor): crawlability of the operator console, the
// shared builder tree's analytics/JSON-LD wiring, breadcrumbs, locale-gateway
// links on shared pages and the locale switcher's query/hash preservation.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import robots from '../src/app/robots';

const read = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p), 'utf8');

test('robots.txt disallows the admin console and its API (pre-existing rules untouched)', () => {
  const rule = robots().rules.find((r) => !Array.isArray(r) && r.userAgent === '*');
  if (!rule || Array.isArray(rule)) throw new Error('robots: wildcard rule missing');
  const disallow = rule.disallow ?? [];
  const list = Array.isArray(disallow) ? disallow : [disallow];
  assert.ok(list.includes('/admin/requests'));
  assert.ok(list.includes('/api/admin/requests'));
  assert.ok(list.includes('/api/lead'));
});

test('admin/requests: noindex + no canonical live in a server layout (the page is a client component)', () => {
  const layout = read('src/app/(shared)/admin/requests/layout.tsx');
  assert.match(layout, /robots: \{ index: false, follow: false \}/);
  assert.match(layout, /canonical: null/);
  assert.doesNotMatch(read('src/app/(shared)/admin/requests/page.tsx'), /export const metadata/);
});

test('shared layout: analytics + Organization JSON-LD wired like the locale layout, lang=en kept', () => {
  const layout = read('src/app/(shared)/layout.tsx');
  assert.match(layout, /<html lang="en" dir="ltr">/);
  assert.match(layout, /import \{ QuantiviqJsonLd \} from '@\/components\/JsonLd';/);
  assert.match(layout, /import \{ AnalyticsScript \} from '@\/components\/AnalyticsScript';/);
  assert.match(layout, /<QuantiviqJsonLd \/>/);
  assert.match(layout, /<AnalyticsScript page="site" \/>/);
});

test('shared pages link Home and Contact through the locale gateway', () => {
  assert.match(read('src/app/(shared)/not-found.tsx'), /<Link href="\/en" className="btn btn-primary">/);
  const profile = read('src/app/(shared)/profile/page.tsx');
  assert.match(profile, /<Link href="\/en">/);
  assert.match(profile, /<Link href="\/en\/contact" className="btn btn-primary">/);
  assert.doesNotMatch(profile, /href="\/contact"/);
});

test('breadcrumbs: reusable component reuses .ins-breadcrumb and renders on /work/[slug] and /notes/[slug]', () => {
  const cmp = read('src/components/Breadcrumbs.tsx');
  assert.match(cmp, /className="ins-breadcrumb"/);
  assert.match(cmp, /aria-current="page"/);
  const work = read('src/app/(shared)/work/[slug]/page.tsx');
  assert.match(work, /<Breadcrumbs/);
  assert.match(work, /label: 'Home', href: '\/en'/);
  assert.match(work, /label: 'Evidence', href: '\/en\/proof'/);
  assert.match(work, /label: 'Built systems', href: '\/work'/);
  const notes = read('src/app/(shared)/notes/[slug]/page.tsx');
  assert.match(notes, /<Breadcrumbs/);
  assert.match(notes, /label: 'Knowledge', href: '\/en\/insights'/);
  assert.match(notes, /label: 'Field notes', href: '\/notes'/);
});

test('LocaleSwitcher keeps query string and hash when falling back to the locale home', () => {
  const src = read('src/components/LocaleSwitcher.tsx');
  assert.match(src, /window\.location\.search/);
  assert.match(src, /window\.location\.hash/);
  assert.match(src, /router\.push\(nextPath \+ qs \+ hash\)/);
});

test('explore: one scenario picker, allowlisted events and bilingual continuation links', () => {
  const wrapper = read('src/components/explore/ExploreExperience.tsx');
  assert.match(wrapper, /hideSignalPicker/);
  assert.match(wrapper, /qEvent\('simulator_lens', \{ lens: r\.id, locale \}\)/);
  assert.match(wrapper, /qEvent\('simulator_complete', \{ scenario: s, locale \}\)/);
  assert.match(wrapper, /qEvent\('source_open', \{ category: 'simulator-evidence', sid: layer\.id \}\)/);
  assert.match(wrapper, /trackMindContextEntry\('scenario', signal, 'simulator'\)/);
  assert.match(wrapper, /Ask Quantiviq Mind about this scenario/);
  assert.match(wrapper, /از دستیار هوشمند دربارهٔ این سناریو بپرسید/);
  assert.match(wrapper, /Explore the related business area/);
  assert.match(wrapper, /حوزه کسب‌وکار مرتبط را بررسی کنید/);
  const engine = read('src/components/OrgSimulator.tsx');
  assert.match(engine, /\{hideSignalPicker \? null : \(/);
});

test('leadership: contact intent events on email and LinkedIn, no solution-request CTA', () => {
  const page = read('src/app/[locale]/leadership/page.tsx');
  assert.match(page, /channel="email"/);
  assert.match(page, /channel="linkedin"/);
  assert.doesNotMatch(page, /contact\?intent=solution_request/);
  const link = read('src/app/[locale]/leadership/LeadershipContactLink.tsx');
  assert.match(link, /qEvent\('leadership_contact_intent', \{ locale, channel \}\)/);
});