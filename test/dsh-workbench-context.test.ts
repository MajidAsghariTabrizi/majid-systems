// DSH Workbench Context (/work/dsh-workbench-context, 2026-12-22).
// Every quotation on the page is checked against the pinned README copy in
// docs/repositioning/raw/stage5-readme-dsh-workbench-context.md, whose git blob sha is asserted
// to equal the study's readmeSha. Benchmark figures the guard test bans stay banned, the case
// data stays six pinned cases, the demo stays a recorded fixture and the analytics names stay
// inside the site's allowlist.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { REPOSITORY_STUDIES, REPOSITORY_STUDY_BY_SLUG } from '../src/content/open-source-projects';
import { EVIDENCE } from '../src/content/model';
import {
  DSH_BUDGETS,
  DSH_CASE_DISCLAIMER,
  DSH_CASE_STUDIES,
  DSH_FAQ,
  DSH_PAGE_LIMITS,
  DSH_STUDY_META,
  DSH_STUDY_SLUG,
} from '../src/content/dsh-workbench-context-cases';
import {
  DEMO_COMPARE_COMMANDS,
  DEMO_FIXTURE,
  DEMO_INSTALL_COMMANDS,
  DEMO_STRINGS,
} from '../src/content/dsh-workbench-context-demo';

const readmePath = 'docs/repositioning/raw/stage5-readme-dsh-workbench-context.md';
const readBuf = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p));
const read = (p: string) => readBuf(p).toString('utf8');

/** Markdown emphasis, code ticks, links and typographic apostrophes normalised away. */
const normalize = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/[\u2019\u2018]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const STUDY = REPOSITORY_STUDY_BY_SLUG[DSH_STUDY_SLUG];

test('dsh: the study is registered as a released, publicly verified MIT repository', () => {
  assert.ok(STUDY, 'repository study missing');
  assert.equal(STUDY!.lifecycle, 'released');
  assert.equal(STUDY!.verification, 'PUBLICLY_VERIFIED');
  assert.equal(STUDY!.license, 'MIT');
  assert.equal(STUDY!.version, 'v0.1.0');
  assert.equal(STUDY!.releasedOn, '2026-12-22');
  assert.equal(STUDY!.verifiedOn, '2026-12-22');
  assert.equal(STUDY!.steps.length, 7);
  assert.ok(STUDY!.status.length > 0 && STUDY!.limitations.length > 0 && STUDY!.notClaimed.length > 0);
  assert.ok(STUDY!.links.some((l) => l.href.includes('docs/install.md')));
  assert.ok(STUDY!.links.some((l) => l.href.includes('docs/field-notes.md')));
  // The README the quotes came from is committed next to the other stage-5 raw READMEs.
  assert.ok(fs.existsSync(path.resolve(process.cwd(), readmePath)), readmePath);
});

test('dsh: the pinned README copy is the blob the study cites (git hash-object)', () => {
  // CRLF is normalised first: the committed blob is LF (core.autocrlf rewrites the working
  // copy on Windows), so the hash below is the repository blob, not the checkout layout.
  const buf = Buffer.from(read(readmePath).replace(/\r\n/g, '\n'), 'utf8');
  const blob = crypto.createHash('sha1').update(`blob ${buf.length}\u0000`).update(buf).digest('hex');
  assert.equal(blob, STUDY!.readmeSha);
  assert.match(STUDY!.readmeSha, /^[0-9a-f]{40}$/);
});

test('dsh: every quotation on the study and in the FAQ is the README at that sha, verbatim', () => {
  const doc = normalize(read(readmePath));
  const quoted: [string, string][] = [
    ['readmeQuote', STUDY!.readmeQuote],
    ['tagline', STUDY!.tagline],
    ...STUDY!.steps.map((s, i) => [`steps[${i}]`, s.detail] as [string, string]),
    ['limitations[0]', STUDY!.limitations[0]],
    ['limitations[1]', STUDY!.limitations[1]],
    ['limitations[2]', STUDY!.limitations[2]],
    ['status[1]', STUDY!.status[1]],
    ...DSH_FAQ.flatMap((f, i) => [
      [`faq[${i}].question`, f.question] as [string, string],
      [`faq[${i}].answer`, f.answer] as [string, string],
    ]),
  ];
  for (const [where, text] of quoted) {
    assert.ok(doc.includes(normalize(text)), `not verbatim README text — ${where}: ${text.slice(0, 80)}`);
  }
  // The measured block the status bullet cites, as the README prints it.
  assert.ok(doc.includes('gates gold 30/30 · broken 30/30 · unseen 12/12 · caps 150/150'));
  assert.ok(STUDY!.status.join(' ').includes('gates gold 30/30 · broken 30/30 · unseen 12/12 · caps 150/150'));
});

test('dsh: no banned benchmark figure and no user claim leaks into the new content', () => {
  const blob = JSON.stringify({
    study: STUDY,
    cases: DSH_CASE_STUDIES,
    faq: DSH_FAQ,
    demo: { DEMO_FIXTURE, DEMO_STRINGS, DEMO_COMPARE_COMMANDS, DEMO_INSTALL_COMMANDS },
    meta: DSH_STUDY_META,
    limits: DSH_PAGE_LIMITS,
  });
  for (const n of ['1435', '517 tokens', '0.65', '1.3 ms', 'unknown-detection **1.00']) {
    assert.ok(!blob.includes(n), `benchmark figure leaked: ${n}`);
  }
  assert.ok(!/\busers\b|customers? (use|love)|trusted by/i.test(blob.replace(/No users, deployments or production use[^"]*/g, '')), 'no user claims');
});

test('dsh: six pinned cases, closed badge set, a disclaimer per card', () => {
  assert.equal(DSH_CASE_STUDIES.length, 6);
  assert.equal(new Set(DSH_CASE_STUDIES.map((c) => c.id)).size, 6);
  const badges = new Set(['HIT', 'HIT WITH CAP', 'MISS AT 05ca857', 'FIXED IN v0.1.0']);
  for (const c of DSH_CASE_STUDIES) {
    assert.match(c.commitSha, /^[0-9a-f]{40}$/, `${c.id}: commit sha`);
    assert.ok(c.commitSha.startsWith(c.commit), `${c.id}: pinned commit does not match the sha`);
    assert.ok(c.badges.length > 0, `${c.id}: badges`);
    for (const b of c.badges) assert.ok(badges.has(b), `${c.id}: unknown badge ${b}`);
    assert.ok(c.budgetA.files > 0 && c.budgetA.bytes > 0, `${c.id}: budget A`);
    assert.ok(c.budgetB.files > 0 && c.budgetB.bytes > 0, `${c.id}: budget B`);
    assert.ok(c.expected.length > 0 && c.returned.length > 0 && c.lesson.length > 0, `${c.id}: text`);
    assert.equal(Boolean(c.afterV010), c.badges.includes('FIXED IN v0.1.0'), `${c.id}: fix badge and text agree`);
  }
  // The two misses at 05ca857 carry the fix badge; the honest-hit cases do not.
  assert.deepEqual(
    DSH_CASE_STUDIES.filter((c) => c.badges.includes('MISS AT 05ca857')).map((c) => c.id),
    ['bandpass', 'go-chi-chi'],
  );
  assert.deepEqual(
    DSH_CASE_STUDIES.filter((c) => c.badges.includes('FIXED IN v0.1.0')).map((c) => c.id),
    ['bandpass', 'pallets-flask', 'go-chi-chi'],
  );
  assert.match(DSH_CASE_DISCLAIMER, /read-only/);
  assert.match(DSH_CASE_DISCLAIMER, /no adoption, support or endorsement by the project is implied/);
  assert.match(DSH_BUDGETS, /4 files \/ 4,000 bytes/);
});

test('dsh: the case cards and the FAQ are rendered, with the disclaimer on every card', () => {
  const sections = read('src/components/work/DshWorkbenchSections.tsx');
  assert.match(sections, /DSH_CASE_STUDIES\.map/);
  assert.match(sections, /data-case=\{c\.id\}/);
  assert.match(sections, /data-case-badge=\{b\}/);
  assert.match(sections, /\{DSH_CASE_DISCLAIMER\}/); // rendered once per card
  assert.match(sections, /DSH_FAQ\.map/);
  assert.match(sections, /\{DSH_PAGE_LIMITS\.map/);
  assert.match(sections, /<DshDemo \/>/);
  assert.ok(DSH_FAQ.length >= 4 && DSH_FAQ.length <= 6, 'FAQ 4–6 Q&As');
});

test('dsh: the recorded demo replays the measured pair and stays a client island', () => {
  assert.equal(DEMO_FIXTURE.fixtureSha, '05ca857');
  assert.equal(DEMO_FIXTURE.before.files, 4);
  assert.equal(DEMO_FIXTURE.before.bytes, 569);
  assert.equal(DEMO_FIXTURE.after.files, 3);
  assert.equal(DEMO_FIXTURE.after.bytes, 249);
  assert.equal(DEMO_FIXTURE.before.passes, '3 / 3');
  assert.equal(DEMO_FIXTURE.after.passes, '2 / 3');
  assert.equal(DEMO_FIXTURE.before.definition, 'shop/policy.js:1');
  assert.equal(DEMO_FIXTURE.after.definition, 'archive/policy.js:1');
  assert.equal(DEMO_FIXTURE.request.anchor, 'app/checkout.js');
  assert.equal(DEMO_FIXTURE.request.symbol, 'canOrder');
  assert.match(DEMO_COMPARE_COMMANDS, /node scripts\/demo\.mjs --compare/);
  assert.match(DEMO_INSTALL_COMMANDS, /npm pack --pack-destination dist/);
  assert.match(DEMO_INSTALL_COMMANDS, /dsh plugin --profile headless add \.\/dist\/dsh-workbench-context-0\.1\.0\.tgz/);

  const demo = read('src/components/work/DshDemo.tsx');
  assert.match(demo, /^'use client';/);
  assert.match(demo, /aria-pressed=\{rerouted\}/);
  assert.match(demo, /role="status"/);
  assert.match(demo, /aria-live="polite"/);
  assert.match(demo, /dir=\{rtl \? 'rtl' : 'ltr'\}/);
  assert.match(demo, /unicodeBidi: 'isolate'/); // paths and commands stay left-to-right in RTL
  assert.match(demo, /qEvent\(event, \{ fixture: DEMO_FIXTURE\.fixtureSha \}\)/);
  // No third-party script, no storage, no network call from the demo island.
  for (const banned of ['fetch(', 'localStorage', 'sessionStorage', 'XMLHttpRequest', '<script', 'iframe']) {
    assert.ok(!demo.includes(banned), `demo must not use ${banned}`);
  }
  // Persian copy exists for every string key in both locales.
  assert.deepEqual(Object.keys(DEMO_STRINGS.fa).sort(), Object.keys(DEMO_STRINGS.en).sort());
  // "language" is the toggle label ("English" in FA mode) and the two re-export values are
  // code paths that must not be translated at all.
  const CODE_ONLY = new Set(['language', 'reexportBefore', 'reexportAfter']);
  for (const [k, v] of Object.entries(DEMO_STRINGS.fa)) {
    if (CODE_ONLY.has(k)) continue;
    assert.match(v, /[\u0600-\u06FF]/, `fa string not Persian: ${k}`);
  }
  assert.equal(DEMO_STRINGS.fa.reexportBefore, DEMO_STRINGS.en.reexportBefore);
  assert.equal(DEMO_STRINGS.fa.reexportAfter, DEMO_STRINGS.en.reexportAfter);
});

test('dsh: the analytics events the demo emits are in the site allowlist', () => {
  const analytics = read('src/lib/analytics.ts');
  for (const event of ['dsh_demo_view', 'dsh_reroute', 'dsh_reset', 'dsh_copy_compare', 'dsh_repo_click', 'dsh_lang_fa', 'dsh_lang_en']) {
    assert.match(analytics, new RegExp(`\\b${event}: \\['fixture'\\]`), `not allowlisted: ${event}`);
  }
  assert.match(read('src/components/work/DshCopyBlock.tsx'), /qEvent\('dsh_copy_compare', \{ fixture \}\)/);
});

test('dsh: the study page reuses the template and adds the extra sections for this slug only', () => {
  const page = read('src/app/(shared)/work/[slug]/page.tsx');
  assert.match(page, /const extended = study\.slug === DSH_STUDY_SLUG;/);
  assert.match(page, /\{extended \? <DshWorkbenchSections study=\{study\} \/> : null\}/);
  assert.match(page, /\{extended \? <DshWorkbenchJsonLd \/> : null\}/);
  assert.match(page, /\{ id: 'demo', label: 'Recorded demo' \}/);
  assert.match(page, /\{ id: 'cases', label: 'Field probe: six repositories' \}/);
  // The extra sections live in the shared (English-only) tree, not under [locale].
  assert.ok(!fs.existsSync(path.resolve(process.cwd(), 'src/app/[locale]/work')), 'no localized work route');
  // Unique title, own description, canonical path.
  assert.match(page, /path: `\/work\/\${slug}`,/);
  assert.match(page, /type: 'article',/);
  assert.match(page, /image: DSH_STUDY_META\.image, imageAlt: DSH_STUDY_META\.imageAlt/);
  assert.equal(DSH_STUDY_META.image, '/og/work/dsh-workbench-context.png');
  assert.ok(fs.existsSync(path.resolve(process.cwd(), 'public/og/work/dsh-workbench-context.png')), 'social card missing');
  assert.match(DSH_STUDY_META.title, /^DSH Workbench Context — which files should your coding agent read before it edits a function\?$/);
});

test('dsh: JSON-LD carries SoftwareSourceCode, SoftwareApplication and the breadcrumb trail', () => {
  const json = read('src/components/JsonLd.tsx');
  assert.match(json, /'@type': 'SoftwareSourceCode',[\s\S]*?codeRepository: DSH_LINKS\.repository,[\s\S]*?programmingLanguage: 'JavaScript',[\s\S]*?license,/);
  assert.match(json, /'@type': 'SoftwareApplication',[\s\S]*?applicationCategory: 'DeveloperApplication',[\s\S]*?operatingSystem: 'Node\.js 22\+',/);
  assert.match(json, /'@type': 'BreadcrumbList',[\s\S]*?name: 'Home'[\s\S]*?name: 'Work'[\s\S]*?name: 'DSH Workbench Context'/);
});

test('dsh: /work and /open-source point at the study, and the EVIDENCE item agrees with it', () => {
  const e = EVIDENCE.find((x) => x.id === DSH_STUDY_SLUG);
  assert.ok(e, 'EVIDENCE item missing');
  assert.equal(e!.route, '/work/dsh-workbench-context');
  assert.equal(e!.lifecycle, 'released');
  assert.equal(e!.verification, 'PUBLICLY_VERIFIED');
  assert.equal(e!.kind, 'repository');
  assert.ok(e!.title.en && e!.title.fa && e!.summary.en && e!.summary.fa);
  assert.ok(e!.layers.length > 0 && e!.domains.length > 0);
  assert.ok(REPOSITORY_STUDIES.some((s) => s.slug === DSH_STUDY_SLUG));

  const workIndex = read('src/app/(shared)/work/page.tsx');
  assert.match(workIndex, /'dsh-workbench-context'\]/);

  const openSource = read('src/app/(shared)/open-source/page.tsx');
  assert.match(openSource, /REPOSITORY_STUDY_BY_SLUG\[item\.slug\]/);
  assert.match(openSource, /<Link href=\{`\/work\/\${item\.slug}`\}>\{item\.name\}<\/Link>/);
});
