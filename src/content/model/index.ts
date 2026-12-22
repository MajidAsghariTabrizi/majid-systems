/**
 * Typed content model for the public site (2026-11-30 information-architecture refactor).
 *
 * This file adds NO new content store: it is a typed VIEW over the existing registries
 * (src/content/solutions, projects, quantiviq primitives, i18n dictionaries, insights) that
 * gives every page and component one place to ask "what relates to what".
 *
 * Relationship model (mission §13):
 *   business problem → solution → workflow → system capability → evidence → research → engagement
 *
 * Every relationship exposed here is derived from tags/ids that already exist in the
 * registries; nothing is inferred by similarity.
 */
import { SOLUTIONS, getSolution, CATEGORIES, type SolutionEntry, type SolutionCategory } from '../solutions/index';
import { PROJECTS } from '../projects';
import { dict, type Locale } from '../i18n';

export type { SolutionEntry, SolutionCategory };
export { CATEGORIES, SOLUTIONS, getSolution };

// ---------------------------------------------------------------------------
// Business domain / solution
// ---------------------------------------------------------------------------

export type Readiness = 'documented' | 'discovery';

export interface SolutionView {
  id: string;
  name: Record<Locale, string>;
  domain: SolutionCategory;
  domainLabel: Record<Locale, string>;
  readiness: Readiness;
  /** "Defined delivery path" (flagship) is NOT a shipped product or a verified deployment. */
  readinessLabel: Record<Locale, string>;
  readinessHint: Record<Locale, string>;
  route: Record<Locale, string>;
  tags: SolutionEntry['tags'];
}

export function solutionView(s: SolutionEntry): SolutionView {
  const cat = CATEGORIES.find((c) => c.key === s.category)!;
  return {
    id: s.id,
    name: { en: s.title.en, fa: s.title.fa },
    domain: s.category,
    domainLabel: cat.label,
    readiness: s.status === 'flagship' ? 'documented' : 'discovery',
    readinessLabel: { en: s.status === 'flagship' ? 'Defined delivery path' : 'Discovery first', fa: s.status === 'flagship' ? 'مسیر اجرای مشخص' : 'شروع با نیازسنجی' },
    readinessHint: { en: s.status === 'flagship' ? 'Scoped engagement with a documented delivery path — not a shipped product or a verified customer deployment.' : 'Available for discovery and a custom proposal after we understand your context.' , fa: s.status === 'flagship' ? 'خدمت متناسب با سازمان، با مراحل اجرای مشخص — نه محصول آماده و نه استقرار تأییدشده نزد مشتری.' : 'پیشنهاد اختصاصی پس از بررسی نیاز و امکان‌سنجی.' },
    route: { en: '/en/solutions/' + s.id, fa: '/fa/solutions/' + s.id },
    tags: s.tags,
  };
}

export const SOLUTION_VIEWS: SolutionView[] = SOLUTIONS.map(solutionView);

export function solutionsByDomain(domain: SolutionCategory): SolutionView[] {
  return SOLUTION_VIEWS.filter((s) => s.domain === domain);
}

/** Curated homepage selection: documented delivery path, at most one per domain, stable order by domain list. */
export function curatedSolutions(limit = 5): SolutionView[] {
  const out: SolutionView[] = [];
  for (const c of CATEGORIES) {
    const hit = SOLUTION_VIEWS.find((s) => s.domain === c.key && s.readiness === 'documented');
    if (hit) out.push(hit);
    if (out.length >= limit) break;
  }
  return out;
}

/** Related = same domain first, then shared bottleneck/outcome tags. Never random. */
export function relatedSolutions(id: string, limit = 4): SolutionView[] {
  const s = getSolution(id);
  if (!s) return [];
  const score = (o: SolutionEntry) =>
    (o.category === s.category ? 3 : 0) +
    o.tags.bottlenecks.filter((b) => s.tags.bottlenecks.includes(b)).length * 2 +
    o.tags.outcomes.filter((x) => s.tags.outcomes.includes(x)).length;
  return SOLUTIONS.filter((o) => o.id !== id)
    .map((o) => [score(o), o] as [number, SolutionEntry])
    .filter(([sc]) => sc > 0)
    .sort((a, b) => b[0] - a[0] || a[1].id.localeCompare(b[1].id))
    .slice(0, limit)
    .map(([, o]) => solutionView(o));
}

// ---------------------------------------------------------------------------
// System architecture, method, scenarios — canonical definitions (single source)
// ---------------------------------------------------------------------------

export type SystemLayer = { readonly num: string; readonly name: string; readonly role: string; readonly detail: string };
export type MethodStep = { readonly title: string; readonly note: string };

/** The eight Organization OS layers. Canonical source: i18n system.osLayers. */
export function systemLayers(locale: Locale): readonly SystemLayer[] {
  return dict(locale).system.osLayers;
}

/** The seven transformation steps. Canonical source: i18n method.stages. */
export function methodSteps(locale: Locale): readonly MethodStep[] {
  return dict(locale).method.stages;
}

/** The four operating-model perspectives and what each one answers (mission §12). */
export const OPERATING_MODEL_VIEWS: Record<Locale, { key: string; question: string; answer: string; route: string }[]> = {
  en: [
    { key: 'logic', question: 'How does work move?', answer: 'The operating logic: Signal → Knowledge → Authority → Action → Learning.', route: '/en/#execution' },
    { key: 'architecture', question: 'What enables it?', answer: 'The eight-layer Organization OS: governance, authority, control plane, workflow, agents, brain, data, tools.', route: '/en/system' },
    { key: 'method', question: 'How is it implemented?', answer: 'The seven-step method: MAP, REDESIGN, BUILD, GOVERN, MEASURE, LEARN, EXPAND.', route: '/en/method' },
    { key: 'evidence', question: 'What has actually been built or tested?', answer: 'Engineering evidence with explicit status: verified, builder-attested, demonstration, retired or archived.', route: '/en/proof' },
  ],
  fa: [
    { key: 'logic', question: 'کار چگونه جریان می‌یابد؟', answer: 'منطق عملیاتی: سیگنال ← دانش ← اختیار ← اقدام ← یادگیری.', route: '/fa/#execution' },
    { key: 'architecture', question: 'چه چیزی آن را ممکن می‌کند؟', answer: 'سیستم‌عامل سازمان هشت‌لایه: حاکمیت، اختیار انسانی، صفحه کنترل، گردش کار، عامل‌ها، مغز، داده، ابزارها.', route: '/fa/system' },
    { key: 'method', question: 'چگونه پیاده‌سازی می‌شود؟', answer: 'روش هفت‌مرحله‌ای: نقشه، بازطراحی، ساخت، حاکمیت، سنجش، یادگیری، گسترش.', route: '/fa/method' },
    { key: 'evidence', question: 'چه چیزی واقعاً ساخته یا آزموده شده است؟', answer: 'شواهد مهندسی با وضعیت صریح: تأییدشده، مورد گواهی سازنده، نمایشی، بازنشسته یا بایگانی‌شده.', route: '/fa/proof' },
  ],
};

// ---------------------------------------------------------------------------
// Evidence — one registry with explicit dimensions (mission §14)
// ---------------------------------------------------------------------------

export type LifecycleStatus = 'released' | 'in-use' | 'retired' | 'archived' | 'reference' | 'experimental';
export type VerificationLevel = 'PUBLICLY_VERIFIED' | 'OWNER-ATTESTED' | 'DEMONSTRATION';
export type EvidenceKind = 'system' | 'repository' | 'experiment' | 'negative-result' | 'primitives';

export interface EvidenceItem {
  id: string;
  kind: EvidenceKind;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  lifecycle: LifecycleStatus;
  lifecycleLabel: Record<Locale, string>;
  verification: VerificationLevel;
  verificationLabel: Record<Locale, string>;
  /** Where it runs / ran. Never implied to be a commercial customer deployment. */
  scope: Record<Locale, string>;
  experimental: boolean;
  measured: Record<Locale, string> | null;
  publicInspectable: boolean;
  lastVerified: string | null;
  route: string;
  /** System layers this item is an implementation of (by layer name). */
  layers: string[];
  /** Solution domains it is relevant evidence for. */
  domains: SolutionCategory[];
}

const LIFE: Record<LifecycleStatus, Record<Locale, string>> = {
  released: { en: 'Released', fa: 'منتشرشده' },
  'in-use': { en: 'In daily use (personal instance)', fa: 'در استفاده روزانه (نمونه شخصی)' },
  retired: { en: 'Retired — measured negative result', fa: 'بازنشسته — نتیجه منفی سنجش‌شده' },
  archived: { en: 'Archived — data frozen', fa: 'بایگانی‌شده — داده‌ها منجمد' },
  reference: { en: 'Reference implementation', fa: 'پیاده‌سازی مرجع' },
  experimental: { en: 'Experiment', fa: 'آزمایش' },
};
const VER: Record<VerificationLevel, Record<Locale, string>> = {
  PUBLICLY_VERIFIED: { en: 'Publicly verifiable', fa: 'قابل راستی‌آزمایی عمومی' },
  'OWNER-ATTESTED': { en: 'Builder-attested', fa: 'با گواهی سازنده' },
  DEMONSTRATION: { en: 'Demonstration', fa: 'نمایشی' },
};

/**
 * Canonical evidence registry. Values reconcile projects.ts (lifecycle + verification),
 * the retirement/archive dates recorded in the content and — for public repositories — the
 * GitHub REST API read on 2026-12-16 (docs/repositioning/raw/stage5-github-facts.json).
 * Where verification is unavailable the item says so (DEMONSTRATION or null date).
 *
 * Verification levels are written out explicitly per item (Stage 5): the previous derivation
 * from PRIMITIVES.status produced invalid levels for the two repositories. test/work.test.ts
 * keeps this registry and projects.ts in agreement.
 */
export const EVIDENCE: EvidenceItem[] = [
  {
    id: 'company-brain', kind: 'system',
    title: { en: 'Company Brain', fa: 'مغز سازمان' },
    summary: { en: 'Knowledge with evidence, sensitivity and revision history. A personal Brain instance is documented in daily use; the organization-wide layer is the broader design.', fa: 'دانش همراه شواهد، سطح حساسیت و سابقه اصلاح؛ یک نمونه شخصی مغز در استفاده روزانه مستند شده است و لایه سازمانی، دامنه گسترده‌تر این طراحی است.' },
    lifecycle: 'in-use', lifecycleLabel: LIFE['in-use'], verification: 'OWNER-ATTESTED', verificationLabel: VER['OWNER-ATTESTED'],
    scope: { en: 'Personal instance; not deployed organization-wide', fa: 'نمونه شخصی؛ در سطح سازمان مستقر نشده' }, experimental: false, measured: null,
    publicInspectable: false, lastVerified: null, route: '/en/proof', layers: ['Company Brain'], domains: ['enterprise', 'operations'],
  },
  {
    id: 'agent-runtime', kind: 'system',
    title: { en: 'Agent Runtime (DeepSeek Harness)', fa: 'زمان اجرای عامل (DeepSeek Harness)' },
    summary: { en: 'Bounded missions, checkpoints, budgets and recorded failures. The runtime is documented through its builder’s operational account.', fa: 'مأموریت‌های محدود، ایستگاه بازبینی، بودجه و خطاهای ثبت‌شده؛ این زمان اجرا از طریق روایت عملیاتی سازنده‌اش مستند شده است.' },
    lifecycle: 'in-use', lifecycleLabel: LIFE['in-use'], verification: 'OWNER-ATTESTED', verificationLabel: VER['OWNER-ATTESTED'],
    scope: { en: 'Builder-operated; no customer deployment claimed', fa: 'در عملیات سازنده؛ استقرار نزد مشتری ادعا نمی‌شود' }, experimental: false, measured: null,
    publicInspectable: false, lastVerified: null, route: '/en/proof', layers: ['Agent Runtime', 'Organization Control Plane'], domains: ['enterprise'],
  },
  {
    id: 'free-best-router', kind: 'repository',
    title: { en: 'Model Router (free-best-router)', fa: 'مسیریاب مدل (free-best-router)' },
    summary: { en: 'MIT-licensed OpenAI-compatible router across providers with capability-aware scoring and bounded failover.', fa: 'مسیریاب سازگار با OpenAI تحت مجوز MIT میان ارائه‌دهندگان، با امتیازدهی آگاه به توانایی‌ها و جایگزینی محدود.' },
    lifecycle: 'released', lifecycleLabel: LIFE.released, verification: 'PUBLICLY_VERIFIED', verificationLabel: VER.PUBLICLY_VERIFIED,
    scope: { en: 'Public repository, v0.1.0', fa: 'مخزن عمومی، نسخه ۰.۱.۰' }, experimental: false,
    measured: { en: '52 deterministic unit tests', fa: '۵۲ آزمون واحد قطعی' }, publicInspectable: true, lastVerified: null, route: '/work/free-best-router', layers: ['Agent Runtime'], domains: ['enterprise'],
  },
  {
    id: 'universal-engineering-agent', kind: 'repository',
    title: { en: 'Universal Engineering Agent', fa: 'عامل مهندسی جهانی' },
    summary: { en: 'MIT-licensed reference implementation of a profile-agnostic engineering-agent operating kernel.', fa: 'پیاده‌سازی مرجع تحت مجوز MIT از هسته‌عامل عامل مهندسی، مستقل از پروفایل.' },
    lifecycle: 'reference', lifecycleLabel: LIFE.reference, verification: 'PUBLICLY_VERIFIED', verificationLabel: VER.PUBLICLY_VERIFIED,
    scope: { en: 'Reference implementation; not a product', fa: 'پیاده‌سازی مرجع؛ نه یک محصول' }, experimental: false,
    measured: { en: '31 self-tests', fa: '۳۱ خودآزمون' }, publicInspectable: true, lastVerified: null, route: '/work/universal-engineering-agent', layers: ['Agent Runtime', 'Human Authority'], domains: ['enterprise'],
  },
  {
    id: 'bandpass', kind: 'repository',
    title: { en: 'Bandpass', fa: 'Bandpass' },
    summary: {
      en: 'Context compiler for AI agents (v0.1.0, MIT): memory, state, files and evidence compiled into one compact, inspectable Context Capsule over MCP. Deterministic; it calls no model.',
      fa: 'کامپایلر زمینه برای عامل‌های هوش مصنوعی (نسخه ۰٫۱٫۰، مجوز MIT): حافظه، وضعیت، فایل‌ها و شواهد به یک کپسول زمینهٔ فشرده و قابل‌بررسی از طریق MCP تبدیل می‌شود. قطعی است و هیچ مدل‌ای را فراخوانی نمی‌کند.',
    },
    lifecycle: 'released', lifecycleLabel: LIFE.released, verification: 'PUBLICLY_VERIFIED', verificationLabel: VER.PUBLICLY_VERIFIED,
    scope: { en: 'Public repository, v0.1.0', fa: 'مخزن عمومی، نسخه ۰٫۱٫۰' }, experimental: false,
    measured: null, publicInspectable: true, lastVerified: '2026-12-16', route: '/work/bandpass', layers: ['Company Brain'], domains: ['enterprise'],
  },
  {
    id: 'dsh-workbench-context', kind: 'repository',
    title: { en: 'DSH Workbench Context', fa: 'DSH Workbench Context' },
    summary: {
      en: 'Independent MIT plugin compatible with DeepSeek Harness (v0.1.0): it traces a symbol to its definition, its callers and its tests under a file and byte budget, and names what it could not resolve. Static analysis with receipts — no model call, no network, no shell.',
      fa: 'افزونهٔ مستقل با مجوز MIT و سازگار با DeepSeek Harness (نسخهٔ ۰٫۱٫۰): یک نماد را تا تعریف، فراخوان‌ها و تست‌هایش زیر بودجهٔ فایل و بایت دنبال می‌کند و آنچه را نتوانسته حل کند نام می‌برد. تحلیل ایستا همراه با رسید — بدون فراخوانی مدل، بدون شبکه، بدون اجرای فرمان.',
    },
    lifecycle: 'released', lifecycleLabel: LIFE.released, verification: 'PUBLICLY_VERIFIED', verificationLabel: VER.PUBLICLY_VERIFIED,
    scope: { en: 'Public repository; GitHub release v0.1.0 published 2026-12-22; no npm package at the time of writing', fa: 'مخزن عمومی؛ نسخهٔ گیت‌هاب v0.1.0 در ۲۰۲۶-۱۲-۲۲ منتشر شد؛ بستهٔ npm در زمان نگارش منتشر نشده است' }, experimental: false,
    measured: null, publicInspectable: true, lastVerified: '2026-12-22', route: '/work/dsh-workbench-context', layers: ['Agent Runtime'], domains: ['enterprise'],
  },
  {
    id: 'credence', kind: 'repository',
    title: { en: 'Credence', fa: 'Credence' },
    summary: {
      en: 'Evidence-first agent memory and durable mission runtime (v0.2.1, MIT): explicit UNKNOWN states, immutable belief history, governed learning and missions that survive a killed process. A small kernel, not a platform.',
      fa: 'حافظهٔ عامل با اولویت شواهد و زمان اجرای پایدار مأموریت (نسخه ۰٫۲٫۱، مجوز MIT): وضعیت‌های «نامعلوم» صریح، تاریخچهٔ تغییرناپذیر باورها، یادگیری تحت نظارت و مأموریتی که با بسته‌شدن فرایند از بین نمی‌رود. یک هستهٔ کوچک، نه یک پلتفرم.',
    },
    lifecycle: 'released', lifecycleLabel: LIFE.released, verification: 'PUBLICLY_VERIFIED', verificationLabel: VER.PUBLICLY_VERIFIED,
    scope: { en: 'Public repository, v0.2.1', fa: 'مخزن عمومی، نسخه ۰٫۲٫۱' }, experimental: false,
    measured: null, publicInspectable: true, lastVerified: '2026-12-16', route: '/work/credence', layers: ['Company Brain', 'Agent Runtime'], domains: ['enterprise'],
  },
  {
    id: 'phoenix', kind: 'negative-result',
    title: { en: 'Phoenix', fa: 'Phoenix' },
    summary: { en: 'Fail-closed Arbitrum financial infrastructure. Retired 2026-09-17 after a disciplined shutdown; kept as a measured negative result, not a live system.', fa: 'زیرساخت مالی Arbitrum با خطای بسته؛ در ۱۷ سپتامبر ۲۰۲۶ با توقف منظم بازنشسته شد و به‌عنوان نتیجه منفی سنجش‌شده نگه داشته می‌شود، نه یک سیستم زنده.' },
    lifecycle: 'retired', lifecycleLabel: LIFE.retired, verification: 'OWNER-ATTESTED', verificationLabel: VER['OWNER-ATTESTED'],
    scope: { en: 'Historical record (2026-09-17); repository public, count owner-attested', fa: 'سابقه تاریخی (۱۷ سپتامبر ۲۰۲۶)؛ مخزن عمومی، شمارش با گواهی سازنده' }, experimental: false,
    // Owner decision D5 (2026-12-16): no public artifact carries this count (public ledger: 2 entries).
    measured: { en: 'Owner-attested count: 39,538 shadow decisions · 0 unauthorized actions · $0 moved', fa: 'شمارش با گواهی سازنده: ۳۹٬۵۳۸ تصمیم سایه‌ای · ۰ اقدام غیرمجاز · ۰ دلار جابه‌جا' }, publicInspectable: true, lastVerified: '2026-09-17', route: '/work/phoenix', layers: ['Human Authority', 'Governance & Access'], domains: ['finance'],
  },
  {
    id: 'smart-trader', kind: 'system',
    title: { en: 'Smart Trader', fa: 'Smart Trader' },
    summary: { en: 'Decision-intelligence trading system, archived with its production data stream frozen on 2026-09-23; preserved as a case study, not presented as live.', fa: 'سیستم هوش تصمیم معاملاتی، بایگانی‌شده با انجماد جریان داده تولید در ۲۳ سپتامبر ۲۰۲۶؛ به‌عنوان مطالعه موردی نگه داشته می‌شود، نه سیستم زنده.' },
    lifecycle: 'archived', lifecycleLabel: LIFE.archived, verification: 'OWNER-ATTESTED', verificationLabel: VER['OWNER-ATTESTED'],
    scope: { en: 'Archived case study', fa: 'مطالعه موردی بایگانی‌شده' }, experimental: false, measured: null, publicInspectable: false, lastVerified: '2026-09-23', route: '/work/smart-trader', layers: ['Data Plane', 'Workflow Layer'], domains: ['commerce', 'finance'],
  },
  {
    id: 'decision-intelligence-lab', kind: 'experiment',
    title: { en: 'Decision Intelligence Laboratory', fa: 'آزمایشگاه هوش تصمیم' },
    summary: { en: 'Synthetic decision experiments (9 experts, 5 gates) with verdicts VALIDATED / NOT_ESTABLISHED. Explicitly synthetic; never a customer outcome.', fa: 'آزمایش‌های تصمیم مصنوعی (۹ خبره، ۵ دروازه) با رای تأیید / تأییدنشده. کاملاً مصنوعی؛ هرگز نتیجه مشتری نیست.' },
    lifecycle: 'experimental', lifecycleLabel: LIFE.experimental, verification: 'DEMONSTRATION', verificationLabel: VER.DEMONSTRATION,
    scope: { en: 'Synthetic data', fa: 'داده مصنوعی' }, experimental: true, measured: null, publicInspectable: true, lastVerified: null, route: '/en/lab', layers: ['Organization Control Plane', 'Company Brain'], domains: ['enterprise', 'operations'],
  },
  {
    id: 'living-organization-simulator', kind: 'experiment',
    title: { en: 'Living Organization simulator', fa: 'شبیه‌ساز سازمان زنده' },
    summary: { en: 'Four synthetic scenarios (customer issue, product signal, production incident, revenue drop) through the operating logic. Conceptual values, not measured outcomes.', fa: 'چهار سناریوی مصنوعی (مشکل مشتری، سیگنال محصول، حادثه تولید، افت درآمد) در منطق عملیاتی؛ مقادیر مفهومی، نه نتایج سنجش‌شده.' },
    lifecycle: 'experimental', lifecycleLabel: LIFE.experimental, verification: 'DEMONSTRATION', verificationLabel: VER.DEMONSTRATION,
    scope: { en: 'Synthetic', fa: 'مصنوعی' }, experimental: true, measured: null, publicInspectable: true, lastVerified: null, route: '/en/explore', layers: ['Organization Control Plane', 'Human Authority'], domains: ['cx', 'operations', 'sales'],
  },
];

export const EVIDENCE_STATUS_KEYS = Object.fromEntries(EVIDENCE.map((e) => [e.id, PROJECTS.find((p) => p.slug === e.id)?.status ?? null])) as Record<string, string | null>;

/** Evidence relevant to a solution: by domain, documented-delivery solutions first. */
export function evidenceForSolution(id: string, limit = 3): EvidenceItem[] {
  const s = getSolution(id);
  if (!s) return [];
  return EVIDENCE.filter((e) => e.domains.includes(s.category) && e.lifecycle !== 'experimental').slice(0, limit);
}

/** Curated homepage evidence: one per lifecycle state, non-experimental first. */
export function curatedEvidence(limit = 5): EvidenceItem[] {
  return ['free-best-router', 'universal-engineering-agent', 'agent-runtime', 'company-brain', 'phoenix']
    .map((id) => EVIDENCE.find((e) => e.id === id)!)
    .filter(Boolean)
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Engagement intents (canonical list shared by contact, request and leadership paths)
// ---------------------------------------------------------------------------

export type EngagementIntent = 'solution_request' | 'diagnostic' | 'rebuild-function' | 'infrastructure' | 'partnership' | 'hiring' | 'other';

export const INTENT_ROUTE: Record<EngagementIntent, { route: string; params: string }> = {
  solution_request: { route: '/solutions/[slug]/request', params: 'src' },
  diagnostic: { route: '/contact', params: 'intent=diagnostic' },
  'rebuild-function': { route: '/contact', params: 'intent=rebuild-function' },
  infrastructure: { route: '/contact', params: 'intent=infrastructure' },
  partnership: { route: '/contact', params: 'intent=partnership' },
  hiring: { route: '/contact', params: 'intent=hiring' },
  other: { route: '/contact', params: 'intent=other' },
};
