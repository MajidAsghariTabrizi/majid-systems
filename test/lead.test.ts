import test from 'node:test';
import assert from 'node:assert/strict';

import { ipHash, validateLead, LEAD_INTENTS, LEAD_INTENT_OPTIONS, LEAD_BUDGETS, LEAD_TIMELINES } from '../src/lib/lead/validate';

const VALID = {
  intent: 'diagnostic',
  name: 'Test Person',
  email: 'test@example.com',
  message: 'Our support function is drowning in routine work and we need a point of view.',
  preferred: 'email',
  consent: true,
};

test('valid lead passes', () => {
  const r = validateLead(VALID);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.intent, 'diagnostic');
    assert.equal(r.value.org, '');
  }
});

test('missing required fields → field errors', () => {
  const r = validateLead({ ...VALID, name: '', email: '', message: '', consent: false });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.errors.name && r.errors.email && r.errors.message && r.errors.consent);
  }
});

test('invalid email rejected', () => {
  assert.equal(validateLead({ ...VALID, email: 'not-an-email' }).ok, false);
  assert.equal(validateLead({ ...VALID, email: 'a@b' }).ok, false);
});

test('short message rejected', () => {
  assert.equal(validateLead({ ...VALID, message: 'hi' }).ok, false);
});

test('invalid optional website rejected; valid one passes', () => {
  assert.equal(validateLead({ ...VALID, website: 'not a url' }).ok, false);
  const ok = validateLead({ ...VALID, website: 'https://example.com' });
  assert.equal(ok.ok, true);
});

test('invalid intent rejected; all canonical intents pass', () => {
  assert.equal(validateLead({ ...VALID, intent: 'free-lunch' }).ok, false);
  for (const i of LEAD_INTENTS) {
    if (i === 'solution_request') continue; // has its own stricter contract below
    assert.equal(validateLead({ ...VALID, intent: i }).ok, true, i);
  }
  // solution_request keeps the owner field contract: solution + company required.
  assert.equal(validateLead({ ...VALID, intent: 'solution_request', solution: 'quote-desk', org: 'Acme Co' }).ok, true);
  assert.equal(validateLead({ ...VALID, intent: 'solution_request' }).ok, false);
  assert.equal(validateLead({ ...VALID, intent: 'solution_request', solution: 'quote-desk', org: '' }).ok, false);
});

test('topic options: retired hiring topic and programmatic solution_request are not offered; every option is a valid intent', () => {
  // Owner decision D2 (Stage 4): the company contact form no longer offers "Hiring".
  assert.ok(!LEAD_INTENT_OPTIONS.includes('hiring' as never));
  // solution_request is set programmatically by /solutions/<slug>/request pages only.
  assert.ok(!LEAD_INTENT_OPTIONS.includes('solution_request' as never));
  for (const k of LEAD_INTENT_OPTIONS) assert.ok((LEAD_INTENTS as readonly string[]).includes(k), k);
  // The API itself keeps accepting the legacy code so a stale bundle is stored, not rejected.
  assert.equal(validateLead({ ...VALID, intent: 'hiring' }).ok, true);
});

test('optional budget/timeline: allowlisted codes pass and are returned; anything else is a field error', () => {
  const ok = validateLead({ ...VALID, budget: '5k-25k', timeline: 'within-3-months' });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.value.budget, '5k-25k');
    assert.equal(ok.value.timeline, 'within-3-months');
  }
  for (const b of LEAD_BUDGETS) assert.equal(validateLead({ ...VALID, budget: b }).ok, true, b);
  for (const tl of LEAD_TIMELINES) assert.equal(validateLead({ ...VALID, timeline: tl }).ok, true, tl);
  // blank = not provided (the form's "Not specified" option) — nothing is stored
  const blank = validateLead({ ...VALID, budget: '', timeline: '' });
  assert.equal(blank.ok, true);
  if (blank.ok) {
    assert.equal(blank.value.budget, undefined);
    assert.equal(blank.value.timeline, undefined);
  }
  // free text, lookup-like injection and oversized values are rejected with stable codes
  const bad = validateLead({ ...VALID, budget: '$5k', timeline: 'soon' });
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.equal(bad.errors.budget, 'invalid_budget');
    assert.equal(bad.errors.timeline, 'invalid_timeline');
  }
  assert.equal(validateLead({ ...VALID, budget: 'x'.repeat(500) }).ok, false);
  assert.equal(validateLead({ ...VALID, budget: ' 5k-25k ' }).ok, true); // trimmed like every other field
});

test('oversized fields rejected', () => {
  assert.equal(validateLead({ ...VALID, name: 'x'.repeat(101) }).ok, false);
  assert.equal(validateLead({ ...VALID, message: 'x'.repeat(5001) }).ok, false);
});

test('preferred defaults to email when blank; bad value rejected', () => {
  const r = validateLead({ ...VALID, preferred: '' });
  assert.equal(r.ok, true);
  assert.equal(validateLead({ ...VALID, preferred: 'phone' }).ok, false);
});

test('preferredLink validated as URL', () => {
  assert.equal(validateLead({ ...VALID, preferredLink: 'linkedin.com/in/x' }).ok, false);
  assert.equal(validateLead({ ...VALID, preferredLink: 'https://linkedin.com/in/x' }).ok, true);
});

test('ipHash: deterministic, different inputs differ', () => {
  assert.equal(ipHash('1.2.3.4'), ipHash('1.2.3.4'));
  assert.notEqual(ipHash('1.2.3.4'), ipHash('5.6.7.8'));
});

test('non-object and null inputs rejected safely', () => {
  assert.equal(validateLead(null).ok, false);
  assert.equal(validateLead('string').ok, false);
  assert.equal(validateLead(42).ok, false);
});
