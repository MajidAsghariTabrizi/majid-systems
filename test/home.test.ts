import test from 'node:test';
import assert from 'node:assert/strict';
import { HOME, HOME_PROBLEMS, HOME_WORK } from '../src/content/home';
import { SERVICE_PILLARS } from '../src/content/service-pillars';
import { evidenceRoute } from '../src/lib/evidence-route';

test('home: metadata fits search limits in both languages', () => {
  for (const l of ['en', 'fa'] as const) {
    assert.ok(HOME.meta.title[l].length <= 65, `${l} title ${HOME.meta.title[l].length}`);
    assert.ok(HOME.meta.description[l].length >= 70 && HOME.meta.description[l].length <= 178, `${l} description ${HOME.meta.description[l].length}`);
  }
});

test('home: the English headline is the approved tagline and every language has one', () => {
  assert.equal(HOME.hero.h1.en, 'Build better decisions into your business.');
  for (const l of ['en', 'fa'] as const) assert.ok(HOME.hero.h1[l].trim().length > 0 && HOME.hero.sub[l].trim().length > 0, l);
});

test('home: every problem card points at an existing pillar and the hero and closing actions agree', () => {
  for (const p of HOME_PROBLEMS) assert.ok(SERVICE_PILLARS[p.pillar], `pillar index ${p.pillar}`);
  for (const l of ['en', 'fa'] as const) {
    assert.equal(HOME.closing.primary[l], HOME.hero.primary[l]);
    assert.equal(HOME.closing.secondary[l], HOME.hero.secondary[l]);
  }
  assert.deepEqual([...HOME_WORK], ['phoenix', 'free-best-router', 'bandpass', 'company-brain']);
});

test('evidenceRoute: localizes English-tree routes and passes shared-tree routes through', () => {
  assert.equal(evidenceRoute('fa', '/en/proof'), '/fa/proof');
  assert.equal(evidenceRoute('en', '/en/proof'), '/en/proof');
  assert.equal(evidenceRoute('fa', '/work/phoenix'), '/work/phoenix');
  assert.equal(evidenceRoute('fa', '/en'), '/en');
});
