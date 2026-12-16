import type { SolutionCategory } from './solutions/index';

/**
 * Three SERVICE pillars (repositioning brief, 2026-12-16).
 *
 * Named SERVICE_PILLARS to stay distinct from the insights PILLARS (topic hubs).
 *
 * The pillars REGROUP what the site already publishes (four service paths, a 40-solution
 * library, case studies). They are a strategic focus, not a claim that every listed
 * service is for sale: "included / not included" lists stay off the pages until the
 * owner confirms deliverability (claims register O-3).
 *
 * English is the source; Persian strings are marked "needs owner review" until a native
 * reader signs them off (implementation plan A9).
 */

export type L<T> = { en: T; fa: T };

export type ServicePillarId = 'ai-decision-intelligence' | 'product-strategy-and-transformation' | 'ai-product-engineering';

export interface ServicePillar {
  readonly id: ServicePillarId;
  /** Canonical route WITHOUT the locale prefix. */
  readonly href: string;
  readonly name: L<string>;
  /** One sentence for cards. */
  readonly short: L<string>;
  readonly h1: L<string>;
  readonly lede: L<string>;
  readonly audience: L<string[]>;
  /** Solution-library areas shown on the pillar page. */
  readonly categories: readonly SolutionCategory[];
  /** Keys of the existing service paths (i18n services.offers[].key). */
  readonly serviceKeys: readonly string[];
  /** Ids in the EVIDENCE registry. */
  readonly evidence: readonly string[];
  readonly cta: L<string>;
  /** Page <title> without the site suffix added by the layout template. */
  readonly seo: { readonly title: L<string>; readonly description: L<string> };
}

export const SERVICE_PILLARS: readonly ServicePillar[] = [
  {
    id: 'ai-decision-intelligence',
    href: '/services/ai-decision-intelligence',
    name: { en: 'AI & Decision Intelligence', fa: 'هوش مصنوعی و هوش تصمیم' },
    short: {
      en: 'Design AI systems that help people find relevant evidence, understand options and make better-informed decisions.',
      fa: 'سیستم‌های هوش مصنوعی طراحی می‌کنیم که کمک می‌کنند شواهد مرتبط پیدا شود، گزینه‌ها فهمیده شود و تصمیم‌ها آگاهانه‌تر گرفته شوند.',
    },
    h1: { en: 'Make AI useful where decisions matter.', fa: 'هوش مصنوعی را آنجا کارآمد کنید که تصمیم مهم است.' },
    lede: {
      en: 'AI should help people understand a situation, evaluate options and act with better information. Quantiviq explores and builds decision systems that connect relevant evidence, structured workflows and human judgment.',
      fa: 'هوش مصنوعی باید به افراد کمک کند وضعیت را بفهمند، گزینه‌ها را بسنجند و با اطلاعات بهتر عمل کنند. کوانتی‌ویک سیستم‌های تصمیم می‌سازد که شواهد مرتبط، گردش‌کارهای ساختاریافته و قضاوت انسانی را به هم پیوند می‌دهد.',
    },
    audience: {
      en: [
        'Leaders who suspect AI could improve a decision but do not yet have a validated use case',
        'Teams whose decisions depend on documents and knowledge spread across systems',
        'Product and technology owners who need an evaluation before they commit to a build',
      ],
      fa: [
        'رهبرانی که حدس می‌زنند هوش مصنوعی می‌تواند یک تصمیم را بهبود دهد اما هنوز مورد کاربرد اعتبارسنجی‌شده ندارند',
        'تیم‌هایی که تصمیم‌هایشان به اسناد و دانشی وابسته است که در سیستم‌های مختلف پخش شده',
        'مسئولان محصول و فناوری که پیش از تصمیم به ساخت، به یک ارزیابی نیاز دارند',
      ],
    },
    categories: ['enterprise', 'commerce', 'cx'],
    serviceKeys: ['diagnostic'],
    evidence: ['phoenix', 'decision-intelligence-lab', 'company-brain'],
    cta: { en: 'Discuss an AI decision challenge', fa: 'درباره یک چالش تصمیم گفت‌وگو کنید' },
    seo: {
      title: { en: 'AI & Decision Intelligence', fa: 'هوش مصنوعی و هوش تصمیم' },
      description: {
        en: 'Design evidence-aware AI systems and decision-support workflows with clear evaluation, human oversight and practical business goals.',
        fa: 'سیستم‌های هوش مصنوعی آگاه به شواهد و گردش‌کارهای پشتیبان تصمیم را با ارزیابی روشن، نظارت انسانی و اهداف واقع‌بینانه کسب‌وکار طراحی کنید.',
      },
    },
  },
  {
    id: 'product-strategy-and-transformation',
    href: '/services/product-strategy-and-transformation',
    name: { en: 'Product Strategy & Transformation', fa: 'استراتژی محصول و تحول' },
    short: {
      en: 'Clarify product direction, prioritize opportunities and connect product decisions to measurable business outcomes.',
      fa: 'جهت‌گیری محصول را روشن کنید، فرصت‌ها را اولویت‌بندی کنید و تصمیم‌های محصول را به نتایج قابل‌سنجش کسب‌وکار پیوند دهید.',
    },
    h1: { en: 'Build the right product, for the right reason.', fa: 'محصول درست را برای دلیل درست بسازید.' },
    lede: {
      en: 'Strong product work connects customer needs, business economics, organizational capability and technical reality. Quantiviq helps teams make those connections explicit and turn them into focused product decisions.',
      fa: 'کار قوی محصول، نیاز مشتری، اقتصاد کسب‌وکار، توان سازمان و واقعیت فنی را به هم پیوند می‌دهد. کوانتی‌ویک به تیم‌ها کمک می‌کند این پیوندها را روشن کنند و به تصمیم‌های محصول متمرکز تبدیل کنند.',
    },
    audience: {
      en: [
        'Chief Product Officers, Heads of Product and Product Directors',
        'COOs and function owners who need a workflow to change, not another tool',
        'Founders deciding what to build first and how to measure it',
      ],
      fa: [
        'مدیران ارشد محصول، رؤسای محصول و مدیران محصول',
        'مدیران عملیات و مسئولان واحدهایی که به تغییر یک گردش‌کار نیاز دارند، نه یک ابزار دیگر',
        'بنیان‌گذارانی که تصمیم می‌گیرند اول چه چیزی بسازند و چگونه آن را بسنجند',
      ],
    },
    categories: ['sales', 'finance', 'operations'],
    serviceKeys: ['rebuild', 'partnership'],
    evidence: ['smart-trader', 'living-organization-simulator'],
    cta: { en: 'Discuss a product challenge', fa: 'درباره یک چالش محصول گفت‌وگو کنید' },
    seo: {
      title: { en: 'Product Strategy & Transformation', fa: 'استراتژی محصول و تحول' },
      description: {
        en: 'Clarify product direction, prioritize opportunities and connect product execution to measurable business outcomes.',
        fa: 'جهت‌گیری محصول را روشن کنید، فرصت‌ها را اولویت‌بندی کنید و اجرای محصول را به نتایج قابل‌سنجش کسب‌وکار پیوند دهید.',
      },
    },
  },
  {
    id: 'ai-product-engineering',
    href: '/services/ai-product-engineering',
    name: { en: 'AI Product Engineering', fa: 'مهندسی محصول مبتنی بر هوش مصنوعی' },
    short: {
      en: 'Prototype, build and evaluate AI-enabled applications, integrations and workflows designed for practical use.',
      fa: 'برنامه‌ها، یکپارچه‌سازی‌ها و گردش‌کارهای مبتنی بر هوش مصنوعی را نمونه‌سازی، بسازید و ارزیابی کنید؛ برای استفاده در عمل.',
    },
    h1: { en: 'From promising idea to dependable product.', fa: 'از ایده‌ای امیدبخش تا محصولی قابل‌اعتماد.' },
    lede: {
      en: 'AI product engineering is more than connecting a model to an interface. It requires clear requirements, reliable data flows, integration, evaluation, observability and a plan for what happens when the system is uncertain or fails.',
      fa: 'مهندسی محصول مبتنی بر هوش مصنوعی فقط اتصال یک مدل به یک رابط نیست. به نیازمندی‌های روشن، جریان‌های قابل‌اعتماد داده، یکپارچه‌سازی، ارزیابی، رصد و برنامه‌ای برای زمانی که سیستم نامطمئن است یا شکست می‌خورد نیاز دارد.',
    },
    audience: {
      en: [
        'Technology leaders who need a partner to validate and build an AI-enabled system',
        'Engineering teams whose agent prototypes lack controls, context or evaluation',
        'Founders who need a technical path from idea to a working product',
      ],
      fa: [
        'رهبران فناوری که به یک شریک برای اعتبارسنجی و ساخت یک سیستم مبتنی بر هوش مصنوعی نیاز دارند',
        'تیم‌های مهندسی که نمونه‌های اولیه عامل‌هایشان فاقد کنترل، زمینه یا ارزیابی است',
        'بنیان‌گذارانی که به یک مسیر فنی از ایده تا محصول کارا نیاز دارند',
      ],
    },
    categories: [],
    serviceKeys: ['infrastructure'],
    evidence: ['free-best-router', 'universal-engineering-agent'],
    cta: { en: 'Discuss an engineering challenge', fa: 'درباره یک چالش مهندسی گفت‌وگو کنید' },
    seo: {
      title: { en: 'AI Product Engineering', fa: 'مهندسی محصول مبتنی بر هوش مصنوعی' },
      description: {
        en: 'Prototype, build and evaluate practical AI applications, integrations and workflows with clear system boundaries and measurable requirements.',
        fa: 'برنامه‌ها، یکپارچه‌سازی‌ها و گردش‌کارهای کاربردی مبتنی بر هوش مصنوعی را با مرزهای روشن سیستم و نیازمندی‌های قابل‌سنجش نمونه‌سازی، بسازید و ارزیابی کنید.',
      },
    },
  },
];

export const SERVICE_PILLAR_IDS: readonly ServicePillarId[] = SERVICE_PILLARS.map((p) => p.id);

export function servicePillarBySlug(slug: string): ServicePillar | undefined {
  return SERVICE_PILLARS.find((p) => p.href.endsWith('/' + slug));
}
