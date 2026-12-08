import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dict, isLocale } from '@/content/i18n';
import { socialMeta } from '@/lib/social';
import { livingContent } from '@/content/living-organization';
import { LivingAtmosphere } from '@/components/living/LivingAtmosphere';
import { LivingAnatomy } from '@/components/living/LivingAnatomy';
import { LivingSimulator } from '@/components/living/LivingSimulator';
import { LivingHome, LivingMotionControl } from '@/components/living/LivingHome';
import { SystemFlow } from '@/components/LearningLoop';
import { CATEGORIES, SOLUTIONS, STATUS_LABEL } from '@/content/solutions';
import { curatedEvidence, curatedSolutions } from '@/content/model';
import { mindAskHref } from '@/components/mind/context';
import { SITE } from '@/content/shared';
import '../design-system/home.css';


/* Information-architecture refactor (2026-11-30): the homepage is the routing layer.
   Existing dictionary copy is reused; the few new strings live here once, EN + FA. */
const ia = {
  en: {
    entryEyebrow: 'Business entry points', entryTitle: 'Where does work get stuck?', entryBody: 'Choose a business area to see the solutions designed for it, or answer a few questions and let the finder narrow the list.',
    finder: 'Find your solution', finderNote: 'Three questions, three recommendations',
    curatedEyebrow: 'Curated solutions', curatedTitle: 'Five offerings with a documented delivery path.', curatedBody: 'One per business area. A documented delivery path means a scoped engagement with agreed stages — not a shipped product or a verified customer deployment. The full library holds 40 solutions across six areas.', allSolutions: 'All 40 solutions',
    systemNote: 'Eight layers, governance and authority', evidenceEyebrow: 'Evidence', evidenceTitle: 'What has actually been built, tested or retired.', evidenceBody: 'Status labels are explicit — builder-attested, publicly verifiable, retired, archived — and every item links to its canonical record. No customer results are claimed.', evidenceLink: 'Evidence overview', evidenceOpen: 'Inspect the record',
    servicesLink: 'Ways to work together', founderLinksLabel: 'Professional background', leadership: 'Leadership', journey: 'Career journey', work: 'Engineering work',
    askMind: 'Ask Quantiviq Mind', mindQuestion: 'How does an AI-native organization start with one workflow?',
  },
  fa: {
    entryEyebrow: 'نقاط ورود کسب‌وکار', entryTitle: 'کار کجا گیر می‌کند؟', entryBody: 'حوزه کسب‌وکار خود را انتخاب کنید تا راهکارهای طراحی‌شده برای آن را ببینید، یا به چند پرسش پاسخ دهید تا یابنده فهرست را برایتان محدود کند.',
    finder: 'راهکار خود را پیدا کنید', finderNote: 'سه پرسش، سه پیشنهاد',
    curatedEyebrow: 'راهکارهای منتخب', curatedTitle: 'پنج پیشنهاد با مسیر اجرای مشخص.', curatedBody: 'یکی برای هر حوزه کسب‌وکار. مسیر اجرای مشخص یعنی همکاری محدود با مراحل توافق‌شده — نه محصول آماده و نه استقرار تأییدشده نزد مشتری. کتابخانه کامل ۴۰ راهکار در شش حوزه دارد.', allSolutions: 'همه ۴۰ راهکار',
    systemNote: 'هشت لایه، حاکمیت و اختیار', evidenceEyebrow: 'شواهد', evidenceTitle: 'چه چیزی واقعاً ساخته، آزموده یا بازنشسته شده است.', evidenceBody: 'برچسب وضعیت صریح است — با گواهی سازنده، قابل راستی‌آزمایی عمومی، بازنشسته، بایگانی‌شده — و هر مورد به سابقه اصلی خود پیوند دارد. هیچ نتیجه مشتری ادعا نمی‌شود.', evidenceLink: 'مرور شواهد', evidenceOpen: 'مشاهده سابقه',
    servicesLink: 'شیوه‌های همکاری', founderLinksLabel: 'سابقه حرفه‌ای', leadership: 'رهبری', journey: 'مسیر شغلی', work: 'کارهای مهندسی',
    askMind: 'از کوانتی‌ویک مایند بپرسید', mindQuestion: 'یک سازمان بومی هوش مصنوعی چگونه از یک گردش کار شروع می‌کند؟',
  },
} as const;

export const viewport: Viewport = {
  themeColor: '#060507', colorScheme: 'dark',
  width: 'device-width', initialScale: 1, maximumScale: 5,
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const l = params.locale;
  const t = dict(l).meta.home;
  return {
    title: t.title,
    description: t.description,
    ...socialMeta({
      title: t.title,
      description: t.description,
      path: `/${l}`,
      locale: l === 'fa' ? 'fa' : 'en',
      languages: { en: '/en', fa: '/fa', 'x-default': '/en' },
    }),
  };
}

export default async function LocaleHome({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = livingContent(locale);
  const flow = dict(locale).home.flow;
  const I = ia[locale];
  const m = dict(locale).method;
  const a = dict(locale).about;
  const h = dict(locale).hero;
  const curated = curatedSolutions(5).map((v) => SOLUTIONS.find((x) => x.id === v.id)!);
  const evidence = curatedEvidence(5);
  return (
    <LivingHome>
      {locale === 'en' && <link rel="preload" href="/fonts/Inter-Variable-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
      <link rel="preload" as="image" href="/scene/strata-poster-600.webp" imageSrcSet="/scene/strata-poster-600.webp 600w, /scene/strata-poster-1200.webp 1200w" imageSizes="(max-width: 1000px) 100vw, 52vw" fetchPriority="high" />

      <section className="lo-hero" aria-labelledby="lo-title">
        <div className="lo-container lo-hero-content">
          <div className="lo-hero-copy" dir={locale === 'fa' ? 'rtl' : 'ltr'}>
            <p className="lo-eyebrow">{t.eyebrow}</p>
            <h1 id="lo-title" className="lo-display"><span>{t.headline}</span><em>{t.headlineSecond}</em></h1>
            <p className="lo-hero-intro">{locale === 'fa'
              ? 'از یک کار تکراری شروع کنید. ببینید هوش مصنوعی کجا کمک می‌کند، نتیجه را چطور می‌سنجید و چه کسی آن را تأیید می‌کند.'
              : 'Start with one repeatable task. See where AI can help, how to measure the result, and who should approve it.'}</p>
            <LivingSimulator locale={locale} hero />
          </div>
          <LivingAnatomy locale={locale} hero />
        </div>
        <div className="lo-hero-bottom lo-container"><p>{t.caption}</p><a href="#entry" className="lo-scroll-cue">{locale === 'fa' ? 'درون سازمان' : 'Inside the organization'}<span aria-hidden="true" /></a><LivingMotionControl locale={locale} /></div>
      </section>

      {/* ---- 02 · Business entry points: pick an area or let the finder narrow the list ---- */}
      <section className="lo-section lo-entry" id="entry" aria-labelledby="lo-entry-title">
        <div className="lo-container">
          <div className="lo-section-heading"><p className="lo-eyebrow">{I.entryEyebrow}</p><h2 id="lo-entry-title" className="lo-heading">{I.entryTitle}</h2><p className="lo-section-intro">{I.entryBody}</p></div>
          <div className="lo-entry-grid">
            {CATEGORIES.map((c) => (
              <Link key={c.key} prefetch={false} className="lo-entry-card" href={`/${locale}/solutions?domain=` + c.key}>
                <span className="lo-entry-count">{String(SOLUTIONS.filter((x) => x.category === c.key).length).padStart(2, '0')}</span>
                <span className="lo-entry-name">{c.label[locale]}</span>
              </Link>
            ))}
            <Link prefetch={false} className="lo-entry-card lo-entry-card-finder" href={`/${locale}/solutions/find`}>
              <span className="lo-entry-count" aria-hidden="true">?</span>
              <span className="lo-entry-name">{I.finder}</span>
              <span className="lo-entry-note">{I.finderNote}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---- 03 · Curated solutions: documented delivery path, one per business area ---- */}
      <section className="lo-section" id="solutions" aria-labelledby="lo-curated-title">
        <div className="lo-container">
          <div className="lo-section-heading"><p className="lo-eyebrow">{I.curatedEyebrow}</p><h2 id="lo-curated-title" className="lo-heading">{I.curatedTitle}</h2><p className="lo-section-intro">{I.curatedBody}</p></div>
          <div className="sol-grid lo-curated-grid">
            {curated.map((s) => (
              <article className="sol-card" data-category={s.category} key={s.id}>
                <div className="sol-card-top"><span className="sol-cat">{CATEGORIES.find((c) => c.key === s.category)!.label[locale]}</span></div>
                <h3><Link href={`/${locale}/solutions/` + s.id}>{s.title[locale]}</Link></h3>
                <p className="sol-one">{s.oneLiner[locale]}</p>
                <div className="sol-badges"><span className="sol-badge flagship">{STATUS_LABEL.flagship[locale]}</span></div>
              </article>
            ))}
          </div>
          <div className="lo-section-actions"><Link prefetch={false} className="lo-button lo-button-secondary" href={`/${locale}/solutions`}>{I.allSolutions}</Link></div>
        </div>
      </section>

      {/* ---- 04 · How Quantiviq works: one operating logic, then the two full experiences ---- */}
      <section className="lo-section lo-execution" id="how" aria-labelledby="lo-execution-title">
        <div className="lo-container">
          <div className="lo-editorial-grid"><div><p className="lo-eyebrow">{t.executionEyebrow}</p><h2 id="lo-execution-title" className="lo-heading">{t.executionTitle}</h2></div><div className="lo-editorial-body"><p>{t.executionBody}</p><p className="lo-model-note">{t.modelNote}</p><Link prefetch={false} className="lo-text-link" href={`/${locale}/mind/flows`}>{t.executionLink}</Link></div></div>
          <SystemFlow steps={flow} locale={locale} />
          <aside className="lo-authority"><span className="lo-authority-seal" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="M18 3 30 8v10c0 7-5 12-12 15C11 30 6 25 6 18V8Z"/><path d="m12 18 4 4 8-9"/></svg></span><div><h3>{t.authority}</h3><p>{t.authorityBody}</p></div></aside>
          <div className="lo-continue-grid">
            <article className="lo-continue-card">
              <p className="lo-eyebrow">{t.experienceEyebrow}</p>
              <h3>{t.experienceTitle}</h3>
              <p>{t.experienceBody}</p>
              <p className="lo-experience-label">{t.experienceLabel}</p>
              <Link prefetch={false} className="lo-button lo-button-primary" href={`/${locale}/explore#simulator`}>{t.experienceOpen}</Link>
            </article>
            <article className="lo-continue-card">
              <p className="lo-eyebrow">{t.anatomyEyebrow}</p>
              <h3>{t.anatomyTitle}</h3>
              <p>{t.anatomyBody}</p>
              <p className="lo-experience-label">{I.systemNote}</p>
              <Link prefetch={false} className="lo-button lo-button-secondary" href={`/${locale}/system`}>{t.secondary}</Link>
            </article>
          </div>
        </div>
      </section>

      {/* ---- 05 · Evidence: explicit status, canonical records, no customer results claimed ---- */}
      <section className="lo-section" id="evidence" aria-labelledby="lo-evidence-title">
        <div className="lo-container lo-editorial-grid">
          <div><p className="lo-eyebrow">{I.evidenceEyebrow}</p><h2 id="lo-evidence-title" className="lo-heading">{I.evidenceTitle}</h2><p className="lo-section-intro">{I.evidenceBody}</p><Link prefetch={false} href={`/${locale}/proof`} className="lo-text-link">{I.evidenceLink}</Link></div>
          <ul className="lo-evidence-list">
            {evidence.map((e) => (
              <li key={e.id}>
                <div className="lo-evidence-head"><h3>{e.title[locale]}</h3><span className={`lo-status lo-status-` + e.lifecycle}>{e.lifecycleLabel[locale]}</span><span className={`lo-verify lo-verify-` + e.verification.toLowerCase()}>{e.verificationLabel[locale]}</span></div>
                <p>{e.summary[locale]}</p>
                <Link prefetch={false} className="lo-text-link" href={e.route.replace('/en/', '/' + locale + '/')}>{I.evidenceOpen}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- 06 · Engagement method: from problem to evaluated implementation ---- */}
      <section className="lo-section" id="method" aria-labelledby="lo-method-title">
        <div className="lo-container">
          <div className="lo-editorial-grid"><div><p className="lo-eyebrow">{m.eyebrow}</p><h2 id="lo-method-title" className="lo-heading">{m.h1}</h2></div><div className="lo-editorial-body"><p className="lo-lead">{m.lede}</p><p>{m.close}</p><div className="lo-section-actions"><Link prefetch={false} className="lo-text-link" href={`/${locale}/method`}>{dict(locale).home2.methodMore}</Link><Link prefetch={false} className="lo-text-link" href={`/${locale}/services`}>{I.servicesLink}</Link></div></div></div>
          <ol className="lo-method-strip">{m.stages.map((st) => <li key={st.title}><span>{st.title}</span><small>{st.note}</small></li>)}</ol>
        </div>
      </section>

      {/* ---- 07 · Founder: identity and credibility, professional paths kept separate ---- */}
      <section className="lo-section" id="founder" aria-labelledby="lo-founder-title">
        <div className="lo-container lo-editorial-grid">
          <div><p className="lo-eyebrow">{dict(locale).home2.founderEyebrow}</p><h2 id="lo-founder-title" className="lo-heading">{SITE.fullName}</h2><p className="lo-section-intro">{h.bodyP2}</p></div>
          <div className="lo-editorial-body"><p>{h.bodyP1}</p><p>{h.sub}</p><nav className="lo-founder-links" aria-label={I.founderLinksLabel}><Link prefetch={false} className="lo-text-link" href={`/${locale}/leadership`}>{I.leadership}</Link><Link prefetch={false} className="lo-text-link" href="/journey">{I.journey}</Link><Link prefetch={false} className="lo-text-link" href="/work">{I.work}</Link></nav></div>
        </div>
      </section>

      {/* ---- 08 · Next action: one business conversation, one lower-commitment path ---- */}
      <section className="lo-closing" aria-labelledby="lo-closing-title">
        <LivingAtmosphere locale={locale} />
        <div className="lo-container lo-closing-content"><p className="lo-eyebrow">{t.finalEyebrow}</p><h2 id="lo-closing-title" className="lo-display">{t.finalTitle}</h2><p>{t.finalBody}</p>
          <div className="lo-experience-actions"><Link prefetch={false} href={`/${locale}/contact`} className="lo-button lo-button-primary">{t.finalSecondary}</Link><Link prefetch={false} href={mindAskHref(locale, I.mindQuestion)} className="lo-button lo-button-secondary">{I.askMind}</Link></div>
        </div>
      </section>
    </LivingHome>
  );
}
