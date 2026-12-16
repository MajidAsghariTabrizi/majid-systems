import type { Locale } from '@/content/i18n';
import type { ServicePillarId } from '@/content/service-pillars';

/**
 * Deep-dive copy for the three pillar pages (repositioning brief 6.2–6.4, Stage 4).
 *
 * Evidence rule: every sentence REGROUPS something the site already publishes — the four
 * service paths, the solution library, the evidence registry (lifecycle + verification
 * labels), the /system page and the method. No client story, no metric beyond what the
 * registry already shows, no capability that is not already on the site. No "included /
 * not included" list: the limitations section only repeats the existing notPromised lines
 * and the registry's own scope statements (claims register O-3).
 *
 * English is the source; the Persian strings are marked "needs native review" in
 * docs/repositioning/STAGE_4_RECORD.md.
 */

export type PillarDeep = {
  problemsTitle: string;
  /** One line each; no client stories. */
  problems: string[];
  /** Paragraphs under "How Quantiviq helps", before the service-path cards. */
  approach: string[];
  /** Only on AI Product Engineering: the eight-layer strip linking to /system. */
  architecture?: { title: string; intro: string; link: string };
  /** Only on AI Product Engineering: evaluation / observability, as questions an engagement answers. */
  evaluation?: { title: string; intro: string; points: string[] };
  limitsTitle: string;
  limitsIntro: string;
  /** Registry scope statements restated; the service paths' notPromised lines are appended by the page. */
  limits: string[];
};

export const PILLAR_DEEP: Record<ServicePillarId, Record<Locale, PillarDeep>> = {
  'ai-decision-intelligence': {
    en: {
      problemsTitle: 'Problems this work addresses',
      problems: [
        'AI pilots that demo well and change nothing.',
        'Disagreement about where to start.',
        'A strategy deck with no operating model behind it.',
        'Decisions that depend on documents and knowledge spread across systems.',
        'No evaluation before committing to a build.',
      ],
      approach: [
        'A decision system earns its place by being measured before it is allowed to act. Quantiviq’s published systems follow that discipline: Phoenix ran only shadow decisions and refused every action until its gates agreed, and was retired when no opportunity cleared them; the Decision Intelligence Laboratory keeps each verdict explicit — validated or not established — on synthetic data; the Company Brain records support, counter-evidence and freshness for every claim.',
        'An engagement starts the same way. The AI Opportunity Diagnostic maps one real workflow, reviews where decisions and context actually move, and ends with a pilot recommendation that carries its own assumptions, success measures and stop conditions. What happens next — a scoped pilot, a rebuild of the function around that decision, or nothing — is decided on that evidence, not on enthusiasm.',
      ],
      limitsTitle: 'Limitations and what is not promised',
      limitsIntro: 'The scope note of every service path applies here as well: scope, timing and cost are agreed around the organization, and no outcome is guaranteed before there is evidence.',
      limits: [
        'Phoenix is retired and kept as a measured negative result, not a live system.',
        'The Laboratory runs on synthetic data; it is a demonstration, not a customer outcome.',
        'The Company Brain evidence is a personal instance, builder-attested, not an organization-wide deployment.',
      ],
    },
    fa: {
      problemsTitle: 'مسئله‌هایی که این کار به آن‌ها می‌پردازد',
      problems: [
        'پایلوت‌های هوش مصنوعی که نمایش خوبی دارند اما چیزی را تغییر نمی‌دهند.',
        'اختلاف‌نظر دربارهٔ نقطهٔ شروع.',
        'راهبردی مکتوب که مدل عملیاتی‌ای پشت آن نیست.',
        'تصمیم‌هایی که به اسناد و دانشی وابسته‌اند که در سیستم‌های مختلف پخش شده است.',
        'نبود ارزیابی پیش از تعهد به ساخت.',
      ],
      approach: [
        'یک سیستم تصمیم تنها زمانی جای خود را پیدا می‌کند که پیش از اجازهٔ اقدام، سنجیده شود. سیستم‌های منتشرشدهٔ کوانتی‌ویک به همین نظم پایبندند: Phoenix فقط تصمیم سایه‌ای می‌گرفت و تا وقتی همهٔ دروازه‌ها موافق نبودند از اقدام سر باز می‌زد، و در پایان بازنشسته شد چون هیچ فرصتی از دروازه‌ها عبور نکرد؛ آزمایشگاه هوش تصمیم هر رای را صریح نگه می‌دارد — تأییدشده یا تأییدنشده — روی دادهٔ مصنوعی؛ و مغز سازمان برای هر ادعا پشتوانه، شواهد مخالف و زمان آخرین بررسی را ثبت می‌کند.',
        'یک همکاری هم همین‌طور شروع می‌شود. نیازسنجی فرصت، یک گردش‌کار واقعی را ترسیم می‌کند، بررسی می‌کند تصمیم‌ها و زمینه از کجا حرکت می‌کنند، و با پیشنهادی تمام می‌شود که فرض‌ها، معیارهای موفقیت و شرایط توقف خودش را همراه دارد. اینکه گام بعدی چیست — یک پایلوت محدود، بازسازی آن بخش حول این تصمیم، یا هیچ کاری — بر پایهٔ همین شواهد تصمیم گرفته می‌شود، نه با شور.',
      ],
      limitsTitle: 'محدودیت‌ها و آنچه وعده داده نمی‌شود',
      limitsIntro: 'یادداشت دامنهٔ هر مسیر خدمات اینجا هم برقرار است: دامنه، زمان و هزینه متناسب با سازمان توافق می‌شود و پیش از وجود شواهد، هیچ نتیجه‌ای تضمین نمی‌شود.',
      limits: [
        'Phoenix بازنشسته شده و به‌عنوان یک نتیجهٔ منفی سنجش‌شده نگه داشته می‌شود، نه یک سیستم زنده.',
        'آزمایشگاه روی دادهٔ مصنوعی کار می‌کند؛ یک نمایش است، نه نتیجهٔ یک مشتری.',
        'شواهد مغز سازمان یک نمونهٔ شخصی و با گواهی سازنده است، نه استقرار در سطح یک سازمان.',
      ],
    },
  },
  'product-strategy-and-transformation': {
    en: {
      problemsTitle: 'Problems this work addresses',
      problems: [
        'Routine work overwhelms the team; improvements are hard to sustain or measure.',
        'Knowledge depends on a few people.',
        'Product priorities disconnected from business economics, organizational capability or technical reality.',
        'Leadership wants an operating model built around AI, but nobody owns both the organization and the systems side.',
      ],
      approach: [
        'Strong product work connects customer needs, business economics, organizational capability and technical reality. Quantiviq makes those connections explicit: Rebuild One Function redesigns one function end to end — its workflows, its decision rights and its knowledge state — implements a scoped pilot where that is mutually agreed, and puts a measurement plan next to it before anything expands.',
        'The discipline comes from the builder’s own systems. Smart Trader was archived when its data stream froze and is kept as a case study rather than presented as live; the Living Organization simulator runs four synthetic scenarios through the same operating logic and labels its values as conceptual, not measured. A client engagement is held to the same standard: a baseline first, a measured result second, a decision to expand third.',
        'An AI Transformation Partnership is the longer form of this work. It begins only after a diagnostic or a rebuilt function has proved the working relationship.',
      ],
      limitsTitle: 'Limitations and what is not promised',
      limitsIntro: 'The scope note of every service path applies here as well: scope, timing and cost are agreed around the organization, and no outcome is guaranteed before there is evidence.',
      limits: [
        'Smart Trader is archived — its market data stream froze on 2026-09-23. It is a case study, not a running system.',
        'The simulator is a demonstration with synthetic values; it is not a client result.',
      ],
    },
    fa: {
      problemsTitle: 'مسئله‌هایی که این کار به آن‌ها می‌پردازد',
      problems: [
        'کار تکراری تیم را زیر و رو می‌کند و بهبودها سخت تداوم می‌یابند یا سنجیده می‌شوند.',
        'دانش به چند نفر وابسته است.',
        'اولویت‌های محصول که با اقتصاد کسب‌وکار، توان سازمان یا واقعیت فنی پیوند ندارد.',
        'مدیریت می‌خواهد مدل عملیاتی را حول هوش مصنوعی بسازد، اما هیچ‌کس هم سازمان و هم سیستم‌ها را با هم در دست ندارد.',
      ],
      approach: [
        'کار قوی محصول، نیاز مشتری، اقتصاد کسب‌وکار، توان سازمان و واقعیت فنی را به هم پیوند می‌دهد. کوانتی‌ویک این پیوندها را روشن می‌کند: بازسازی یک بخش، آن بخش را از ابتدا تا انتها بازطراحی می‌کند — گردش‌کارها، حقوق تصمیم‌گیری و وضعیت دانشش — در صورت توافق یک پایلوت محدود اجرا می‌کند، و پیش از هر گسترش یک برنامهٔ سنجش کنارش می‌گذارد.',
        'این نظم از سیستم‌های خودِ سازنده می‌آید. Smart Trader وقتی جریان داده‌اش متوقف شد بایگانی شد و به‌عنوان مطالعهٔ موردی نگه داشته می‌شود، نه به‌عنوان یک سیستم زنده؛ شبیه‌ساز سازمان زنده چهار سناریوی مصنوعی را از همان منطق عملیاتی عبور می‌دهد و مقادیرش را مفهومی می‌داند، نه سنجیده‌شده. یک همکاری با مشتری هم با همین معیار سنجیده می‌شود: اول وضعیت پایه، بعد نتیجهٔ سنجیده‌شده، بعد تصمیم دربارهٔ گسترش.',
        'مشارکت در تحول، شکل بلندمدت‌تر همین کار است و تنها پس از یک نیازسنجی یا بازسازی یک بخش که رابطهٔ کاری را ثابت کرده باشد آغاز می‌شود.',
      ],
      limitsTitle: 'محدودیت‌ها و آنچه وعده داده نمی‌شود',
      limitsIntro: 'یادداشت دامنهٔ هر مسیر خدمات اینجا هم برقرار است: دامنه، زمان و هزینه متناسب با سازمان توافق می‌شود و پیش از وجود شواهد، هیچ نتیجه‌ای تضمین نمی‌شود.',
      limits: [
        'Smart Trader بایگانی شده است — جریان دادهٔ بازار آن در ۲۳ سپتامبر ۲۰۲۶ متوقف شد. یک مطالعهٔ موردی است، نه سیستمی که اجرا می‌شود.',
        'شبیه‌ساز یک نمایش با مقادیر مصنوعی است؛ نتیجهٔ یک مشتری نیست.',
      ],
    },
  },
  'ai-product-engineering': {
    en: {
      problemsTitle: 'Problems this work addresses',
      problems: [
        'Agent prototypes that lack reliable controls.',
        'Agents that lose context between sessions.',
        'No dependable way to assess performance.',
        'A promising demo with no path to a product a team can operate.',
      ],
      approach: [
        'AI product engineering is more than connecting a model to an interface. Agent & Intelligence Infrastructure starts from the real systems: an architecture and an agreed implementation scope covering evidence-linked organizational memory, agent execution, model routing, evaluation and operational monitoring, staged with verification gates and handed over in a form the client’s engineers can own.',
        'The reference points are public. The Model Router is an MIT-licensed, OpenAI-compatible router across model providers with capability-aware scoring and bounded failover; the Universal Engineering Agent is an MIT-licensed reference implementation of a profile-agnostic engineering-agent kernel with staged verification, failure classification and checkpointing. Both are published with their status: a released repository and a reference implementation, not customer deployments.',
      ],
      architecture: {
        title: 'The architecture behind it',
        intro: 'Quantiviq describes an AI-enabled organization as eight layers, from governance to the systems of record. Product engineering work is designed against them, so that what an agent may do, who approves and what evidence a decision rests on are explicit from the start.',
        link: 'See the full eight-layer model',
      },
      evaluation: {
        title: 'Evaluation and observability',
        intro: 'The ideas the existing infrastructure path is built around — stated here as the questions an engagement has to answer, not as a feature list.',
        points: [
          'Evaluation before release: a change to a model, a prompt or a tool passes a deterministic test suite before it ships; the Model Router’s published suite is the example.',
          'Bounded execution: agents run scoped to explicit tools and data, with checkpoints, budgets and every failure classified.',
          'Decision-level logging: each decision is recorded so engineers can inspect what the system did and why.',
          'Evidence-linked memory: what the system remembers carries its support, counter-evidence and freshness, so context can be checked rather than trusted.',
          'Human authority as policy: what agents may do alone, what needs approval and what is forbidden is a written artifact, not a convention.',
          'No vendor lock-in: model routing keeps the product from being bound to a single model provider.',
        ],
      },
      limitsTitle: 'Limitations and what is not promised',
      limitsIntro: 'The scope note of every service path applies here as well: scope, timing and cost are agreed around the organization, and no outcome is guaranteed before there is evidence.',
      limits: [
        'The published repositories are a released router and a reference kernel; neither is presented as a customer deployment.',
      ],
    },
    fa: {
      problemsTitle: 'مسئله‌هایی که این کار به آن‌ها می‌پردازد',
      problems: [
        'نمونه‌های اولیهٔ عامل‌ها که کنترل قابل اتکا ندارند.',
        'عامل‌هایی که زمینهٔ کار را بین جلسه‌ها گم می‌کنند.',
        'نبود راه قابل اتکا برای ارزیابی عملکرد.',
        'یک نمایش امیدبخش بدون مسیری به محصولی که یک تیم بتواند آن را اداره کند.',
      ],
      approach: [
        'مهندسی محصول مبتنی بر هوش مصنوعی فقط اتصال یک مدل به یک رابط نیست. زیرساخت عامل‌های هوشمند از سیستم‌های واقعی شروع می‌شود: یک معماری و دامنهٔ پیاده‌سازی توافق‌شده که حافظهٔ سازمانی پیوندخورده با شواهد، اجرای عامل، مسیریابی مدل، ارزیابی و پایش عملکرد را پوشش می‌دهد؛ مرحله‌به‌مرحله با دروازه‌های راستی‌آزمایی اجرا و در شکلی تحویل داده می‌شود که مهندسان شما بتوانند نگهش دارند.',
        'نقاط مرجع عمومی‌اند. مسیریاب مدل یک روتر سازگار با OpenAI و تحت مجوز MIT میان ارائه‌دهندگان مدل است، با امتیازدهی آگاه به توانایی‌ها و جایگزینی محدود؛ عامل مهندسی جهانی یک پیاده‌سازی مرجع با مجوز MIT از هسته‌عامل عامل‌های مهندسی، مستقل از پروفایل، با راستی‌آزمایی مرحله‌ای، طبقه‌بندی خطا و ایستگاه‌های بازبینی است. هر دو همراه وضعیتشان منتشر شده‌اند: یک مخزن منتشرشده و یک پیاده‌سازی مرجع، نه استقرار نزد مشتری.',
      ],
      architecture: {
        title: 'معماری پشت این کار',
        intro: 'کوانتی‌ویک یک سازمانِ مبتنی بر هوش مصنوعی را هشت لایه توصیف می‌کند؛ از حاکمیت تا سامانه‌های مرجع. کار مهندسی محصول در برابر همین لایه‌ها طراحی می‌شود تا از ابتدا روشن باشد یک عامل چه کاری می‌تواند انجام دهد، چه کسی تأیید می‌کند و یک تصمیم روی چه شواهدی استوار است.',
        link: 'مدل هشت‌لایه را کامل ببینید',
      },
      evaluation: {
        title: 'ارزیابی و رصد',
        intro: 'ایده‌هایی که مسیر زیرساخت موجود حول آن‌ها ساخته شده — اینجا به‌صورت پرسش‌هایی که یک همکاری باید پاسخ دهد، نه فهرست ویژگی.',
        points: [
          'ارزیابی پیش از انتشار: هر تغییر در مدل، پرامپت یا ابزار پیش از عرضه از یک مجموعهٔ آزمون قطعی عبور می‌کند؛ مجموعهٔ منتشرشدهٔ مسیریاب مدل نمونهٔ آن است.',
          'اجرای محدود: عامل‌ها در محدودهٔ ابزارها و داده‌های مشخص کار می‌کنند، با ایستگاه بازبینی، بودجه و طبقه‌بندی هر خطا.',
          'ثبت در سطح تصمیم: هر تصمیم ثبت می‌شود تا مهندسان ببینند سیستم چه کرده و چرا.',
          'حافظهٔ پیوندخورده با شواهد: آنچه سیستم به یاد می‌آورد، پشتوانه، شواهد مخالف و زمان آخرین بررسی خودش را دارد؛ زمینه را می‌توان بررسی کرد، نه فقط پذیرفت.',
          'اختیار انسانی به‌صورت سیاست: اینکه یک عامل چه کاری را می‌تواند تنها انجام دهد، چه چیزی تأیید می‌خواهد و چه چیزی ممنوع است، سندی مکتوب است، نه یک عرف.',
          'بدون وابستگی به یک تأمین‌کننده: مسیریابی مدل مانع می‌شود محصول به یک ارائه‌دهندهٔ مدل گره بخورد.',
        ],
      },
      limitsTitle: 'محدودیت‌ها و آنچه وعده داده نمی‌شود',
      limitsIntro: 'یادداشت دامنهٔ هر مسیر خدمات اینجا هم برقرار است: دامنه، زمان و هزینه متناسب با سازمان توافق می‌شود و پیش از وجود شواهد، هیچ نتیجه‌ای تضمین نمی‌شود.',
      limits: [
        'مخازن منتشرشده یک روتر منتشرشده و یک هستهٔ مرجع‌اند؛ هیچ‌کدام به‌عنوان استقرار نزد مشتری عرضه نمی‌شوند.',
      ],
    },
  },
};

/** Page chrome shared by the three pillar pages. */
export const PILLAR_PAGE_COPY = {
  en: {
    eyebrow: 'What We Do',
    whoFor: 'Who it is for',
    howWeHelp: 'How Quantiviq helps',
    serviceIntro: 'The service paths behind this pillar:',
    solutions: 'From the solution library',
    solutionsIntro: 'Proposed engagements from the library, grouped under this pillar. Each page states its readiness, deliverables and evaluation; none is a claim of a delivered result.',
    evidence: 'Evidence behind this work',
    evidenceIntro: 'Each item keeps its lifecycle and verification level. Nothing here is a client outcome.',
    methodTitle: 'How an engagement runs',
    methodBody: 'Five steps — understand, validate, design, build, measure — with a clear owner, practical deliverables and a way to assess the result at each one. Scope, timing and cost are agreed around the organization; no duration or outcome is promised up front.',
    methodLink: 'See how Quantiviq works',
    workLink: 'See the work',
    ctaTitle: 'Start with a conversation',
    ctaBody: 'Bring a problem, a workflow or a decision. You will be told honestly whether this is the right starting point.',
    lifecycle: 'Status',
    verification: 'Evidence level',
  },
  fa: {
    eyebrow: 'کارهایی که انجام می‌دهیم',
    whoFor: 'برای چه کسانی',
    howWeHelp: 'کوانتی‌ویک چگونه کمک می‌کند',
    serviceIntro: 'مسیرهای خدمات پشت این ستون:',
    solutions: 'از کتابخانه راهکارها',
    solutionsIntro: 'همکاری‌های پیشنهادی کتابخانه که زیر این ستون گروه شده‌اند. هر صفحه آمادگی، خروجی‌ها و روش ارزیابی خودش را می‌گوید؛ هیچ‌کدام ادعای نتیجهٔ تحویل‌شده نیست.',
    evidence: 'شواهد این کار',
    evidenceIntro: 'هر مورد چرخهٔ عمر و سطح شواهد خودش را نگه می‌دارد. هیچ‌کدام نتیجهٔ یک مشتری نیست.',
    methodTitle: 'یک همکاری چگونه پیش می‌رود',
    methodBody: 'پنج گام — شناخت، اعتبارسنجی، طراحی، ساخت، سنجش — با مسئول روشن، خروجی‌های عملی و راهی برای سنجش نتیجه در هر گام. دامنه، زمان و هزینه متناسب با سازمان توافق می‌شود؛ هیچ مدت یا نتیجه‌ای از پیش وعده داده نمی‌شود.',
    methodLink: 'روش کار کوانتی‌ویک را ببینید',
    workLink: 'کارها را ببینید',
    ctaTitle: 'با یک گفت‌وگو شروع کنید',
    ctaBody: 'یک مسئله، یک گردش‌کار یا یک تصمیم را مطرح کنید. صادقانه گفته می‌شود که این نقطه شروع مناسبی هست یا نه.',
    lifecycle: 'وضعیت',
    verification: 'سطح شواهد',
  },
} as const;
