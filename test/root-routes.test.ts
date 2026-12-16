// Root-level routes (2026-12-16): every route served outside the locale tree must have its
// first path segment in ROOT_LEVEL, or the middleware would rewrite it into the branded 404.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { ROOT_LEVEL } from '../src/lib/root-level';

const APP = join(process.cwd(), 'src', 'app');
const isDir = (p: string) => statSync(p).isDirectory();
/** Not routes: the locale tree, a folder that only holds CSS, and route folders named
 * like files (insights.json) which the middleware's extension rule already skips. */
const looksLikeFile = (name: string) => /\.[a-z0-9]+$/i.test(name);
/** Answered by the locale rule before the 404 rewrite, so never listed in ROOT_LEVEL. */
const LOCALES = new Set(['en', 'fa']);
const skip = new Set(['[locale]', 'design-system']);

function firstSegments(): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(APP)) {
    const full = join(APP, entry);
    if (!isDir(full) || skip.has(entry)) continue;
    if (entry.startsWith('(')) {
      // Route group: its direct children are root-level segments (a page.tsx at the group
      // root would own "/" which the middleware answers before this rule applies).
      for (const child of readdirSync(full)) if (isDir(join(full, child)) && !looksLikeFile(child)) out.push(child);
    } else if (!looksLikeFile(entry)) {
      out.push(entry);
    }
  }
  return out.filter((s) => !LOCALES.has(s)).sort();
}

test('middleware: every root-level route segment is listed in ROOT_LEVEL', () => {
  const missing = firstSegments().filter((s) => !ROOT_LEVEL.has(s));
  assert.deepEqual(missing, [], 'add these segments to src/lib/root-level.ts: ' + missing.join(', '));
});

test('middleware: ROOT_LEVEL holds only real root-level segments', () => {
  const segments = firstSegments();
  const stale = [...ROOT_LEVEL].filter((s) => s !== '_next' && !segments.includes(s));
  assert.deepEqual(stale, [], 'remove these from src/lib/root-level.ts: ' + stale.join(', '));
});
