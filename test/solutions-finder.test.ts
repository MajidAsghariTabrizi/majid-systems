import assert from 'node:assert/strict';
import test from 'node:test';

import {
  BOTTLENECK_LABELS, CATEGORIES, OUTCOME_OPTIONS, TYPE_OPTIONS, SOLUTIONS,
  finderContextLine, finderMatch, filterSolutions,
  parseBrowserState, parseFinderState, serializeBrowserState, serializeFinderState,
  type FinderAnswers,
} from '../src/content/solutions/index';
import { relatedSolutions } from '../src/content/model/index';

const ids = (a: FinderAnswers) => finderMatch(a).map((r) => r.solution.id);
const RAW_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)+$/; // e.g. 'pricing-errors', 'slow-quotes'

// ── Business-area (domain) answer ────────────────────────────────────────────

test('finder: commerce solutions are reachable through the business-area answer', () => {
  // Without the area answer the deterministic top-3 for "cash" holds no commerce solution.
  assert.ok(!ids({ outcome: 'cash' }).includes('pricing-intelligence'), 'baseline: commerce not in top-3 without domain');

  const withArea = finderMatch({ outcome: 'cash', domain: 'commerce' });
  assert.equal(withArea[0].solution.id, 'pricing-intelligence');
  assert.equal(withArea[0].solution.category, 'commerce');
  assert.equal(withArea[0].score, 4, 'outcome (+2) + business area (+2)');
  assert.deepEqual(withArea[0].reasons.map((r) => r.en), ['Protect and recover cash', 'Commerce Intelligence']);

  // The area answer narrows to that area: every suggestion is a commerce solution.
  for (const r of finderMatch({ outcome: 'operations', domain: 'commerce' })) {
    assert.equal(r.solution.category, 'commerce');
    assert.ok(r.reasons.some((x) => x.fa === CATEGORIES.find((c) => c.key === 'commerce')!.label.fa));
  }
});

test('finder: deterministic top-3, stable across calls, never more than three', () => {
  const answers: FinderAnswers = { outcome: 'sales', bottleneck: 'pricing-errors', type: 'distributor', domain: 'commerce' };
  assert.deepEqual(finderMatch(answers), finderMatch(answers));
  assert.ok(finderMatch(answers).length <= 3);
  assert.deepEqual(finderMatch({}), []);
});

// ── "Why this matches" uses human labels only ────────────────────────────────

test('finder: reasons never contain a raw tag key (BOTTLENECK_LABELS only)', () => {
  const knownLabels = new Set<string>();
  for (const v of Object.values(BOTTLENECK_LABELS)) { knownLabels.add(v.en); knownLabels.add(v.fa); }
  for (const o of OUTCOME_OPTIONS) { knownLabels.add(o.label.en); knownLabels.add(o.label.fa); }
  for (const t of TYPE_OPTIONS) { knownLabels.add(t.label.en); knownLabels.add(t.label.fa); }
  for (const c of CATEGORIES) { knownLabels.add(c.label.en); knownLabels.add(c.label.fa); }

  for (const key of Object.keys(BOTTLENECK_LABELS)) {
    for (const outcome of [...OUTCOME_OPTIONS.map((o) => o.key), undefined]) {
      for (const r of finderMatch({ outcome, bottleneck: key })) {
        assert.ok(r.reasons.length > 0, 'a match always explains itself');
        for (const reason of r.reasons) {
          for (const text of [reason.en, reason.fa]) {
            assert.ok(!RAW_KEY.test(text), `raw key leaked: ${text}`);
            assert.ok(knownLabels.has(text), `not a catalog label: ${text}`);
          }
        }
        // The chosen bottleneck is explained with its own label on every solution that carries the tag.
        if (r.solution.tags.bottlenecks.includes(key)) {
          assert.ok(r.reasons.some((x) => x.en === BOTTLENECK_LABELS[key as keyof typeof BOTTLENECK_LABELS].en));
        }
      }
    }
  }
  // Regression for the reported bug: 'pricing-errors' was rendered verbatim.
  for (const r of finderMatch({ outcome: 'sales', bottleneck: 'pricing-errors' })) {
    assert.ok(!r.reasons.some((x) => x.en === 'pricing-errors' || x.fa === 'pricing-errors'));
  }
  assert.ok(finderMatch({ outcome: 'sales', bottleneck: 'pricing-errors' }).some((r) => r.reasons.some((x) => x.en === 'Pricing errors and margin leaks')));
});

test('finder: the context line for a request carries labels, never keys, and is empty without answers', () => {
  const line = finderContextLine({ outcome: 'sales', bottleneck: 'pricing-errors', domain: 'commerce' }, 'en');
  assert.ok(line.includes('Pricing errors and margin leaks'));
  assert.ok(line.includes('Commerce Intelligence'));
  assert.ok(!line.includes('pricing-errors'));
  assert.equal(finderContextLine({}, 'fa'), '');
  assert.equal(finderContextLine({ outcome: 'not-a-key' }, 'en'), '');
});

// ── URL-state parse / serialize (pure helpers) ───────────────────────────────

test('finder URL state: parse reads only enumerated values and drops everything else', () => {
  assert.deepEqual(
    parseFinderState('?outcome=sales&bottleneck=pricing-errors&type=service&domain=commerce&junk=1'),
    { outcome: 'sales', bottleneck: 'pricing-errors', type: 'service', domain: 'commerce' },
  );
  // Non-catalog values never travel: they are dropped rather than escaped or passed through.
  assert.deepEqual(parseFinderState('outcome=nope&bottleneck=NOT-A-KEY&type=service&domain='), { type: 'service' });
  assert.deepEqual(parseFinderState(''), {});
  assert.deepEqual(parseFinderState(undefined), {});
  // Next.js searchParams shape (string | string[] | undefined) — first value wins.
  assert.deepEqual(parseFinderState({ outcome: ['sales', 'cash'], domain: 'commerce', q: 'free text' }), { outcome: 'sales', domain: 'commerce' });
  // A whole URL is tolerated (the query part is used).
  assert.deepEqual(parseFinderState('https://quantiviq.xyz/en/solutions/find?outcome=cash'), { outcome: 'cash' });
});

test('finder URL state: serialize is ordered, minimal and round-trips', () => {
  assert.equal(serializeFinderState({ domain: 'commerce', outcome: 'sales' }), 'outcome=sales&domain=commerce');
  assert.equal(serializeFinderState({}), '');
  assert.equal(serializeFinderState({ outcome: undefined }), '');
  const answers: FinderAnswers = { outcome: 'cash', bottleneck: 'overdue-payments', type: 'distributor', domain: 'finance' };
  assert.deepEqual(parseFinderState(serializeFinderState(answers)), answers);
  assert.equal(serializeFinderState(parseFinderState(serializeFinderState(answers))), serializeFinderState(answers));
});

test('browser URL state: parse/serialize (?domain=&q=&readiness=)', () => {
  assert.deepEqual(parseBrowserState('?domain=commerce&readiness=documented&q=%20pricing%20errors%20%20'), { q: 'pricing errors', domain: 'commerce', readiness: 'documented' });
  assert.deepEqual(parseBrowserState('?domain=nope&readiness=ready&q=abc'), { q: 'abc', domain: 'all', readiness: 'all' });
  assert.deepEqual(parseBrowserState({ domain: ['sales', 'cx'], readiness: 'discovery' }), { q: '', domain: 'sales', readiness: 'discovery' });
  assert.equal(serializeBrowserState({ q: '  ', domain: 'all', readiness: 'all' }), '');
  assert.equal(serializeBrowserState({ q: ' pricing errors ', domain: 'commerce', readiness: 'discovery' }), 'domain=commerce&q=pricing+errors&readiness=discovery');
  const state = { q: 'نقدینگی', domain: 'finance' as const, readiness: 'all' as const };
  assert.deepEqual(parseBrowserState(serializeBrowserState(state)), state);
  assert.ok(parseBrowserState('?q=' + 'x'.repeat(400)).q.length <= 120, 'shared query text is bounded');
});

// ── Catalog search: synonyms from bottleneck labels, current locale, case-insensitive ──

test('browser search: bottleneck synonyms resolve in the current locale', () => {
  // 'pricing-intelligence' does not contain the phrase "pricing errors" in title/one-liner/problem.
  const en = filterSolutions({ q: 'Pricing Errors', domain: 'all', readiness: 'all' }, 'en').map((s) => s.id);
  assert.ok(en.includes('quote-desk'));
  assert.ok(en.includes('pricing-intelligence'), 'found through the bottleneck label synonym');
  const fa = filterSolutions({ q: 'خطای قیمت', domain: 'all', readiness: 'all' }, 'fa').map((s) => s.id);
  assert.ok(fa.includes('quote-desk') && fa.includes('pricing-intelligence'));
  // Capabilities are searchable; product names resolve for every locale through the id/other-locale title.
  assert.ok(filterSolutions({ q: 'audit trail', domain: 'all', readiness: 'all' }, 'en').some((s) => s.id === 'quote-desk'));
  assert.ok(filterSolutions({ q: 'QuoteDesk', domain: 'all', readiness: 'all' }, 'fa').some((s) => s.id === 'quote-desk'));
  // All terms must match (AND) — and a nonsense term yields the empty state.
  assert.deepEqual(filterSolutions({ q: 'quotation zzzz', domain: 'all', readiness: 'all' }, 'en'), []);
  assert.equal(filterSolutions({ q: '', domain: 'all', readiness: 'all' }, 'en').length, SOLUTIONS.length);
});

test('browser filters: domain chip and readiness chip compose with the search', () => {
  const all = { q: '', domain: 'all', readiness: 'all' } as const;
  for (const s of filterSolutions({ ...all, readiness: 'documented' }, 'en')) assert.equal(s.status, 'flagship');
  for (const s of filterSolutions({ ...all, readiness: 'discovery' }, 'en')) assert.equal(s.status, 'scoping');
  for (const s of filterSolutions({ ...all, domain: 'cx' }, 'fa')) assert.equal(s.category, 'cx');
  const both = filterSolutions({ ...all, domain: 'sales', readiness: 'documented' }, 'en');
  assert.ok(both.length > 0 && both.every((s) => s.category === 'sales' && s.status === 'flagship'));
  assert.deepEqual(filterSolutions({ ...all, domain: 'cx', readiness: 'documented' }, 'en'), filterSolutions({ ...all, domain: 'cx', readiness: 'documented' }, 'en'));
});

// ── Related solutions (shared model) ─────────────────────────────────────────

test('relatedSolutions: deterministic, never includes the id itself, only real ids', () => {
  const known = new Set(SOLUTIONS.map((s) => s.id));
  for (const s of SOLUTIONS) {
    const a = relatedSolutions(s.id).map((v) => v.id);
    const b = relatedSolutions(s.id).map((v) => v.id);
    assert.deepEqual(a, b, `unstable order for ${s.id}`);
    assert.ok(!a.includes(s.id), `self-reference for ${s.id}`);
    for (const id of a) assert.ok(known.has(id), `unknown related id ${id}`);
    assert.ok(a.length <= 4);
  }
  assert.deepEqual(relatedSolutions('does-not-exist'), []);
  // Same-domain solutions come first; shared bottleneck tags follow.
  const rel = relatedSolutions('quote-desk');
  assert.ok(rel.length > 0);
  assert.ok(rel.slice(0, 2).every((v) => v.domain === 'sales'));
});
