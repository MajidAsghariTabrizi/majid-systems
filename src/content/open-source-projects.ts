import type { LifecycleStatus, VerificationLevel } from './model';
import { DSH_PRODUCTION_COMMIT } from './dsh-workbench-context-cases';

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
/** DSH Workbench Context was read on 2026-12-22, the day its v0.1.0 fixes were merged. */
const DSH_VERIFIED_ON = '2026-12-22';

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
      'Evidence-first agent memory and durable mission runtime — UNKNOWN states, immutable belief history, governed learning, and missions that survive kill -9. TypeScript kernel.',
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
  {
    slug: 'dsh-workbench-context',
    name: 'DSH Workbench Context',
    repository: `${OWNER}/dsh-workbench-context`,
    url: `https://github.com/${OWNER}/dsh-workbench-context`,
    readmeSha: '9d7461743ad00753abd940fea9dc6051895dfc5a',
    repoDescription:
      'Trace a symbol through imports, aliases and tests under a file and byte budget. Independent DeepSeek Harness plugin with a local Node demo.',
    readmeQuote:
      'An independent, opt-in plugin for DeepSeek Harness that answers one question well: what do I need to read before I change this? It is static analysis with receipts: reachability through imports, re-exports and aliases; same-name declarations disclosed instead of confused; every file it returned counted against your budget. No model call, no network, no shell command, nothing written to your workspace.',
    tagline: 'what do I need to read before I change this?',
    steps: [
      {
        step: 'Bounded index',
        detail:
          'The indexer walks a bounded slice of the workspace (directory, file, size and time caps), resolves imports and re-exports per language, and records where each declaration lives.',
      },
      {
        step: 'Caller means import and use',
        detail:
          'a file that imports the symbol (directly, through a re-export, or under an alias) and uses it; the reason names the call line, not the import line',
      },
      {
        step: 'Rank under a budget',
        detail:
          'The selector ranks the definition, callers, re-exporters and related tests against your anchor and symbol, then fills the file and byte budget in rank order — so a file found late can still rank first, and what does not fit is reported as omitted.',
      },
      {
        step: 'Disclose same-name declarations',
        detail:
          'More than one declaration with that name exists in the index. Reachability picked the one the anchor reaches; the others are listed in shadowed so you can see the choice.',
      },
      {
        step: 'Answer and plan, nothing run',
        detail:
          'The plugin plans commands and returns them; it never runs one. Running the suggested test command is your decision, in your terminal.',
      },
      {
        step: 'Read-only',
        detail:
          'Read-only. The tool has no write path. .env files, key and credential files, secret directories, node_modules and build output are never read; only relative paths inside the workspace are accepted.',
      },
      {
        step: 'Deterministic',
        detail:
          'Same request, same answer — no timings, no ordering by clock, no randomness. A test asserts the transcript carries no wall-clock value.',
      },
    ],
    version: 'v0.1.0',
    releasedOn: '2026-12-22',
    releaseName: 'v0.1.0 — know which files to read before you edit a function (GitHub release, tag v0.1.0, published 2026-12-22)',
    license: 'MIT',
    facts: [
      { label: 'Version', value: 'v0.1.0 — GitHub release and tag published 2026-12-22; package.json 0.1.0; the release attaches the installable tarball and its SHA-256' },
      { label: 'Licence', value: 'MIT (LICENSE in the repository)' },
      { label: 'Language', value: 'JavaScript' },
      { label: 'Runtime', value: 'Node.js 22 or newer; runtime dependencies 0 (README badges)' },
      {
        label: 'Package',
        value: 'npm publication pending at the time of writing — the name is not on the npm registry, and the README says the package is not on npm yet',
      },
      {
        label: 'GitHub release',
        value: 'v0.1.0, published 2026-12-22 (GitHub API): one release, one tag, three assets — the npm tarball, SHA256SUMS.txt and the six-repository field probe output',
      },
      { label: 'Tests', value: 'npm test — 89 of 89 tests pass (re-measured 2026-12-22, Node 24.23.0)' },
      {
        label: 'Repository read',
        value: `${DSH_VERIFIED_ON}, public GitHub API and the README at the production commit ${DSH_PRODUCTION_COMMIT.slice(0, 7)}, no authentication`,
      },
      { label: 'Last push', value: '2026-12-22 (GitHub API, pushed_at)' },
    ],
    status: [
      'The README records its own measured block: gates gold 30/30 · broken 30/30 · unseen 12/12 · caps 150/150. Those are gate pass counts rendered from the committed report (bench/results/offline.json), which npm test drift-checks like the transcripts.',
      'The benchmark does not measure whether a model chooses the tool or fixes more bugs: the live trial protocol is in bench/live/PROTOCOL.md and has not been run — no live result is claimed anywhere in this repository.',
      'The shipped demo transcript is asserted in scripts/demo.mjs, and npm test re-runs it and compares the block above line by line, so it cannot drift silently.',
      'Field probe (docs/field-notes.md): six pinned public-repository snapshots, one request each at 4 files / 4,000 bytes and at 8 files / 8,000 bytes. Two misses at commit 05ca857 (bandpass, go-chi/chi) and one duplicate-row finding (pallets/flask) were fixed in v0.1.0. All six cases are on /work/dsh-workbench-context.',
      'Independent community project. DeepSeek does not maintain or endorse this plugin.',
    ],
    limitations: [
      'Limits are real and stated: dynamic imports and runtime wiring are invisible to static analysis; a file past a scan cap may be missing entirely; a comment or a string that mentions the name is never a caller; a byte cap can truncate the evidence set. Treat callers as leads and verify.',
      'TypeScript/JavaScript, Python and Go are parsed as code. Other files are indexed as plain-text mentions, and a mention is never reported as a caller.',
      'It chooses what to read; it does not prove behavior. The demo’s behavior check exists to show the answer tracks reality, and it runs in disposable copies.',
      'Install is from a clone: the package is not on npm yet, so docs/install.md packs a tarball and adds it to a profile.',
      'A missed caller is expected sometimes: the README asks for the minimal import shape, the definition you expected and the result you got (with credentials and private code removed).',
    ],
    notClaimed: [
      'No users, deployments or production use. The README states none, and none are claimed here.',
      'No benchmark quality scores. The repository’s benchmark table is not reproduced on this page; this page quotes the gate counts the README states and the file and byte counts of returned evidence recorded in docs/field-notes.md.',
      'No DeepSeek endorsement: the README states the plugin is an independent community project that DeepSeek does not maintain or endorse.',
      'No npm package is claimed: the name is not on the npm registry at the time of writing, so installation is from the release tarball or a clone. The GitHub release v0.1.0 and its tag are real and linked from this page.',
      'The two third-party repositories in the field probe (pallets/flask, go-chi/chi) were read as public source snapshots only: no adoption, support or endorsement by those projects is implied.',
    ],
    links: [
      { label: 'Repository', href: `https://github.com/${OWNER}/dsh-workbench-context` },
      {
        label: 'README (quoted here, pinned at the production commit)',
        href: `https://github.com/${OWNER}/dsh-workbench-context/blob/${DSH_PRODUCTION_COMMIT}/README.md`,
      },
      {
        label: 'GitHub release v0.1.0 — notes, tarball, SHA-256 and the field-probe output',
        href: `https://github.com/${OWNER}/dsh-workbench-context/releases/tag/v0.1.0`,
      },
      {
        label: 'CHANGELOG — the 0.1.0 entry',
        href: `https://github.com/${OWNER}/dsh-workbench-context/blob/${DSH_PRODUCTION_COMMIT}/CHANGELOG.md`,
      },
      {
        label: 'Install guide (docs/install.md)',
        href: `https://github.com/${OWNER}/dsh-workbench-context/blob/${DSH_PRODUCTION_COMMIT}/docs/install.md`,
      },
      {
        label: 'Field notes — the six pinned probe cases (docs/field-notes.md)',
        href: `https://github.com/${OWNER}/dsh-workbench-context/blob/${DSH_PRODUCTION_COMMIT}/docs/field-notes.md`,
      },
    ],
    lifecycle: 'released',
    verification: 'PUBLICLY_VERIFIED',
    verifiedOn: DSH_VERIFIED_ON,
  },
];

export const REPOSITORY_STUDY_BY_SLUG: Readonly<Record<string, RepositoryStudy>> = Object.fromEntries(
  REPOSITORY_STUDIES.map((s) => [s.slug, s]),
);
