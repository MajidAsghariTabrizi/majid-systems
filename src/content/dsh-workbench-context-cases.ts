/**
 * DSH Workbench Context — the pinned field-probe case studies (2026-12-22).
 *
 * Every number here was read from the plugin repository's own docs/field-notes.md at the
 * production commit 4d6ea177e27dc1f0c8afa035e5d46ab664c3248e, which records what the shipped
 * selector returned at commit 05ca85752212a609032d765ddf8d3e958a5cf30f on Node 24.23.0 with
 * one request per project at two budgets: A = 4 files / 4,000 bytes, B = 8 files / 8,000 bytes.
 * Both budgets are excerpt bytes of returned evidence — not bytes scanned, not model input.
 *
 * The array is the data behind the six cards on /work/dsh-workbench-context. Three more
 * repositories (pallets/click, sindresorhus/ky, spf13/cobra) are queued and append here:
 * nothing in the renderer is keyed on the length or the order of the list.
 *
 * English only: the work pages live in the unlocalized shared tree.
 */

/** The badge a card shows for what the selector returned at the pinned commit. */
export type DshCaseBadge = 'HIT' | 'HIT WITH CAP' | 'MISS AT 05ca857' | 'FIXED IN v0.1.0';

export type DshCaseBudget = {
  readonly files: number;
  readonly bytes: number;
  /** Extra wording the probe recorded for this budget (partial reason, row count). */
  readonly note?: string;
};

export type DshCaseStudy = {
  readonly id: string;
  /** GitHub project, as written in the field notes. */
  readonly project: string;
  /** Pinned revision the probe inspected. */
  readonly commit: string;
  readonly commitSha: string;
  /** The question asked: anchor file, then the symbol the caller wants traced. */
  readonly anchor: string;
  readonly symbol: string;
  readonly badges: readonly DshCaseBadge[];
  readonly budgetA: DshCaseBudget;
  readonly budgetB: DshCaseBudget;
  /** Where the definition, the callers and the tests actually are in that snapshot. */
  readonly expected: readonly string[];
  /** What the selector returned at 05ca857, in one line. */
  readonly returned: string;
  /** One sentence a reader can act on. */
  readonly lesson: string;
  /** The v0.1.0 result for the four cases where a fix changed the answer. */
  readonly afterV010?: string;
};

/** The work-page slug. The repository name and the slug are the same string. */
export const DSH_STUDY_SLUG = 'dsh-workbench-context';

/** Fixed commit the shipped selector was measured at. */
export const DSH_PROBE_COMMIT = '05ca857';
/** Production commit the quotations and the fix results were read from. */
export const DSH_PRODUCTION_COMMIT = '4d6ea177e27dc1f0c8afa035e5d46ab664c3248e';

/** Every card carries this line. The two third-party projects are read-only snapshots. */
export const DSH_CASE_DISCLAIMER =
  'Public source inspected read-only; no adoption, support or endorsement by the project is implied.';

/** The budget pair, as the field notes state it. */
export const DSH_BUDGETS = 'Budget A is 4 files / 4,000 bytes; budget B is 8 files / 8,000 bytes.';

export const DSH_CASE_STUDIES: readonly DshCaseStudy[] = [
  {
    id: 'free-best-router',
    project: 'free-best-router',
    commit: '7c97219',
    commitSha: '7c972197a81a5c2c353e2adb753000a2488e496f',
    anchor: 'src/server.mjs',
    symbol: 'parseSessionId',
    badges: ['HIT'],
    budgetA: { files: 3, bytes: 859 },
    budgetB: { files: 3, bytes: 859 },
    expected: [
      'definition src/pins.mjs:12 (function parseSessionId, exported)',
      'caller src/server.mjs:190',
      'test test/session-pins.test.mjs:187',
    ],
    returned:
      'Definition, test and caller in rank order at both budgets: 3 files, 859 excerpt bytes, partial: false.',
    lesson:
      'The review list to start from — the tests still have to run before a merge.',
  },
  {
    id: 'universal-engineering-agent',
    project: 'universal-engineering-agent',
    commit: 'd5b3b6b',
    commitSha: 'd5b3b6bcdff9f2d3220e3caa0f642feb294d94c9',
    anchor: 'src/kernel.mjs',
    symbol: 'planMission',
    badges: ['HIT WITH CAP'],
    budgetA: { files: 4, bytes: 1715, note: 'partial, file-limit:1' },
    budgetB: { files: 5, bytes: 1773, note: 'complete' },
    expected: [
      'definition src/mission.mjs:25',
      'test test/verifier.test.mjs:124',
      'callers bin/uea.mjs:54 and src/kernel.mjs:65',
      're-export src/index.mjs (only inside the 8-file budget)',
    ],
    returned:
      'A hit at both budgets; the 4-file cap hid the re-export, which returns at 5 files / 1,773 B.',
    lesson: 'A file cap is reported, and what it cut is named — read the partial reason before trusting the list.',
  },
  {
    id: 'credence',
    project: 'credence',
    commit: '199aa7b',
    commitSha: '199aa7b751f2437ee275457a54358a0097d4c384',
    anchor: 'src/cli.ts',
    symbol: 'pulse',
    badges: ['HIT WITH CAP'],
    budgetA: { files: 4, bytes: 1715, note: 'partial, file-limit:2' },
    budgetB: { files: 6, bytes: 1949, note: 'complete' },
    expected: [
      'definition src/kernel/pulse.ts:15',
      'test test/kernel.test.ts:145',
      'callers integrations/deepseek-harness/harness-bridge.ts:28 and plugin.ts:92',
    ],
    returned:
      'A hit at both budgets. At 4 files / 4,000 bytes the anchor file src/cli.ts itself fell below the cutoff; it returns inside the 6 files / 1,949 B of the 8-file budget.',
    lesson:
      'Open question the probe left standing: should the anchor file outrank a caller that only passes through?',
  },
  {
    id: 'bandpass',
    project: 'bandpass',
    commit: '5171ee2',
    commitSha: '5171ee2e81bc7b875a93312b2b4d3e67d0012464',
    anchor: 'src/compile.ts',
    symbol: 'rankAll',
    badges: ['MISS AT 05ca857', 'FIXED IN v0.1.0'],
    budgetA: { files: 1, bytes: 211, note: 'partial: false' },
    budgetB: { files: 1, bytes: 211, note: 'partial: false' },
    expected: [
      'definition src/rank.ts:87',
      'call src/compile.ts:55, imported at src/compile.ts:20 as from \'./rank.js\'',
      'test and re-export barrel',
    ],
    returned:
      'At 05ca857 the definition came back alone — 1 file, 211 excerpt bytes — and the call at src/compile.ts:55 was missed at both budgets.',
    lesson:
      'partial: false can tell you the list was not cut short; it cannot tell you the list contained everything that mattered. The TypeScript source spells the emitted .js name while the file on disk is rank.ts.',
    afterV010:
      'v0.1.0 probes the TypeScript twin of the written extension after the literal file was tried: 4 files, 596 B, with the caller at src/compile.ts:55.',
  },
  {
    id: 'pallets-flask',
    project: 'pallets/flask',
    commit: '7fff56f',
    commitSha: '7fff56f5172c48b6f3aedf17ee14ef5c2533dfd1',
    anchor: 'src/flask/cli.py',
    symbol: 'get_load_dotenv',
    badges: ['HIT WITH CAP', 'FIXED IN v0.1.0'],
    budgetA: { files: 4, bytes: 3977, note: 'partial, byte-limit:36; 32 rows' },
    budgetB: { files: 4, bytes: 7901, note: '68 rows' },
    expected: [
      'definition src/flask/helpers.py:35',
      'callers src/flask/app.py:623 and src/flask/cli.py:322',
    ],
    returned:
      'At 05ca857 the answer arrived as 32 evidence rows that collapse to 5 distinct findings (3,977 B spent, byte-limit:36), and as 68 rows at 8 files / 8,000 bytes.',
    lesson:
      'Rows are not callers. One finding was emitted once per import edge, and every repeat spent the same excerpt bytes again.',
    afterV010:
      'v0.1.0 de-duplicates after ranking: 5 rows, 927 B, partial: false.',
  },
  {
    id: 'go-chi-chi',
    project: 'go-chi/chi',
    commit: '71307f9',
    commitSha: '71307f9b7e4e9527638bc951c42b782cd1560331',
    anchor: 'mux.go',
    symbol: 'NewRouteContext',
    badges: ['MISS AT 05ca857', 'FIXED IN v0.1.0'],
    budgetA: { files: 2, bytes: 279, note: 'partial with no reason' },
    budgetB: { files: 2, bytes: 279, note: 'partial with no reason' },
    expected: [
      'definition context.go:33',
      'same-package call mux.go:55 (no import statement)',
      'test mux_test.go:1253',
    ],
    returned:
      'At 05ca857: context.go plus middleware/get_head.go, 2 files, 279 B at both budgets, partial: true with no partialReasons.',
    lesson:
      'A same-package non-test caller has no import edge, so it was never a candidate — and a partial flag without a reason tells a reader nothing.',
    afterV010:
      'v0.1.0 returns 4 files / 588 B at 4 files / 4,000 bytes with mux.go:55 and mux_test.go, and 5 files / 710 B complete at 8 files / 8,000 bytes.',
  },
];

/** FAQ on the page: questions and answers are the README's own FAQ, verbatim. */
export type DshFaqItem = { readonly question: string; readonly answer: string };

export const DSH_FAQ: readonly DshFaqItem[] = [
  {
    question: 'Does it run my tests?',
    answer: 'No. It returns a plan. verify stays a plan until an authorized runner executes it.',
  },
  {
    question: 'Does it send my code anywhere?',
    answer: 'No network, no model call, no telemetry. The only I/O is the bounded read of the workspace you point it at.',
  },
  {
    question: 'Do I need a language server?',
    answer:
      'No. With no LSP mounted the tool reports LSP_NOT_MOUNTED and answers from static analysis; the LSP path only adds resolution detail when a host provides one.',
  },
  {
    question: 'Which languages?',
    answer:
      'TypeScript/JavaScript, Python and Go are parsed as code. Other files are indexed as plain-text mentions, and a mention is never reported as a caller.',
  },
  {
    question: 'Why is the definition "ambiguous"?',
    answer:
      'More than one declaration with that name exists in the index. Reachability picked the one the anchor reaches; the others are listed in shadowed so you can see the choice.',
  },
  {
    question: 'Is this a replacement for my test suite or my type checker?',
    answer:
      "No. It chooses what to read; it does not prove behavior. The demo's behavior check exists to show the answer tracks reality, and it runs in disposable copies.",
  },
];

/** Limits of what THIS page shows (the README's own limits are quoted in the study above). */
export const DSH_PAGE_LIMITS: readonly string[] = [
  'The demo is a recorded replay of one local run at commit 05ca857. It is not analysis of the visitor’s repository: the page runs no code, fetches nothing and reads no local file.',
  'A GitHub release (v0.1.0) is published with the installable tarball, but no npm package exists at the time of writing, so install is from the release tarball or a clone — then dsh plugin add — which is what the README itself says.',
  'Two of the six probe repositories (pallets/flask, go-chi/chi) are unrelated third-party projects read as public source snapshots only: no adoption, support or endorsement by them is implied.',
  'The probe counts are excerpt bytes of returned evidence — not bytes scanned and not model input — and the README’s static-analysis limits (dynamic imports, runtime wiring, scan caps) apply to every case.',
];

/** Page metadata for /work/dsh-workbench-context (socialMeta takes the path). */
export const DSH_STUDY_META = {
  title: 'DSH Workbench Context — which files should your coding agent read before it edits a function?',
  description:
    'An independent MIT plugin for DeepSeek Harness: a symbol’s definition, callers and tests under a file and byte budget, with a recorded checkout demo and six pinned field-probe cases.',
  /** Own card, rendered by scripts/og-work-dsh.mjs with the site's existing renderer. */
  image: '/og/work/dsh-workbench-context.png',
  imageAlt: 'DSH Workbench Context — which files should your coding agent read before it edits a function?',
} as const;

/** Three more probe repositories are queued for this array — the renderer never depends on its length. */
export const DSH_PENDING_PROBES: readonly string[] = ['pallets/click', 'sindresorhus/ky', 'spf13/cobra'];

