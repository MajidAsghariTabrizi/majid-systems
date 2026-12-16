import type { Locale } from './i18n';

/**
 * Homepage copy for the repositioning (brief `5), 2026-12-16.
 *
 * English is the source. Persian strings are machine-authored and marked "needs native
 * review" (implementation plan A9). Facts on the homepage come from existing registries
 * (service paths, evidence, articles); this file holds positioning text only.
 */
type L<T> = { en: T; fa: T };

export const HOME = {
  meta: {
    title: { en: 'Quantiviq — AI Product & Decision Systems Studio', fa: 'کوانتی‌ویک — استودیوی محصول و سیستم‌های تصمیم مبتنی بر هوش مصنوعی' },
    description: {
      en: 'Quantiviq designs and builds AI-powered products and decision systems that help organizations make better decisions and solve complex problems.',
      fa: 'کوانتی‌ویک محصولات و سیستم‌های تصمیم مبتنی بر هوش مصنوعی طراحی و می‌سازد تا سازمان‌ها بهتر تصمیم بگیرند و مسائل پیچیده را حل کنند.',
    },
  },
  hero: {
    eyebrow: { en: 'AI Product & Decision Systems Studio', fa: 'استودیوی محصول و سیستم‌های تصمیم مبتنی بر هوش مصنوعی' },
    h1: { en: 'Build better decisions into your business.', fa: 'کسب‌وکاری بسازید که بهتر تصمیم می‌گیرد.' },
    sub: {
      en: 'Quantiviq designs and builds practical AI-powered products and decision systems that help your organization make better decisions, improve operations and turn complex problems into measurable outcomes.',
      fa: 'کوانتی‌ویک محصولات و سیستم‌های تصمیم کاربردی مبتنی بر هوش مصنوعی طراحی و می‌سازد تا سازمان شما بهتر تصمیم بگیرد، عملیات خود را بهبود دهد و مسائل پیچیده را به نتایج قابل‌سنجش تبدیل کند.',
    },
    primary: { en: 'Discuss a Project', fa: 'درباره یک پروژه گفت‌وگو کنیم' },
    secondary: { en: 'Explore Our Work', fa: 'کارها را ببینید' },
    trust: {
      en: 'Evidence first. Every project on this site carries its real status — released, in use, retired or archived — and says what it does and does not prove.',
      fa: 'اول شواهد. هر پروژه در این سایت وضعیت واقعی خود را دارد — منتشرشده، در حال استفاده، بازنشسته یا بایگانی‌شده — و می‌گوید چه چیزی را ثابت می‌کند و چه چیزی را نه.',
    },
    scroll: { en: 'Where work gets stuck', fa: 'کجا کار گیر می‌کند؟' },
  },
  problems: {
    eyebrow: { en: 'Starting points', fa: 'نقاط شروع' },
    title: { en: 'Where does work get stuck?', fa: 'کار کجا گیر می‌کند؟' },
    intro: {
      en: 'Every engagement starts with a concrete problem. These are the problems the work is designed for. Choose the one closest to yours.',
      fa: 'هر همکاری از یک مسئله مشخص شروع می‌شود. این‌ها مسئله‌هایی هستند که این کار برای آن‌ها طراحی شده است. نزدیک‌ترین مورد به وضعیت خود را انتخاب کنید.',
    },
  },
  pillars: {
    eyebrow: { en: 'What we do', fa: 'کاری که انجام می‌دهیم' },
    title: { en: 'Three ways to work together', fa: 'سه شیوه همکاری' },
    intro: {
      en: 'The three disciplines connect: a decision system needs a product strategy behind it and dependable engineering underneath it.',
      fa: 'این سه حوزه به هم پیوند می‌خورند: یک سیستم تصمیم به استراتژی محصول در پشت و مهندسی قابل‌اعتماد در زیر نیاز دارد.',
    },
    more: { en: 'About this pillar', fa: 'درباره این حوزه' },
  },
  how: {
    link: { en: 'See how we work', fa: 'روش کار ما را ببینید' },
    services: { en: 'Ways to work together', fa: 'شیوه‌های همکاری' },
  },
  work: {
    eyebrow: { en: 'Selected work', fa: 'کارهای منتخب' },
    title: { en: 'Built, measured and documented — including what failed.', fa: 'ساخته‌شده، سنجیده‌شده و مستندشده — از جمله آنچه شکست خورد.' },
    intro: {
      en: 'No client case studies are claimed here. These are Quantiviq’s own systems, each with its real status and its limits.',
      fa: 'اینجا هیچ مطالعه موردی مشتری ادعا نمی‌شود. این‌ها سیستم‌های خود کوانتی‌ویک هستند، هر کدام با وضعیت واقعی و محدودیت‌های خود.',
    },
    link: { en: 'All work', fa: 'همه کارها' },
    open: { en: 'Inspect the record', fa: 'مشاهده سابقه' },
  },
  pov: {
    eyebrow: { en: 'Point of view', fa: 'دیدگاه' },
    body: {
      en: 'A company that only executes repeats yesterday’s decisions faster. The work here is designed to change that: better evidence in, clearer decisions, and systems people can inspect.',
      fa: 'شرکتی که فقط اجرا می‌کند، تصمیم‌های دیروز را سریع‌تر تکرار می‌کند. کار اینجا برای تغییر همین وضعیت طراحی شده است: شواهد بهتر در ورودی، تصمیم‌های روشن‌تر، و سیستم‌هایی که قابل بررسی باشند.',
    },
    link: { en: 'Read the thinking', fa: 'تحلیل‌ها را بخوانید' },
  },
  founder: {
    eyebrow: { en: 'The founder', fa: 'بنیان‌گذار' },
    label: { en: 'Professional background', fa: 'سابقه حرفه‌ای' },
    about: { en: 'About the founder', fa: 'درباره بنیان‌گذار' },
    journey: { en: 'Career journey', fa: 'مسیر شغلی' },
    work: { en: 'Engineering work', fa: 'کارهای مهندسی' },
    resume: { en: 'Résumé', fa: 'رزومه' },
  },
  insights: {
    eyebrow: { en: 'Insights', fa: 'تحلیل‌ها' },
    title: { en: 'How the work thinks', fa: 'تفکر پشت این کار' },
    link: { en: 'All articles', fa: 'همه مقاله‌ها' },
    /** Preferred order; missing slugs are skipped, so the list survives content changes. */
    slugs: ['marketplace-monetization-incremental-value', 'from-ai-prototype-to-production', 'human-in-the-loop-vs-human-on-the-loop', 'prioritizing-high-value-ai-missions'],
  },
  closing: {
    eyebrow: { en: 'Next step', fa: 'گام بعدی' },
    title: { en: 'Have a problem worth looking at?', fa: 'مسئله‌ای دارید که ارزش نگاه کردن داشته باشد؟' },
    body: {
      en: 'Bring a workflow, a decision or a product idea. You will get an honest view of whether this is the right starting point — and what it would take to know.',
      fa: 'یک گردش‌کار، یک تصمیم یا یک ایده محصول مطرح کنید. دیدگاهی صادقانه می‌گیرید که آیا این نقطه شروع درستی هست یا نه — و برای دانستنش چه لازم است.',
    },
    primary: { en: 'Discuss a Project', fa: 'درباره یک پروژه گفت‌وگو کنیم' },
    secondary: { en: 'Explore Our Work', fa: 'کارها را ببینید' },
  },
} as const;

/**
 * Problem cards: one complete sentence the site already publishes for a service path (English and
 * Persian alike), each pointing at its pillar. Sentences are not split: the two languages
 * punctuate them differently.
 */
export const HOME_PROBLEMS: readonly { offer: 'diagnostic' | 'rebuild' | 'infrastructure'; pillar: number }[] = [
  { offer: 'diagnostic', pillar: 0 },
  { offer: 'rebuild', pillar: 1 },
  { offer: 'infrastructure', pillar: 2 },
];

/** Evidence ids shown as "Selected work"; a missing id (before its page exists) is skipped. */
export const HOME_WORK: readonly string[] = ['phoenix', 'free-best-router', 'bandpass', 'company-brain'];

export const pick = <T,>(l: Locale, v: L<T>): T => v[l];
