/** Solutions catalog — public API. Typed source of truth for the commercial layer.
 *  Relation registry (solutionId <-> articleId) lives here ONCE; components
 *  never hardcode cross-links independently. */
import { SALES, type L, type SolutionCategory, type SolutionEntry, type SolutionStatus } from './entries-a';
import { FINANCE } from './entries-b';
import { OPERATIONS } from './entries-c';
import { CX, ENTERPRISE, COMMERCE } from './entries-d';
import { faMatch } from './search';

export type { SolutionEntry, SolutionCategory, SolutionStatus, L };

export const SOLUTIONS: SolutionEntry[] = [
  ...SALES,
  ...FINANCE,
  ...OPERATIONS,
  ...CX,
  ...ENTERPRISE,
  ...COMMERCE,
];

export const FLAGSHIPS = SOLUTIONS.filter((s) => s.status === 'flagship');
export const SCOPING = SOLUTIONS.filter((s) => s.status === 'scoping');

export function getSolution(id: string): SolutionEntry | undefined {
  return SOLUTIONS.find((s) => s.id === id);
}
export function solutionSlug(s: SolutionEntry): string {
  return s.id;
}

export const CATEGORIES: { key: SolutionCategory; label: L<string> }[] = [
  { key: 'sales', label: { en: 'Sales', fa: 'فروش' } },
  { key: 'finance', label: { en: 'Finance & Cash', fa: 'مالی و نقدینگی' } },
  { key: 'operations', label: { en: 'Operations', fa: 'عملیات' } },
  { key: 'cx', label: { en: 'Customer Experience', fa: 'تجربه مشتری' } },
  { key: 'enterprise', label: { en: 'Enterprise AI', fa: 'هوش مصنوعی سازمانی' } },
  { key: 'commerce', label: { en: 'Commerce Intelligence', fa: 'تجارت هوشمند' } },
];

export const STATUS_LABEL: Record<SolutionStatus, L<string> & { hint: L<string> }> = {
  flagship: {
    en: 'Defined delivery path',
    fa: 'مسیر اجرای مشخص',
    hint: { en: 'Scoped engagement with a documented delivery path', fa: 'خدمت متناسب با سازمان، با مراحل اجرای مشخص' },
  },
  scoping: {
    en: 'Discovery first',
    fa: 'شروع با نیازسنجی',
    hint: { en: 'Available for discovery and a custom proposal after we understand your context', fa: 'پیشنهاد اختصاصی پس از بررسی نیاز و امکان‌سنجی' },
  },
};

export const SOLUTION_UI = {
  cta: { en: 'Request This Solution', fa: 'درخواست این راهکار' },
  catalogTitle: { en: 'Solutions', fa: 'راهکارها' },
  catalogLead: {
    en: 'Find the work that gets stuck, explore a practical way forward, and see what a first engagement could include. Each solution is adapted to your organization, with human approval where judgment matters.',
    fa: 'از فروش و نقدینگی تا عملیات و دانش سازمان؛ مسئله خود را پیدا کنید، مسیر پیشنهادی را بشناسید و برای بررسی اجرای متناسب با کسب‌وکارتان درخواست بدهید.',
  },
  searchPlaceholder: { en: 'Search a problem or solution…', fa: 'جست‌وجوی مسئله یا راهکار…' },
  allCategories: { en: 'All', fa: 'همه' },
  viewDetails: { en: 'View details', fa: 'مشاهده جزئیات' },
  finderLink: { en: 'Not sure? Find your solution →', fa: 'برای انتخاب کمک می‌خواهید؟ راهنمای انتخاب راهکار ←' },
  heroEyebrow: { en: 'Quantiviq Solutions', fa: 'راهکارهای کوانتی‌ویک' },
  problemLabel: { en: 'The problem we solve', fa: 'مسئله از کجا شروع می‌شود؟' },
  buyerLabel: { en: 'Who it is for', fa: 'این راهکار برای چه تیمی مناسب است؟' },
  capsLabel: { en: 'What it could include', fa: 'قابلیت‌های پیشنهادی' },
  outcomeLabel: { en: 'What we measure', fa: 'نتیجه‌ای که می‌سنجیم' },
  beforeLabel: { en: 'Before (illustrative workflow)', fa: 'روش رایج پیش از اجرا' },
  afterLabel: { en: 'After (illustrative workflow)', fa: 'مسیر پیشنهادی پس از اجرا' },
  inputsLabel: { en: 'What we start from', fa: 'اطلاعات مورد نیاز برای شروع' },
  deliverablesLabel: { en: 'Delivery and handover', fa: 'مسیر اجرا و تحویل' },
  faqLabel: { en: 'Common questions', fa: 'پرسش‌های متداول' },
  relatedLabel: { en: 'Related solutions', fa: 'راهکارهای مرتبط' },
  relatedInsightsLabel: { en: 'Related research', fa: 'پژوهش‌های مرتبط' },
  requestNote: {
    en: 'Describe your situation to start a discussion. No payment or account is needed to submit a request. We review the context and respond with a next step.',
    fa: 'برای ثبت درخواست به پرداخت یا ساخت حساب نیاز ندارید. مسئله و شرایط کسب‌وکارتان را توضیح دهید تا نیاز اولیه بررسی و گام بعدی مشخص شود.',
  },
  noResults: { en: 'No solutions match — try a different word or category.', fa: 'راهکاری با این جست‌وجو پیدا نشد. عبارت دیگری بنویسید یا دسته‌بندی را تغییر دهید.' },
  confirmation: {
    en: 'Your request has been registered. We will contact you to understand your organization and prepare a tailored proposal.',
    fa: 'درخواست شما ثبت شد. برای بررسی نیاز سازمان و ارائه پیشنهاد اختصاصی با شما ارتباط می‌گیریم.',
  },
  bridgeTitle: { en: 'Apply this to your business', fa: 'از ایده تا اجرا در کسب‌وکار شما' },
  bridgeNote: {
    en: 'Explore how the ideas in this article could shape a practical workflow for your organization.',
    fa: 'ببینید ایده‌های این مقاله چگونه می‌توانند به یک فرایند کاربردی و متناسب با سازمان شما تبدیل شوند.',
  },
  finder: {
    title: { en: 'Find Your Solution', fa: 'راهکار خود را پیدا کنید' },
    lead: { en: 'Four short questions — answers stay on your device; we only count anonymous category totals for the suggestions you view. Nothing containing your contact details is sent until you submit a request.', fa: 'با پاسخ به چهار پرسش کوتاه، پیشنهادهای نزدیک‌تر به نیازتان را ببینید. پاسخ‌ها روی دستگاه شما می‌مانند و فقط آمار بی‌نام دسته‌های انتخابی ثبت می‌شود. اطلاعات تماس تنها هنگام ثبت درخواست ارسال خواهد شد.' },
    q1: { en: 'Which outcome matters most right now?', fa: 'در حال حاضر کدام نتیجه برایتان مهم‌تر است؟' },
    q2: { en: 'What is your current bottleneck?', fa: 'گلوگاه فعلی شما چیست؟' },
    q3: { en: 'What type of business are you?', fa: 'نوع کسب‌وکار شما چیست؟' },
    q4: { en: 'Which business area is it in?', fa: 'این مسئله در کدام حوزه کسب‌وکار است؟' },
    q4Hint: { en: 'Optional. Narrow the suggestions to one business area.', fa: 'اختیاری است. پیشنهادها را به یک حوزه کسب‌وکار محدود کنید.' },
    urlNote: { en: 'Your selections are kept in this page’s address so the suggestions are restored when you come back. Exploring never submits anything.', fa: 'انتخاب‌های شما در نشانی همین صفحه می‌ماند تا در بازگشت، پیشنهادها دوباره نمایش داده شوند. بررسی‌کردن هیچ چیزی ارسال نمی‌کند.' },
    matches: { en: 'Suggested for you', fa: 'راهکارهای نزدیک‌تر به نیاز شما' },
    why: { en: 'Why this matches', fa: 'چرا این پیشنهاد مناسب است' },
    custom: { en: 'Prefer a custom engagement?', fa: 'مسئله شما به راهکار اختصاصی نیاز دارد؟' },
    customNote: { en: 'Describe the problem in your own words so we can agree a useful starting point.', fa: 'مسئله را با زبان خودتان توضیح دهید تا نقطه شروع و دامنه مناسب همکاری را مشخص کنیم.' },
    start: { en: 'Start over', fa: 'شروع دوباره' },
  },
} as const;

/** Finder taxonomy labels (deterministic; no LLM). */
export const OUTCOME_OPTIONS: { key: string; label: L<string> }[] = [
  { key: 'sales', label: { en: 'Sell more and faster', fa: 'فروش بیشتر و سریع‌تر' } },
  { key: 'cash', label: { en: 'Protect and recover cash', fa: 'بهبود نقدینگی و وصول مطالبات' } },
  { key: 'operations', label: { en: 'Run operations without chaos', fa: 'عملیات بدون آشفتگی' } },
  { key: 'cx', label: { en: 'Serve customers better', fa: 'خدمات بهتر به مشتری' } },
  { key: 'knowledge', label: { en: 'Keep and use organizational knowledge', fa: 'حفظ و استفاده از دانش سازمان' } },
];
export const TYPE_OPTIONS: { key: string; label: L<string> }[] = [
  { key: 'distributor', label: { en: 'Distribution / wholesale', fa: 'پخش / عمده‌فروشی' } },
  { key: 'manufacturer', label: { en: 'Manufacturing', fa: 'تولید' } },
  { key: 'service', label: { en: 'Service business', fa: 'کسب‌وکار خدماتی' } },
  { key: 'online', label: { en: 'Online business', fa: 'کسب‌وکار آنلاین' } },
  { key: 'enterprise', label: { en: 'Larger enterprise', fa: 'سازمان بزرگ' } },
];

/** Finder taxonomy — bilingual labels for EVERY bottleneck tag in the catalog
 *  (closure 2026-11-02: no option ever renders as a raw internal id, options
 *  are grouped per outcome, and the list is curated — never truncated by
 *  source-file order). */
export const BOTTLENECK_LABELS: Record<string, L<string>> = {
  'slow-quotes': { en: 'Quotations take too long', fa: 'صدور پیش‌فاکتور طول می‌کشد' },
  'pricing-errors': { en: 'Pricing errors and margin leaks', fa: 'خطای قیمت‌گذاری و نشت حاشیه سود' },
  'scattered-channels': { en: 'Requests scattered across channels', fa: 'درخواست‌ها پراکنده بین کانال‌ها' },
  'lead-overload': { en: 'Too many leads, no triage', fa: 'سرنخ زیاد، بدون اولویت‌بندی' },
  'forgotten-followup': { en: 'Follow-ups are forgotten', fa: 'پیگیری‌ها فراموش می‌شوند' },
  'crm-rot': { en: 'Customer data decays in the CRM', fa: 'داده مشتریان در CRM کهنه می‌شود' },
  'manual-orders': { en: 'Orders typed in by staff', fa: 'سفارش‌ها را کارکنان دستی ثبت می‌کنند' },
  'irregular-demand': { en: 'Reorders are unpredictable', fa: 'سفارش‌های مجدد قابل پیش‌بینی نیستند' },
  'scheduling': { en: 'Appointment scheduling is chaos', fa: 'تنظیم قرارها آشفته است' },
  'overdue-payments': { en: 'Overdue receivables', fa: 'مطالبات معوق' },
  'no-followup': { en: 'Collections follow-up is ad hoc', fa: 'پیگیری مطالبات برنامه منظم ندارد' },
  'reconciliation': { en: 'Reconciliation eats our days', fa: 'مغایرت‌گیری زمان زیادی می‌گیرد' },
  'month-end-pain': { en: 'Month-end close is chaos', fa: 'بستن حساب‌های پایان ماه آشفته است' },
  'cash-visibility': { en: 'No clear cash picture', fa: 'تصویر روشنی از نقدینگی نداریم' },
  'unapplied-cash': { en: 'Payments received but not matched', fa: 'پرداخت‌ها دریافت ولی تطبیق نشده‌اند' },
  'credit-blindness': { en: 'Customer credit risk is invisible', fa: 'ریسک اعتباری مشتری نامرئی است' },
  'commission-disputes': { en: 'Commission calculations are disputed', fa: 'محاسبه پورسانت مورد اختلاف است' },
  'manual-entry': { en: 'Endless manual data entry', fa: 'ورود دستی بی‌پایان داده' },
  'stock-discrepancy': { en: 'Stock never matches records', fa: 'موجودی واقعی با اطلاعات ثبت‌شده اختلاف دارد' },
  'order-chaos': { en: 'Orders get lost or stuck', fa: 'سفارش‌ها گم یا معلق می‌شوند' },
  'ungoverned-purchasing': { en: 'Purchasing is ungoverned', fa: 'خرید بدون کنترل و فرایند است' },
  'supplier-blindness': { en: 'Supplier performance is opaque', fa: 'عملکرد تأمین‌کنندگان نامشخص است' },
  'chat-approvals': { en: 'Approvals live in chat and paper', fa: 'تأییدها در چت و کاغذ گیر کرده‌اند' },
  'key-person-risk': { en: 'Everything depends on one person', fa: 'همه‌چیز به یک نفر وابسته است' },
  'excel-processes': { en: 'Excel and chat run the company', fa: 'اکسل و چت، شرکت را می‌چرخانند' },
  'system-silos': { en: 'Systems do not talk to each other', fa: 'سیستم‌ها با هم ارتباط ندارند' },
  'dirty-catalog': { en: 'Product data is a mess', fa: 'داده محصولات آشفته است' },
  'forecast-guesswork': { en: 'Buying decisions run on guesses', fa: 'تصمیم‌های خرید بر اساس حدس است' },
  'slow-response': { en: 'Customer responses are slow', fa: 'پاسخ به مشتری کند است' },
  'phone-overload': { en: 'The phone never stops', fa: 'تماس‌های تلفنی بیش از ظرفیت تیم است' },
  'support-overload': { en: 'Support volume overwhelms the team', fa: 'درخواست‌های پشتیبانی بیش از ظرفیت تیم است' },
  'complaint-chaos': { en: 'Complaints are untracked', fa: 'شکایات پیگیری نظام‌مند ندارند' },
  'returns-chaos': { en: 'Returns stall in manual loops', fa: 'مرجوعی‌ها در فرایندهای دستی گیر می‌کنند' },
  'status-calls': { en: 'Status update calls never end', fa: 'تماس‌های «وضعیت سفارش چیست؟» تمام نمی‌شود' },
  'knowledge-locked': { en: 'Knowledge is locked in people and files', fa: 'دانش در افراد و فایل‌ها قفل شده است' },
  'contract-blindness': { en: 'Contract terms are unfindable', fa: 'پیداکردن بندها و تعهدات قرارداد دشوار است' },
  'policy-chaos': { en: 'Policies exist but nobody follows them', fa: 'رویه‌های داخلی روشن و در دسترس نیستند' },
  'info-lag': { en: 'Leaders decide on stale numbers', fa: 'مدیران با آمار کهنه تصمیم می‌گیرند' },
  'market-blindness': { en: 'Competitor moves surprise us', fa: 'حرکات رقبا ما را غافلگیر می‌کند' },
  'slow-onboarding': { en: 'Seller onboarding drags on', fa: 'ورود فروشندگان به پلتفرم طولانی است' },
  'channel-copies': { en: 'Every channel gets different content', fa: 'هر کانال محتوای متفاوتی می‌گیرد' },
};

/** Curated per-outcome option groups (ordered, bilingual, never truncated). */
const BOTTLENECK_GROUPS: Record<string, string[]> = {
  sales: ['slow-quotes', 'pricing-errors', 'scattered-channels', 'lead-overload', 'forgotten-followup', 'crm-rot', 'manual-orders', 'irregular-demand', 'scheduling'],
  cash: ['overdue-payments', 'no-followup', 'reconciliation', 'unapplied-cash', 'cash-visibility', 'credit-blindness', 'commission-disputes', 'month-end-pain'],
  operations: ['stock-discrepancy', 'order-chaos', 'manual-entry', 'ungoverned-purchasing', 'supplier-blindness', 'chat-approvals', 'excel-processes', 'system-silos', 'dirty-catalog', 'forecast-guesswork', 'key-person-risk'],
  cx: ['slow-response', 'phone-overload', 'support-overload', 'complaint-chaos', 'returns-chaos', 'status-calls'],
  knowledge: ['knowledge-locked', 'contract-blindness', 'policy-chaos', 'info-lag', 'system-silos', 'key-person-risk'],
};
const GENERAL_BOTTLENECKS = ['manual-entry', 'excel-processes', 'system-silos', 'key-person-risk'];

/**
 * Bottleneck options for the finder. With an outcome selected, options are the
 * curated group for that outcome (falling back to general bottlenecks when the
 * group is thin) — real tag keys only, so every option carries a bilingual
 * label and actually scores in finderMatch. Without an outcome, a compact
 * cross-cutting selection is shown.
 */
export function bottleneckOptions(outcome?: string): { key: string; label: L<string> }[] {
  let keys: string[];
  if (outcome && BOTTLENECK_GROUPS[outcome]) {
    keys = [...BOTTLENECK_GROUPS[outcome]];
    if (keys.length < 4) keys = [...keys, ...GENERAL_BOTTLENECKS.filter((k) => !keys.includes(k))];
  } else {
    keys = ['slow-quotes', 'overdue-payments', 'stock-discrepancy', 'support-overload', 'knowledge-locked', 'manual-entry', 'system-silos', 'key-person-risk'];
  }
  return keys.filter((k) => BOTTLENECK_LABELS[k]).map((k) => ({ key: k, label: BOTTLENECK_LABELS[k] }));
}

/** Finder answers — every value is a catalog enumeration key (outcome / bottleneck / type / category). */
export type FinderAnswers = { outcome?: string; bottleneck?: string; type?: string; domain?: string };
type Lang = 'en' | 'fa';

/** Deterministic finder: score = 2*outcome + 2*bottleneck (if chosen) + 1*type match + 2*business-area match.
 *  Reasons are ALWAYS human labels (BOTTLENECK_LABELS / option labels) — a raw tag key is never rendered. */
export function finderMatch(answers: FinderAnswers): { solution: SolutionEntry; score: number; reasons: L<string>[] }[] {
  const scored = SOLUTIONS.map((s) => {
    let score = 0;
    const reasons: L<string>[] = [];
    const add = (matched: boolean, points: number, label: L<string> | undefined) => {
      if (!matched) return;
      score += points;
      if (label) reasons.push(label);
    };
    add(Boolean(answers.outcome) && s.tags.outcomes.includes(answers.outcome as string), 2, OUTCOME_OPTIONS.find((o) => o.key === answers.outcome)?.label);
    add(Boolean(answers.bottleneck) && s.tags.bottlenecks.includes(answers.bottleneck as string), 2, answers.bottleneck ? BOTTLENECK_LABELS[answers.bottleneck] : undefined);
    add(Boolean(answers.type) && s.tags.types.includes(answers.type as string), 1, TYPE_OPTIONS.find((t) => t.key === answers.type)?.label);
    add(Boolean(answers.domain) && s.category === answers.domain, 2, CATEGORIES.find((c) => c.key === answers.domain)?.label);
    return { solution: s, score, reasons };
  })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score || b.reasons.length - a.reasons.length || a.solution.id.localeCompare(b.solution.id));
  return scored.slice(0, 3);
}

// ---------------------------------------------------------------------------
// URL state (shareable, back/forward-safe) — pure parse/serialize helpers.
// Only catalog enumeration keys travel in the URL; the catalog search text (q)
// stays in the address bar and is never sent to analytics.
// ---------------------------------------------------------------------------

export const FINDER_PARAMS = ['outcome', 'bottleneck', 'type', 'domain'] as const;
export const BROWSER_PARAMS = ['domain', 'q', 'readiness'] as const;

/** 'documented' = flagship (defined delivery path); 'discovery' = scoping. */
export type Readiness = 'documented' | 'discovery';
export type BrowserState = { q: string; domain: SolutionCategory | 'all'; readiness: Readiness | 'all' };

type QueryInput = string | URLSearchParams | Record<string, string | string[] | undefined>;

function queryEntries(search?: QueryInput): [string, string][] {
  if (!search) return [];
  if (typeof search === 'string') {
    // Tolerate a full URL or an absolute path: only the part after the first '?' is the query.
    const qs = /^(https?:)?\/\//i.test(search) || search.startsWith('/') ? search.slice(search.indexOf('?') + 1) : search;
    return [...new URLSearchParams(qs)];
  }
  if (typeof URLSearchParams !== 'undefined' && search instanceof URLSearchParams) return [...search];
  return Object.entries(search).flatMap(([k, v]): [string, string][] =>
    Array.isArray(v) ? v.map((x) => [k, String(x)]) : v === undefined ? [] : [[k, String(v)]]);
}

const isOutcomeKey = (k: string) => OUTCOME_OPTIONS.some((o) => o.key === k);
const isBottleneckKey = (k: string) => Object.prototype.hasOwnProperty.call(BOTTLENECK_LABELS, k);
const isTypeKey = (k: string) => TYPE_OPTIONS.some((t) => t.key === k);
const isDomainKey = (k: string) => CATEGORIES.some((c) => c.key === k);

/** Read finder answers from a query string, URLSearchParams or Next searchParams.
 *  Unknown names and non-enumerated values are dropped (first value wins). */
export function parseFinderState(search?: QueryInput): FinderAnswers {
  const out: FinderAnswers = {};
  for (const [k, v] of queryEntries(search)) {
    if (v.length > 64) continue;
    if (k === 'outcome' && out.outcome === undefined && isOutcomeKey(v)) out.outcome = v;
    else if (k === 'bottleneck' && out.bottleneck === undefined && isBottleneckKey(v)) out.bottleneck = v;
    else if (k === 'type' && out.type === undefined && isTypeKey(v)) out.type = v;
    else if (k === 'domain' && out.domain === undefined && isDomainKey(v)) out.domain = v;
  }
  return out;
}

/** Serialize finder answers in FINDER_PARAMS order; empty answers → ''. */
export function serializeFinderState(answers: FinderAnswers): string {
  const p = new URLSearchParams();
  for (const k of FINDER_PARAMS) { const v = answers[k]; if (v) p.set(k, v); }
  return p.toString();
}

/** Human labels of the finder answers in a locale — enumeration labels only. */
export function finderAnswerLabels(answers: FinderAnswers, l: Lang): string[] {
  const out: string[] = [];
  const push = (label: L<string> | undefined) => { if (label) out.push(label[l]); };
  push(OUTCOME_OPTIONS.find((o) => o.key === answers.outcome)?.label);
  push(answers.bottleneck ? BOTTLENECK_LABELS[answers.bottleneck] : undefined);
  push(TYPE_OPTIONS.find((t) => t.key === answers.type)?.label);
  push(CATEGORIES.find((c) => c.key === answers.domain)?.label);
  return out;
}

/** Short context line appended to a request message ONLY on explicit submit.
 *  Enumeration labels, never what the visitor typed; '' when there is no finder context. */
export function finderContextLine(answers: FinderAnswers, l: Lang, separator = ' · '): string {
  const labels = finderAnswerLabels(answers, l);
  if (labels.length === 0) return '';
  return (l === 'fa' ? 'انتخاب‌های شما در راهنمای انتخاب راهکار:' : 'Your selections in the solution finder:') + ' ' + labels.join(separator);
}

/** Read the catalog browser state (?domain=&q=&readiness=). Non-catalog values are dropped; q is bounded. */
export function parseBrowserState(search?: QueryInput): BrowserState {
  const out: BrowserState = { q: '', domain: 'all', readiness: 'all' };
  const entries = queryEntries(search);
  const get = (k: string) => entries.find(([n]) => n === k)?.[1];
  const domain = get('domain');
  if (domain && isDomainKey(domain)) out.domain = domain as SolutionCategory;
  const readiness = get('readiness');
  if (readiness === 'documented' || readiness === 'discovery') out.readiness = readiness;
  const q = get('q');
  if (q) out.q = q.trim().slice(0, 120);
  return out;
}

/** Serialize the catalog browser state in BROWSER_PARAMS order; default state → ''. */
export function serializeBrowserState(state: BrowserState): string {
  const p = new URLSearchParams();
  if (state.domain !== 'all') p.set('domain', state.domain);
  const q = state.q.trim();
  if (q) p.set('q', q);
  if (state.readiness !== 'all') p.set('readiness', state.readiness);
  return p.toString();
}

/** Every whitespace-separated term must match some haystack (AND). Case-insensitive;
 *  faMatch handles ZWNJ/space/Arabic-variant spellings and small EN↔FA aliases. */
function matchesAll(needle: string, haystacks: (string | undefined)[]): boolean {
  const terms = needle.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const hs = haystacks.filter((h): h is string => Boolean(h));
  return terms.every((term) => hs.some((h) => faMatch(h, term) || h.toLowerCase().includes(term)));
}

/** Filter the catalog for the browser: domain chip, readiness chip, then search over the
 *  title, one-liner, problem, capabilities and the human labels of the solution's
 *  bottleneck tags (synonyms) in the current locale — plus the other-locale title and
 *  the id so product names keep resolving for every visitor. */
export function filterSolutions(state: BrowserState, locale: Lang): SolutionEntry[] {
  const other: Lang = locale === 'fa' ? 'en' : 'fa';
  const needle = state.q.trim();
  return SOLUTIONS.filter((s) => {
    if (state.domain !== 'all' && s.category !== state.domain) return false;
    if (state.readiness !== 'all' && (s.status === 'flagship') !== (state.readiness === 'documented')) return false;
    if (!needle) return true;
    const synonyms = s.tags.bottlenecks.map((b) => BOTTLENECK_LABELS[b]?.[locale]);
    return matchesAll(needle, [s.title[locale], s.oneLiner[locale], s.problem[locale], ...s.capabilities[locale], ...synonyms, s.title[other], s.id]);
  });
}

/** Relation registry: articleId (filename id, e.g. '07-the-real-cost-of-enterprise-ai-agents') -> solutions. */
export function solutionsForArticle(articleId: string): SolutionEntry[] {
  return SOLUTIONS.filter((s) => s.articles.includes(articleId));
}
export function articlesForSolution(id: string): string[] {
  return getSolution(id)?.articles ?? [];
}
