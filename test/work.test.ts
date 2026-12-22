// Work section (repositioning Stage 5, 2026-12-16): the evidence registry and projects.ts
// agree on lifecycle + verification; the Phoenix count is owner-attested in EN and FA; the two
// public-repository studies are written from their READMEs; star counts are never rendered.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { PROJECTS } from '../src/content/projects';
import { EVIDENCE } from '../src/content/model';
import { REPOSITORY_STUDIES, REPOSITORY_STUDY_BY_SLUG } from '../src/content/open-source-projects';
import { en } from '../src/content/i18n/en';
import { fa } from '../src/content/i18n/fa';

const read = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p), 'utf8');
const LEVELS = ['PUBLICLY_VERIFIED', 'OWNER-ATTESTED', 'DEMONSTRATION'];

test('EVIDENCE: every item carries a valid verification level and a matching label in both locales', () => {
  for (const e of EVIDENCE) {
    assert.ok(LEVELS.includes(e.verification), `${e.id}: verification "${e.verification}"`);
    assert.ok(e.verificationLabel.en && e.verificationLabel.fa, `${e.id}: verificationLabel`);
    assert.ok(e.lifecycleLabel.en && e.lifecycleLabel.fa, `${e.id}: lifecycleLabel`);
  }
});

test('EVIDENCE and projects.ts agree on the verification level of every case study', () => {
  for (const p of PROJECTS) {
    const e = EVIDENCE.find((x) => x.id === p.slug);
    assert.ok(e, `EVIDENCE missing ${p.slug}`);
    assert.equal(e!.verification, p.verification, `${p.slug}: verification level differs between registry and projects.ts`);
  }
});

test('Phoenix count: OWNER-ATTESTED in the registry, projects.ts and both dictionaries', () => {
  const e = EVIDENCE.find((x) => x.id === 'phoenix')!;
  assert.equal(e.lifecycle, 'retired');
  assert.equal(e.verification, 'OWNER-ATTESTED');
  assert.match(e.measured!.en, /39,538 shadow decisions/);
  assert.match(e.measured!.en, /owner-attested/i);
  assert.match(e.measured!.fa, /۳۹٬۵۳۸ تصمیم سایه‌ای/);
  assert.match(e.measured!.fa, /گواهی سازنده/);
  for (const d of [en, fa]) {
    const item = d.proof.items.find((i) => i.key === 'phoenix')!;
    assert.equal(item.status, 'RETIRED 2026-09-17');
    assert.equal(item.level, 'OWNER-ATTESTED', `${d === en ? 'en' : 'fa'}: phoenix level`);
    assert.match(item.blurb, d === en ? /39,538/ : /۳۹٬۵۳۸/);
  }
  assert.doesNotMatch(en.proof.items.find((i) => i.key === 'phoenix')!.blurb, /publicly verif/i);
});

test('The public-repository studies are registered, README-based and wired into /work/[slug]', () => {
  assert.deepEqual(REPOSITORY_STUDIES.map((s) => s.slug), ['bandpass', 'credence', 'dsh-workbench-context']);
  for (const s of REPOSITORY_STUDIES) {
    assert.equal(s.license, 'MIT');
    assert.equal(s.lifecycle, 'released');
    assert.equal(s.verification, 'PUBLICLY_VERIFIED');
    assert.ok(s.steps.length >= 4 && s.steps.length <= 7, `${s.slug}: 4–7 steps`);
    assert.ok(s.limitations.length > 0 && s.status.length > 0 && s.notClaimed.length > 0, `${s.slug}: status/limits`);
    assert.match(s.url, /^https:\/\/github\.com\/MajidAsghariTabrizi\//);
    assert.match(s.readmeSha, /^[0-9a-f]{40}$/);
    const e = EVIDENCE.find((x) => x.id === s.slug);
    assert.ok(e, `EVIDENCE missing ${s.slug}`);
    assert.equal(e!.route, `/work/${s.slug}`);
    assert.equal(e!.lifecycle, s.lifecycle);
    assert.equal(e!.verification, s.verification);
  }
  // The page module imports next/* and JSX, so it is inspected structurally rather than imported.
  const page = read('src/app/(shared)/work/[slug]/page.tsx');
  assert.match(page, /export function generateStaticParams\(\)[\s\S]*?PROJECTS\.filter\(\(p\) => p\.category === 'flagship'\)[\s\S]*?REPOSITORY_STUDIES\.map/);
  assert.match(page, /import \{ REPOSITORY_STUDIES, REPOSITORY_STUDY_BY_SLUG/);
  assert.match(page, /notFound\(\);\s*\}\s*$/);
  assert.equal(REPOSITORY_STUDY_BY_SLUG.bandpass.name, 'Bandpass');
});

test('Repository studies quote no benchmark figures and no users', () => {
  const blob = JSON.stringify(REPOSITORY_STUDIES);
  // Bandpass README benchmark rows and Credence README benchmark line — must not be reproduced.
  for (const n of ['1435', '517 tokens', '0.65', '1.3 ms', 'unknown-detection **1.00']) assert.ok(!blob.includes(n), `benchmark figure leaked: ${n}`);
  assert.ok(!/\busers\b|customers? (use|love)|trusted by/i.test(blob.replace(/No users, deployments or production use[^"]*/g, '')), 'no user claims');
});

test('The case-study template renders the six required sections in order, with no star row', () => {
  const page = read('src/app/(shared)/work/[slug]/page.tsx');
  const order = ['What it is', 'Status', 'What was built', 'What the evidence does and does not show', 'Limitations', 'Where to inspect it'];
  let pos = -1;
  for (const h of order) {
    const at = page.indexOf(`label: '${h}'`);
    assert.ok(at > pos, `section out of order or missing: ${h}`);
    pos = at;
  }
  assert.match(page, /\{e\.verificationLabel\.en\}/);
  assert.match(page, /\{e\.lifecycleLabel\.en\}/);
});

test('Star counts are never rendered on work pages (claims register M-2)', () => {
  const files = [
    'src/app/(shared)/work/page.tsx',
    'src/app/(shared)/work/[slug]/page.tsx',
    'src/app/(shared)/profile/page.tsx',
    'src/app/(shared)/open-source/page.tsx',
    'src/app/[locale]/proof/page.tsx',
  ];
  for (const f of files) {
    const src = read(f);
    assert.ok(!/stargazers_count/.test(src), `${f}: stargazers_count`);
    assert.ok(!/★/.test(src), `${f}: star glyph`);
  }
});

test('/work lists every work page and the two attested systems without a repository link', () => {
  const src = read('src/app/(shared)/work/page.tsx');
  for (const id of ['phoenix', 'smart-trader', 'free-best-router', 'universal-engineering-agent', 'bandpass', 'credence', 'dsh-workbench-context']) {
    assert.ok(src.includes(`'${id}'`), `work index missing ${id}`);
  }
  assert.match(src, /'company-brain', 'agent-runtime'/);
  assert.match(src, /Documented systems, with their status\./);
  assert.doesNotMatch(src, /\bI\b|\bwe\b|\bour\b/i);
});

test('Proof dictionary: Work hub sections exist in EN and FA, keys mirror exactly', () => {
  for (const d of [en, fa]) {
    for (const k of ['caseStudies', 'openSource', 'demos', 'architecture']) {
      const s = (d.proof.sections as Record<string, { eyebrow: string; title: string; body: string }>)[k];
      assert.ok(s && s.eyebrow && s.title && s.body, `proof.sections.${k}`);
    }
    for (const k of ['openSource', 'engineering', 'system', 'mind']) {
      const p = (d.proof.pages as Record<string, { name: string; blurb: string }>)[k];
      assert.ok(p && p.name && p.blurb, `proof.pages.${k}`);
    }
    assert.equal(d.proof.items.length, 8);
  }
  const enKeys = en.proof.items.map((i) => i.key);
  assert.deepEqual(fa.proof.items.map((i) => i.key), enKeys);
  for (const k of ['bandpass', 'credence', 'smart-trader']) assert.ok(enKeys.includes(k), `items missing ${k}`);
});
