export type ProjectCategory = 'flagship' | 'supporting' | 'fork' | 'experiment';
export type ProjectStatus =
  | 'production-live'
  | 'production-no-alpha'
  | 'retired'
  | 'active-development'
  | 'archived'
  | 'reference-implementation'
  | 'released'
  | 'fork';

export type ProjectMetric = { label: string; value: string };

/**
 * Evidence level of what a project page claims (repositioning Stage 5, owner decision D5).
 * Must agree with the EVIDENCE registry in src/content/model/index.ts — test/work.test.ts enforces it.
 *  PUBLICLY_VERIFIED: a public artifact carries the claim.
 *  OWNER-ATTESTED:    stated by the builder; not independently reproducible today.
 *  DEMONSTRATION:     illustrative only.
 */
export type VerificationLevel = 'PUBLICLY_VERIFIED' | 'OWNER-ATTESTED' | 'DEMONSTRATION';

export type Project = {
  slug: string;
  name: string;
  category: ProjectCategory;
  status: ProjectStatus;
  statusLabel: string;
  oneLiner: string;
  thesis: string;
  problem: string;
  whatIBuilt: string[];
  whyItMatters: string;
  hasArchitecture: boolean;
  hasPipeline: boolean;
  hasSafety: boolean;
  decisions: string[];
  whatFailed: string[];
  technicalImplementation: string[];
  productImplications: string[];
  lessons: string[];
  currentState: string;
  githubUrl: string;
  languages: string[];
  metrics?: ProjectMetric[];
  topics?: string[];
  dates: { started: string; latest?: string };
  parent?: string;
  /** Evidence level of the claims on this page. */
  verification: VerificationLevel;
  /** Scope of the evidence only — what it shows and does not show. Never a result. */
  evidence: { shows: string[]; doesNotShow: string[] };
  /** Stated limits of the project as published (lifecycle, attestation, scope). */
  limitations: string[];
  /** Where a reader can inspect the system, and what is not public. */
  inspect: string;
  /** Optional note on a headline figure quoted on the page (Phoenix count, D5). */
  figure?: { heading: string; body: string[] };
};

export const PROJECTS: Project[] = [
  {
    slug: 'phoenix',
    name: 'Phoenix',
    category: 'flagship',
    status: 'retired',
    statusLabel: 'Retired 2026-09-17 — disciplined shutdown, measured negative result',
    oneLiner:
      'Fail-closed financial intelligence and execution system for Arbitrum — retired 2026-09-17 after measurement, with the negative result kept public.',
    thesis:
      'A profitable-looking opportunity is irrelevant if the underlying state is uncertain. Phoenix exists to keep intelligence, authority, and execution strictly separate — and to refuse action until every gate agrees. It refused so consistently that no opportunity ever cleared the economics: that measurement is the result.',
    problem:
      'Most on-chain trading systems are described as strategy code. In production they must coordinate real-time event ingestion, on-chain state, independent RPC evidence, exact economics, signer and nonce safety, single-transaction authority, receipts, reconciliation, monitoring, and incident recovery. Phoenix treats all of those as one product and one control system.',
    whatIBuilt: [
      'A multi-language production system across Rust (engine, executor, RPC gateway, supervisor), Go (feed ingestor, atlas observer, recorder), Python (release controller, monitoring, reporting), and Solidity (on-chain executor with minimum-profit guards).',
      'Three independently armed revenue lanes: Aave V3 liquidation, Atlas auction solver, and origin-aware DEX arbitrage research.',
      'A fail-closed decision pipeline: ingest → normalize → prefilter → exact validation → dual-provider agreement → conservative economic gate → global submission lock → single-transaction execution → receipt reconciliation → realized PnL.',
      'A protected release model with immutable image build, manifest, preflight, candidate rehearsal, evidence mode, burn-in, and explicit owner activation before any revenue lane becomes live.',
      'Production observability across release SHA, container health, provider identity, signers (without keys), controls, candidate counts, expected vs realized PnL, loss-cause ledger, and protected rollback.',
    ],
    whyItMatters:
      'The system explicitly refuses to count submission as profit. Realized net PnL after every actual cost — gas, L1 data, flash premium, ordering, slippage, model reserve — is the only authority. When measurement showed that no opportunity would ever clear the economic gates on the targeted pools, the system was retired rather than loosened. That honesty is the design.',
    hasArchitecture: true,
    hasPipeline: true,
    hasSafety: true,
    decisions: [
      'Strict separation of intelligence (signals) and authority (execution) — the engine computes; only the executor may sign.',
      'Conservative economics by default: every cost is modeled, including L1 data, flash premium, ordering cost, and an explicit risk reserve.',
      'Block-pinned dual-provider agreement — never trust one RPC source for a state-dependent decision.',
      'Independent revenue lanes with their own armed / kill-switch / loss-limit / floor / epoch.',
      'Integer arithmetic for token amounts, sqrt prices, ticks, liquidity, gas, and PnL.',
      'No floating-point on any on-chain quantity or opportunity accounting.',
      'Submit at most one revenue transaction at a time, regardless of lane.',
      'Protected release model: immutable build, manifest, preflight, rehearsal, evidence mode, burn-in, then explicit owner activation.',
      'Realized PnL only after receipt and balance reconciliation — never after submission.',
      'Public defaults remain safe; production secrets and activation authority live server-side.',
    ],
    whatFailed: [
      'Early prototypes signed and broadcast directly when a modelled spread crossed a threshold — model, state, pool identity, fee tier, and signer boundary were not independent. That surface had to be rebuilt from the evidence layer up.',
      'Wide initial scope (triangular routes, CEX strategies, sandwiching, blind scanning) created too much surface and too little truth. The scope was narrowed to lanes that could be evaluated against explicit evidence.',
      'The long-tail residual observer was activated for LINK/WETH and similar pairs, but the available upstream providers did not support debug_traceTransaction. That lane remained research and was not promoted to execution.',
      'A healthy production system can sit in FULL_LIVE_NO_ALPHA for extended periods. That is not failure; it is the system refusing to act without authority. Recognizing this state took time.',
    ],
    technicalImplementation: [
      'Rust core (phoenix-engine, live-executor, rpc-gateway, economic-supervisor, recorder, replay, fork-sandbox) — latency-critical path contains no Python.',
      'Go services (feed-ingestor, atlas-observer, aave-liquidation-hunter, recorder, shadow-dispatcher) for ordered event normalization and observation.',
      'Python release controller, validation, monitoring, and reporting tooling.',
      'Solidity PhoenixExecutor contract with minimum-profit guards.',
      'PostgreSQL as durable control and economic truth; NATS JetStream as internal transport; Prometheus for metrics; Streamlit dashboard for bounded operator visibility.',
      'Docker Compose orchestration across ingestion, decision, execution, recorder, shadow, database, messaging, metrics, dashboard.',
      'GitHub Actions + protected release controller + immutable artifact delivery.',
      'Arbitrum One as the execution network; Aave V3 as the liquidation market and flash provider; Atlas as the auction / solver opportunity stream.',
    ],
    productImplications: [
      'A live production system may legitimately not trade. The product must communicate this honestly to operators, partners, and reviewers.',
      'Every external metric a dashboard shows — gas, latency, RPC quality — is downstream. The product is realized net PnL after reconciliation.',
      'Risk controls are not an overlay; they are the architecture. Lane isolation means a researcher lane cannot accidentally take capital from a revenue lane.',
      'A protected release pipeline is a product capability, not a CI concern. Without it, "live" is not a meaningful word.',
    ],
    lessons: [
      'Reliability beats cleverness. A profitable-looking opportunity is irrelevant if the underlying state is uncertain.',
      'Economic correctness matters more than technical correctness. A strategy can be technically correct and economically wrong.',
      'Production is part of the product. Deployment, rollback, observability, and reconciliation are product capabilities — not afterthoughts.',
      'Separate intelligence from authority. The engine should not hold the keys, and the executor should not pick the opportunity.',
      'Fail-closed is different from fast. When execution has real consequences, uncertainty must reduce authority rather than trigger action.',
      'Honest state naming matters. FULL_LIVE_NO_ALPHA is a valid terminal state. Pretending otherwise is how systems become fragile.',
    ],
    currentState:
      'Retired on 2026-09-17 after a measured evaluation of the targeted opportunities. No opportunity cleared the required economic and safety gates, and no revenue transaction was executed. The architecture, decision record and negative result remain available as a case study. Retirement is the final recorded outcome; this project is no longer presented as a running production system.',
    githubUrl: 'https://github.com/MajidAsghariTabrizi/anti-gravity-phoenix-v4',
    languages: ['Rust', 'Python', 'Go', 'Solidity', 'PLpgSQL', 'TypeScript', 'Shell', 'Dockerfile'],
    topics: [
      'aave-v3',
      'arbitrum',
      'atlas-auction',
      'dex-arbitrage',
      'fail-closed',
      'financial-infrastructure',
      'liquidation',
      'mev',
            'rust',
    ],
    dates: { started: '2025-11', latest: '2026-09' },
    // Owner decision D5 (2026-12-16): the shadow-decision count is attested by the owner.
    // The public DECISION_LEDGER.ndjson holds two entries; GATE_STATUS.json and the public
    // shadow reports carry no total, so the figure is not reproducible from public artifacts.
    verification: 'OWNER-ATTESTED',
    figure: {
      heading: 'What the 39,538 figure represents',
      body: [
        '39,538 is the number of shadow decisions recorded by the system during its run: opportunities that passed through the pipeline while execution authority stayed closed.',
        'No live orders were submitted and no capital moved. The figure counts decisions considered and refused, not trades.',
        'The figure is attested by the owner. The public decision ledger carries two entries and the public gate status and shadow reports carry no total, so the count cannot be reproduced from public artifacts today.',
      ],
    },
    evidence: {
      shows: [
        'The architecture described on this page — the fail-closed pipeline, dual-provider agreement, economic gates and the protected release model — is documented in the public repository.',
        'A measured negative result: no opportunity cleared the required economic and safety gates, and no revenue transaction was executed before retirement on 2026-09-17.',
        'The shadow-decision count as attested by the owner (see the note above).',
      ],
      doesNotShow: [
        'Any executed revenue transaction or realized profit. None happened; that is the result, not a gap in the record.',
        'An independently reproducible count. The 39,538 figure is the owner’s attestation, not a public artifact.',
        'A client deployment. Phoenix was the builder’s own system; no customer used it.',
        'That the opportunity set is exhausted beyond the pools and lanes that were targeted.',
      ],
    },
    limitations: [
      'A retired experiment. The system was retired on 2026-09-17 and is no longer presented as a running production system.',
      'A measured negative result, kept public on purpose. It is not evidence of a profitable strategy.',
      'Not a client deployment.',
      'The 39,538 count is attested by the owner and is not independently reproducible today.',
      'The public repository is not archived and its README still describes the system in the present tense; the corrected README, archive and licence are pending with the owner.',
    ],
    inspect:
      'The public repository (github.com/MajidAsghariTabrizi/anti-gravity-phoenix-v4) holds the README, the architecture notes and the evidence folder. The README has not yet been updated to record the retirement; this page carries the current status.',
  },
  {
    slug: 'smart-trader',
    name: 'Smart Trader',
    category: 'flagship',
    status: 'archived',
    statusLabel: 'Archived · data frozen 2026-09-23',
    oneLiner:
      'A decision-intelligence trading system: market structure, behavior signals, and explicit risk gates.',
    thesis:
      'A trading system is not a strategy. It is the integration of market data, behavior intelligence, decision logic, risk gates, and a UI that lets a human — or an automated supervisor — trust what the system is doing.',
    problem:
      'Most trading prototypes fail the same way: they conflate signal with action. Smart Trader was built to keep them apart — to model market structure honestly, to expose every decision with its reasons, to bound risk per trade and per regime, and to survive the boring parts of being a real product.',
    whatIBuilt: [
      'A FastAPI backend with a continuous trading loop, SQLite-backed durable state, and a vanilla-JS dashboard served as static files.',
      'A multi-provider market data layer with explicit fallback (Wallex → CoinGecko → CoinCap), normalized candle schema, and per-provider health.',
      'A SignalEngine that combines trend, momentum, mean-reversion, breakout channels with ADX gating, ATR-based stops, regime scaling, and behavior intelligence as an additional weighted channel.',
      'A risk model that sizes positions against equity, applies per-trade and per-regime caps, and rejects actions that would breach daily loss limits.',
      'A staged deployment (production + staging subdomains, separate systemd services, separate ports, separate databases) and a deliberate non-modification contract with the live trading engine.',
    ],
    whyItMatters:
      'Smart Trader is the project where the constraint of "must run for real, every day, with real money" stops being optional. It taught me that a clean strategy is not the deliverable — the deliverable is the system that survives contact with a live market, bad data, and an operator who has to sleep.',
    hasArchitecture: true,
    hasPipeline: false,
    hasSafety: false,
    decisions: [
      'Multi-provider market data with explicit fallback and per-provider health — never trust a single feed.',
      'Behavior intelligence as a weighted channel, not a black box override.',
      'Risk gates before every position change, not after.',
      'Regime-aware thresholds so the same signal in a high-volatility regime cannot trigger the same action as in a low-volatility one.',
      'Hard separation between strategy logic (trading_logic.py) and infrastructure (web_app.py, owner_api.py) — the strategy can be reasoned about in isolation.',
      'Staging subdomain with its own service, port, and database; no shared state with production.',
      'No silent refactors of the live engine. Add new endpoints and tables additively, never mutate the contract that production depends on.',
    ],
    whatFailed: [
      'A first dashboard tried to do too much in one screen. It was rebuilt into a layered structure: landing for first impression, dashboard for the human in operations, app for power use.',
      'Initial risk gating was per-decision only. It became clear the system needed per-day loss limits and per-regime caps — without them, a low-quality streak drained equity even when individual trades were "correct".',
      'The market data layer initially assumed one provider would always be available. The first live outage made the fallback contract non-negotiable.',
      'A version of behavior intelligence was bolted onto the engine without an interface. It became ungovernable. The new version is a bounded weighted channel with explicit scoring.',
    ],
    technicalImplementation: [
      'Python 3.12 with FastAPI for HTTP, sqlite3 for durability, vanilla JS + CSS for the UI.',
      'SignalEngine with DecisionContext, StrategyParams, Account, Position dataclasses.',
      'MarketDataProvider interface with WallexProvider as primary and HTTP-based fallback providers.',
      'Behavior engine as a separate module with explicit score, bias, and provider list fields on the decision context.',
      'systemd services: smarttrader-api (HTTP), smarttrader-bot (decision loop); staging duplicates on different ports and databases.',
      'nginx reverse proxy: /api/* → :8000, static/* served from disk, /dashboard served from disk.',
      'GitHub Actions deploy-prod / deploy-stg with rollback artifact, DB backup, schema ensure, restart, and smoke tests.',
      'Telegram integration for outbound notifications.',
    ],
    productImplications: [
      'A trading product is as much about trust as about edge. Operators must be able to answer "what is the system doing right now, and why?" in one screen.',
      'The boring parts of a trading product — observability, rollback, staged deploys, additive endpoints — are what separate a prototype from a system.',
      'Risk gates must be visible. A trade that the system did not take is more important than a trade it did.',
      'A UI is a contract. Once shipped to operators, every behavior change must respect that contract or signal a migration.',
    ],
    lessons: [
      'Product thinking changes engineering. Architecture exists because of a user, business, or system problem, not because a technology is fashionable.',
      'Behavior intelligence without an interface is technical debt waiting to happen. Every non-core module deserves a typed contract.',
      'Operators are users too. The system has to be operable, not just correct.',
      'Refusing a trade is a first-class product action, not the absence of one.',
      'Staging is a feature, not a courtesy. A second environment catches the failures you did not know to test for.',
    ],
    currentState:
      'Archived. The production market data stream (Wallex) became unreachable and the last durable trading event was recorded 2026-09-23T13:35:37Z; the feed had already been reporting itself as stale for weeks before that. The system — decision engine, provider abstraction, behavior intelligence, UI, and its databases — is preserved unchanged on the server as an honest case study of what worked and what the log caught. It is deliberately not presented as live. Any successor would be designed on a different data architecture first.',
    githubUrl: 'https://github.com/MajidAsghariTabrizi/smart-trader',
    languages: ['Python', 'HTML', 'CSS', 'JavaScript', 'Shell'],
    dates: { started: '2025-11', latest: '2026-09' },
    verification: 'OWNER-ATTESTED',
    evidence: {
      shows: [
        'The system as built: a FastAPI backend, a continuous trading loop, multi-provider market data with explicit fallback, risk gates and a staged deployment — in the public repository.',
        'A durable record up to the last trading event at 2026-09-23T13:35:37Z, as attested by the builder. The system and its databases are preserved unchanged on the server.',
      ],
      doesNotShow: [
        'Live operation. The production market data stream became unreachable, and the feed had been reporting itself as stale for weeks before that.',
        'Profitability. No performance result is claimed for Smart Trader on this page.',
        'The preserved server state itself. The repository holds the code, not the running system or its logs.',
      ],
    },
    limitations: [
      'Archived, with its data frozen on 2026-09-23. It is deliberately not presented as live.',
      'Owner-attested: the archive, the freeze date and the preserved state are stated by the builder, not independently audited.',
      'The public repository has no README and no licence.',
      'Any successor would be designed on a different data architecture first.',
    ],
    inspect:
      'The public repository (github.com/MajidAsghariTabrizi/smart-trader) holds the code. The archived system, its databases and logs are preserved on the server and are not public; the archive is owner-attested.',
  },
  {
    slug: 'free-best-router',
    name: 'Free Best Router',
    category: 'flagship',
    status: 'released',
    statusLabel: 'MIT · v0.1.0 released',
    oneLiner:
      'One OpenAI-compatible endpoint that automatically discovers, ranks, and routes to the best available free AI model.',
    thesis:
      'Free AI models are amazing and they are a mess — unreliable, rate-limited, fragmented across many providers, and changing weekly. Hardcoding one model means accepting that model\'s failures. Routing dynamically, with explicit scoring and bounded failure, turns the mess into a stable endpoint.',
    problem:
      'Every free-model provider exposes a different catalog, a different API contract, and a different failure mode. A consumer that wants "the best answer I can get right now, from the free tier, without manual failover" has no good primitive. Free Best Router is that primitive.',
    whatIBuilt: [
      'A Node.js (≥22) OpenAI-compatible router that exposes a single /v1/chat/completions endpoint.',
      'A discovery layer that fetches each provider\'s free model catalog at startup and normalizes it.',
      'A health-check warm-up at boot and continuous runtime scoring using capability, reliability, latency, and context fit.',
      'A Wilson lower bound on success rate with Bayesian shrinkage for under-sampled candidates.',
      'Per-failure-type cooldowns (8 min for 429, 1 h for 404) with exponential backoff and per-type caps.',
      'Smart exploration: a small fraction of requests probe non-incumbent healthy candidates so the winner does not ossify.',
      'Bounded failover: up to 4 attempts per request with a hard wall-time cap, returning 502 / 429 with next_eligible_model and Retry-After when the pool is empty.',
      'DeepSeek Harness first-class integration via OpenAI-compatible provider config.',
      '52 deterministic unit tests, GitHub Actions CI, zero telemetry, self-hosted, MIT-licensed.',
    ],
    whyItMatters:
      'It removes the single biggest operational tax of using free LLMs at scale: the manual failover loop. Once you have one endpoint that picks the best currently-healthy model and degrades safely, the rest of your application stack stops caring about provider churn.',
    hasArchitecture: true,
    hasPipeline: false,
    hasSafety: false,
    decisions: [
      'OpenAI-compatible on the input, OpenAI-compatible on the output — zero lock-in for callers.',
      'Free-only by default. Paid models are opt-in, never the default.',
      'Wilson lower bound over raw success rate — prevents brand-new or rarely-used models from winning on a small sample.',
      'Exploration is bounded and observable (x-free-router-explored response header).',
      'Every completion returns x-free-router-model so the caller knows which underlying model was actually picked.',
      'Zero telemetry. The router does not phone home.',
      '52 deterministic unit tests instead of mocks against a real provider — the test surface is the routing logic itself.',
      'Self-hostable. Provider keys stay on the machine that runs the router.',
    ],
    whatFailed: [
      'A first version used a simple weighted score. Under low traffic, brand-new models with no real evidence would briefly win on capability alone. Wilson lower bound fixed that.',
      'A first version tried to remember failures globally. With many providers and many model IDs, that grew unmanageable. The new version is per-model-per-failure-type with explicit cooldowns.',
      'A first version attempted streaming passthrough naively and lost tool_calls and finish_reason. The new version preserves both end-to-end.',
    ],
    technicalImplementation: [
      'Plain Node.js ≥22, ESM modules, minimal runtime surface.',
      'Provider modules each behind a small adapter that exposes the same shape.',
      'In-memory catalog + per-model health / score / cooldown state, refreshed on demand.',
      'OpenAI-compatible request and response schema, with custom response headers (x-free-router-*) for observability.',
      'Streaming SSE passthrough with finish_reason and tool_calls captured from upstream.',
      'GitHub Actions CI running the deterministic test suite.',
      'MIT-licensed, npm-installable, ready to drop into DeepSeek Harness via a small settings.yaml snippet.',
    ],
    productImplications: [
      'One stable interface in front of a churning ecosystem is a product surface in its own right.',
      'Calling out which model actually answered is not optional — it is the difference between a debuggable system and a black box.',
      'A small test surface that exercises routing logic deterministically is more valuable than a large test surface that depends on live provider availability.',
    ],
    lessons: [
      'Abstractions earn their keep by absorbing change. The router absorbs provider churn; the caller does not have to.',
      'A score is only meaningful if you can defend it under low data. Use a confidence interval, not a point estimate.',
      'Failover has to be bounded. Without a wall-time cap, a stall in one provider cascades into a stall in your service.',
      'Telemetry is a product decision, not an engineering default. Shipping with zero telemetry is a feature when the caller is the operator.',
    ],
    currentState:
      'v0.1.0 released. Public, MIT-licensed, 52 deterministic unit tests, GitHub Actions CI green, DeepSeek Harness first-class integration shipped. Featured on the DSH "Show Your Plugins!" board.',
    githubUrl: 'https://github.com/MajidAsghariTabrizi/free-best-router',
    languages: ['JavaScript', 'TypeScript'],
    topics: [
      'ai',
      'ai-agents',
      'ai-router',
      'cerebras',
      'deepseek',
      'deepseek-harness',
      'developer-tools',
      'free-ai',
      'free-llm',
      'groq',
      'llm',
      'llm-gateway',
      'llm-router',
      'mistral',
      'model-routing',
      'openai-compatible',
      'openrouter',
    ],
    dates: { started: '2026-08', latest: '2026-09' },
    verification: 'PUBLICLY_VERIFIED',
    evidence: {
      shows: [
        'The public repository: the router code, its offline test suite (52 tests) and the CI configuration that runs it.',
        'Release v0.1.0 under the MIT licence, installable from the repository.',
      ],
      doesNotShow: [
        'Production usage at scale. No deployment or traffic figures are claimed for the router.',
        'Routing quality against real providers. The test suite runs offline on deterministic fixtures; no benchmark of answer quality is published.',
        'A stable list of available models. Free providers change their catalogs and limits frequently.',
      ],
    },
    limitations: [
      'A released v0.1.0 open-source project, self-hosted. It is not a hosted service.',
      'State is in-memory. Persistent on-disk state is on the README roadmap, not shipped.',
      'The router does not validate inbound requests; the README advises an authentication proxy before exposing it beyond a trusted network.',
    ],
    inspect:
      'The public repository (github.com/MajidAsghariTabrizi/free-best-router) holds the code, the test suite, CI, examples and the DeepSeek Harness configuration.',
  },
  {
    slug: 'universal-engineering-agent',
    name: 'Universal Engineering Agent',
    category: 'flagship',
    status: 'reference-implementation',
    statusLabel: 'MIT · reference implementation',
    oneLiner:
      'A profile-agnostic, runnable, MIT-licensed reference implementation of an engineering-agent operating-kernel contract.',
    thesis:
      'Most engineering-agent prompts grow until they are unmaintainable. The kernel of what every agent needs to ship reliable work is small. The product-specific knowledge — which language, which deployment policy, which safety tier — belongs in a profile, not in the kernel.',
    problem:
      'Engineering agents accumulate tribal knowledge in their system prompts until the prompts are 4,000 tokens of opaque context no one outside the author can reuse. The Universal Engineering Agent (UEA) is the opposite direction: it is intentionally small and intentionally profile-agnostic.',
    whatIBuilt: [
      'A 9-stage operating kernel contract: inspect → plan → implement → verify → classify → recover → test → generalize + hygiene.',
      'A staged verification runner (STATIC → UNIT → INTEGRATION → RUNTIME → DOMAIN) with stable failure classification.',
      'A 10-class error-code classifier with bounded retry and non-retryable fall-through.',
      'A checkpoint system that records objectives, known / unknown / hypotheses / decisions / files-changed / tests-run / blockers / next-action.',
      'A profile-driven runtime so the kernel stays vendor-neutral and project-specific knowledge lives in profiles.',
      'A self-contained CLI: uea inspect / plan / verify / classify / test / scan.',
      '31 self-tests for the agent\'s own code, plus a pre-publish secret / PII scanner.',
      'Documentation suite: operating kernel, architecture, missions, integration, roadmap, security.',
      'Zero runtime dependencies, plain Node.js ≥18.17, MIT-licensed.',
    ],
    whyItMatters:
      'It is the smallest possible reusable shell an LLM-driven engineering agent can sit inside and still be production-safe. It can be used standalone, alongside the DeepSeek Harness `dsh-universal-harness-core` plugin, or alongside free-best-router. It is intentionally not a product — it is a contract.',
    hasArchitecture: true,
    hasPipeline: false,
    hasSafety: false,
    decisions: [
      'Profile-agnostic on purpose. The kernel is what every agent needs; the profile is what a specific project needs.',
      'Zero runtime dependencies. Every dependency is a future maintenance liability.',
      'Self-tests are first-class — the test stage tests the agent\'s own code, the verify stage tests the user\'s code.',
      'Stable 10-class failure taxonomy so retries are bounded and fall-through is explicit.',
      'Checkpoints are JSON-lines on disk, not in a database — easy to inspect, version, and replay.',
      'A pre-publish scanner that fails the build on secrets / PII, run on every commit.',
      'No vendor SDKs, no Graphify dependency, no cloud lock-in. The production plugin in DeepSeek Harness provides those; the kernel contract does not require them.',
    ],
    whatFailed: [
      'Earlier attempts to ship "the one true agent prompt" became unmaintainable fast. The split into a small kernel + a project-specific profile was the direct response.',
      'Early failure handling tried to be clever. The classifier now returns one of ten stable codes and that is it — reasoning is bounded and explicit.',
      'A first version stored checkpoints in a database. That made "show me what the agent did yesterday" much harder than it needed to be. JSON-lines on disk are the right primitive.',
    ],
    technicalImplementation: [
      'Plain Node.js ≥18.17, ESM, no runtime dependencies.',
      'CLI bin/uea.mjs exposing inspect, plan, verify, classify, test, scan.',
      'Modular kernel with one file per stage plus a hygiene tracker.',
      'Self-tests under test/ run with node --test.',
      'Documentation under docs/ covering the operating kernel, architecture, missions, integration, roadmap, and security.',
      'Example profiles and missions under examples/ and profiles/.',
      'CI that runs the self-tests and the secret / PII scanner on every commit.',
      'MIT license, npm-installable, public registry ready.',
    ],
    productImplications: [
      'A reference implementation is a contract others can build on without asking permission.',
      'A small, well-scoped kernel with documented profiles is more useful than a large, opinionated framework.',
      'Tooling that the author themselves uses every day (a scanner, a test runner, a classify command) compounds over time.',
    ],
    lessons: [
      'Split what is universal from what is specific. Universal lives in the kernel; specific lives in the profile.',
      'A failure taxonomy is a product surface. Stable codes are how you build tooling on top of an agent.',
      'Self-tests are not optional. If you cannot test your agent\'s code, you cannot trust your agent.',
      'Documentation is part of the contract. The 9-stage pattern has a reason for every stage and that reason is written down.',
    ],
    currentState:
      'Reference implementation shipped. MIT, zero runtime deps, 31 self-tests, full docs suite. Featured on the DSH "Show Your Plugins!" board. Used as the canonical public-spec counterpart to the DeepSeek Harness `dsh-universal-harness-core` plugin.',
    githubUrl: 'https://github.com/MajidAsghariTabrizi/universal-engineering-agent',
    languages: ['JavaScript'],
    topics: [
      'agent-framework',
      'checkpoint',
      'context-engine',
      'deepseek-harness',
      'dsh',
      'engineering-agent',
      'failure-classification',
      'mission',
      'mit-license',
      'open-source',
      'profile-driven',
      'universal-engineering-agent',
      'verification',
    ],
    dates: { started: '2026-08', latest: '2026-09' },
    verification: 'PUBLICLY_VERIFIED',
    evidence: {
      shows: [
        'The public reference implementation: the kernel, the CLI, the documentation suite and its 31 self-tests.',
        'Release v0.1.0 under the MIT licence.',
      ],
      doesNotShow: [
        'A product or a deployment. UEA is a reference implementation of a contract — intentionally not a product.',
        'Integrations with vendor SDKs, Graphify or cloud services. The kernel requires none of them.',
      ],
    },
    limitations: [
      'A reference implementation, not a supported product.',
      'Zero runtime dependencies by design; anything beyond the kernel lives in a profile.',
      'The self-tests test the agent’s own code; they do not verify any user project.',
    ],
    inspect:
      'The public repository (github.com/MajidAsghariTabrizi/universal-engineering-agent) holds the kernel source, the CLI, the documentation and the self-test suite.',
  },
];

export const PROJECT_BY_SLUG = Object.fromEntries(PROJECTS.map((p) => [p.slug, p])) as Record<
  string,
  Project
>;

export function isFlagshipProject(slug: string): boolean {
  return PROJECT_BY_SLUG[slug]?.category === 'flagship';
}
