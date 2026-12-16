import type { LifecycleStatus, VerificationLevel } from './model';

/**
 * Public-repository case studies (repositioning Stage 5, 2026-12-16): Bandpass and Credence.
 *
 * Every fact here was read from the public GitHub REST API on 2026-12-16 and from each
 * repository's README at the recorded sha (raw copy: docs/repositioning/raw/stage5-github-facts.json
 * and stage5-readme-<repo>.md). Quoted text is verbatim README wording. Nothing is added:
 * no feature, benchmark figure, user or integration that the README does not state. Benchmark
 * numbers are deliberately NOT quoted — they are not in docs/claims-register.md.
 *
 * English only: these pages live in the unlocalized shared tree (implementation plan §3).
 */

export type RepositoryStep = { readonly step: string; readonly detail: string };
export type RepositoryFact = { readonly label: string; readonly value: string };
export type RepositoryLink = { readonly label: string; readonly href: string };

export type RepositoryStudy = {
  readonly slug: string;
  readonly name: string;
  /** owner/name on GitHub. */
  readonly repository: string;
  readonly url: string;
  /** README blob sha the quotes were read from. */
  readonly readmeSha: string;
  /** GitHub "description" field, quoted. */
  readonly repoDescription: string;
  /** The README's own description of what the project is, verbatim. */
  readonly readmeQuote: string;
  /** How the README itself positions the project in one line (verbatim). */
  readonly tagline: string;
  /** 4–7 bullets, each from the README. */
  readonly steps: readonly RepositoryStep[];
  readonly version: string;
  readonly releasedOn: string;
  readonly releaseName: string;
  readonly license: string;
  readonly facts: readonly RepositoryFact[];
  /** Status statements as the README gives them. */
  readonly status: readonly string[];
  /** Limits as the README states them ("Honest limitations" / "Honest status"). */
  readonly limitations: readonly string[];
  /** What this page deliberately does not claim. */
  readonly notClaimed: readonly string[];
  readonly links: readonly RepositoryLink[];
  readonly lifecycle: LifecycleStatus;
  readonly verification: VerificationLevel;
  /** Date the repository facts were read from the public API. */
  readonly verifiedOn: string;
};

const OWNER = 'MajidAsghariTabrizi';
const VERIFIED_ON = '2026-12-16';

export const REPOSITORY_STUDIES: readonly RepositoryStudy[] = [
  {
    slug: 'bandpass',
    name: 'Bandpass',
    repository: `${OWNER}/bandpass`,
    url: `https://github.com/${OWNER}/bandpass`,
    readmeSha: 'c4ab7c26a51079e098e08a31ac678670b48187dd',
    repoDescription:
      'Context compiler for AI agents — build compact, evidence-aware Context Capsules from memory, state, files and tools over MCP. Compile context, don\'t concatenate it.',
    readmeQuote:
      'bandpass turns memory, state, files, git and evidence stores into the smallest context that still makes the task solvable — as an inspectable, provenance-aware Context Capsule delivered over MCP.',
    tagline: 'Memory stores information. bandpass decides what the agent should know now.',
    steps: [
      {
        step: 'Collect',
        detail:
          'Raw sources arrive through providers: static item files, the filesystem, git state, environment variables, mission checkpoints and credence claim exports. The provider contract is “report availability, yield items”.',
      },
      {
        step: 'Rank',
        detail:
          '“The task defines the passband — lexical relevance with a 180-day recency half-life; a single token collision is noise.”',
      },
      {
        step: 'Verify',
        detail:
          '“Authority × evidence → VERIFIED / CORROBORATED / OBSERVED / INFERRED / HEARSAY; on-topic hearsay is surfaced, not asserted.”',
      },
      {
        step: 'Resolve',
        detail:
          '“Duplicates collapse to their strongest source; supersession chains win; conflicts resolve by recency then authority, with the loser recorded — one current truth per subject.”',
      },
      {
        step: 'Compress',
        detail:
          '“Mission + unknowns reserved, facts in relevance order, every overflow rejected with its rank.”',
      },
      {
        step: 'Context Capsule',
        detail:
          'The output lists “known ✓ · uncertain ~ · unknown ? · superseded × · rejected ×”, with a rejection ledger that records why each item was cut. explain gives a per-item audit trail; diff shows what moved between two tasks.',
      },
      {
        step: 'Delivery',
        detail:
          '“Compilation is a pure, deterministic function of (task, items, budget) — same inputs, same capsule, every time.” bandpass “never calls a model and makes no LLM quality claims”. It ships as a CLI and as an MCP server with six read-only tools: context_compile, context_explain, context_diff, context_sources, context_budget, context_status.',
      },
    ],
    version: 'v0.1.0',
    releasedOn: '2026-10-10',
    releaseName: 'v0.1 — compile context, don\'t concatenate it',
    license: 'MIT',
    facts: [
      { label: 'Latest release', value: 'v0.1.0 (published 2026-10-10); package.json 0.1.0' },
      { label: 'Licence', value: 'MIT (LICENSE in the repository)' },
      { label: 'Runtime', value: 'Node >= 20' },
      { label: 'Package', value: 'Not yet on the npm registry — the README says to run it from GitHub until then' },
      { label: 'Last push', value: '2026-11-09 (GitHub API, pushed_at)' },
      { label: 'Repository read', value: `${VERIFIED_ON}, public GitHub API, no authentication` },
    ],
    status: [
      'Client matrix, as the README states it: a generic MCP client over stdio is VERIFIED by an automated protocol test in CI; Claude Code and Cursor are EXPERIMENTAL (“not yet tested end-to-end”); Codex, Cline, Gemini CLI and OpenCode are UNTESTED.',
      'The README’s benchmark runs on deterministic, seeded, synthetic corpora and says: “No LLM quality claims — none were measured.” Its figures are documented in the repository and are not reproduced on this page.',
      'Where it sits: bandpass consumes a credence claim export through a documented JSONL interface and “does not reimplement any of that”. It is “deliberately not a store: point it at yours”.',
    ],
    limitations: [
      '“Relevance is lexical, not semantic.” No embeddings in v0.1 — subject-match weighting, a noise gate and recency carry it, but “the DB moved” will not match “database migrated”. Pluggable rankers are on the roadmap.',
      '“Tokens are estimates” (4 chars ≈ 1 token). No tokenizer dependency, no model calls.',
      '“Conflicts resolve deterministically” (explicit supersession → recency → authority), “which is auditable but not wise — a human should look at SUPERSEDED rows.”',
      '“Providers are pull-based.” No watcher, no daemon, no background sync in v0.1.',
      '“No LLM quality numbers.” The README benchmarks context composition only.',
    ],
    notClaimed: [
      'No users, deployments or production use. The README states none, and none are claimed here.',
      'No benchmark figures. They are not in the site’s claims register, so this page quotes none.',
      'The interactive Lab linked from the README is a separate GitHub Pages site; this page does not describe its behaviour.',
    ],
    links: [
      { label: 'Repository', href: `https://github.com/${OWNER}/bandpass` },
      { label: 'README (quoted here)', href: `https://github.com/${OWNER}/bandpass/blob/main/README.md` },
      { label: 'Documentation folder', href: `https://github.com/${OWNER}/bandpass/tree/main/docs` },
      { label: 'Lab (GitHub Pages, linked from the README)', href: 'https://majidasgharitabrizi.github.io/bandpass/' },
    ],
    lifecycle: 'released',
    verification: 'PUBLICLY_VERIFIED',
    verifiedOn: VERIFIED_ON,
  },
  {
    slug: 'credence',
    name: 'Credence',
    repository: `${OWNER}/credence`,
    url: `https://github.com/${OWNER}/credence`,
    readmeSha: '1f143a97fbe5835a7608273ad6719aa5fe757d30',
    repoDescription:
      'Evidence-first agent memory and durable mission runtime — UNKNOWN states, immutable belief history, governed learning, and missions that survive kill -9. Zero-dependency TypeScript kernel.',
    readmeQuote:
      'credence is an evidence-first agent memory and durable mission runtime. Not a vector store, not a RAG pipeline, not an orchestrator — the layer underneath all of them: an append-only knowledge ledger where every belief carries its evidence, every correction preserves its history, every learning passes an authority gate, and every mission survives its process.',
    tagline: 'Most agents remember text. This one remembers evidence.',
    steps: [
      {
        step: 'Memory with epistemics',
        detail:
          '“A claim is not a string in a vector. It is a record”: text, a support grade (measured > inferred > reported), a basis, evidence links, a state (active | superseded | disputed) and a supersededBy list that “grows — never rewrites”.',
      },
      {
        step: 'UNKNOWN is a feature',
        detail:
          '“ask returns unknown — with the reason and the nearest rejected candidate — whenever coverage is below threshold or evidence is absent.”',
      },
      {
        step: 'History is immutable',
        detail:
          '“Corrections supersede. The old claim stays readable forever, linked to its replacement, with the contradiction event between them.”',
      },
      {
        step: 'Missions outlive processes',
        detail:
          '“Mission state is an append-only log on disk (keel). Kill the process; a fresh one folds the log and continues.” Mission state is operational state — “never automatically trusted knowledge”.',
      },
      {
        step: 'Learning has authority',
        detail:
          '“Agents may discover and propose. Only owner/lead commit durable knowledge. A denied commit is logged, not lost — the proposal waits for review.”',
      },
      {
        step: 'Architecture',
        detail:
          'Agents (worker, lead, watcher, operator) over a harness (lifecycle, tools, keel missions) over the brain (ask, explain, investigate, learn, pulse) over packs, each an append-only events.jsonl. “One process, one directory, zero dependencies. The event log is the database — no migrations, no server.”',
      },
      {
        step: 'Runnable proof',
        detail:
          'Four deterministic, local demo moments: unknown, contradiction, governed learning and kill-and-resume. “Every headline claim in this README has a test, a command, or a fixture behind it.”',
      },
    ],
    version: 'v0.2.1',
    releasedOn: '2026-10-09',
    releaseName: 'v0.2.1 — integration repaired, CI green',
    license: 'MIT',
    facts: [
      { label: 'Latest release', value: 'v0.2.1 (published 2026-10-09); package.json 0.2.1' },
      { label: 'Licence', value: 'MIT © 2026 Majid Asghari Tabrizi (README)' },
      { label: 'Runtime', value: 'Node >= 22.6' },
      { label: 'Dependencies', value: '0 (README badge and package.json: zero dependencies)' },
      { label: 'Last push', value: '2026-11-09 (GitHub API, pushed_at)' },
      { label: 'Repository read', value: `${VERIFIED_ON}, public GitHub API, no authentication` },
    ],
    status: [
      'WORKING + TESTED: the append-only claim ledger, supersession and provenance; the authority model (propose / deny / commit); durable missions with kill-and-resume, “single-process CLI scale”.',
      'WORKING + MEASURED: UNKNOWN detection (coverage and evidence gates); token-coverage retrieval — “deliberately simple; no embeddings yet”.',
      'WORKING: packs (domain stores) — “registry is minimal”.',
      'NOT IMPLEMENTED: the reflex / system-1 layer; LLM-backed collectors — “collectors are deterministic functions — bring your own model”.',
      'EXPERIMENTAL: the DeepSeek Harness integration, which the README describes as “an integration target, not a dependency”.',
      '“This is v0.2.1: a small, complete, honest kernel — not a platform. The gaps above are the roadmap.”',
    ],
    limitations: [
      '“Benchmarks are synthetic, seeded (deterministic), and honest — … Weak numbers stay published.” The figures live in the repository (bench/results.json) and are not reproduced on this page.',
      'Retrieval is token-coverage only; the README calls it “deliberately simple” and lists embeddings as not yet present.',
      'Durable missions are stated at single-process CLI scale; no multi-process or server deployment is claimed.',
      'Agents other than owner and lead cannot commit knowledge by design — a denied proposal waits for review.',
    ],
    notClaimed: [
      'No users, deployments or production use. The README states none, and none are claimed here.',
      'No benchmark figures. They are not in the site’s claims register, so this page quotes none.',
      'The demo domain (probe MNEMOSYNE-7) is fiction, as the README itself states.',
    ],
    links: [
      { label: 'Repository', href: `https://github.com/${OWNER}/credence` },
      { label: 'README (quoted here)', href: `https://github.com/${OWNER}/credence/blob/main/README.md` },
      { label: 'DeepSeek Harness integration (README-linked)', href: `https://github.com/${OWNER}/credence/tree/main/integrations/deepseek-harness` },
      { label: 'Contributing (README-linked)', href: `https://github.com/${OWNER}/credence/blob/main/CONTRIBUTING.md` },
    ],
    lifecycle: 'released',
    verification: 'PUBLICLY_VERIFIED',
    verifiedOn: VERIFIED_ON,
  },
];

export const REPOSITORY_STUDY_BY_SLUG: Readonly<Record<string, RepositoryStudy>> = Object.fromEntries(
  REPOSITORY_STUDIES.map((s) => [s.slug, s]),
);
