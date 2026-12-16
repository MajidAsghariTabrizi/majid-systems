import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { dict, isLocale } from '@/content/i18n';
import { socialMeta } from '@/lib/social';
import { evidenceRoute } from '@/lib/evidence-route';
import { HOME, HOME_PROBLEMS, HOME_WORK, pick } from '@/content/home';
import { livingContent } from '@/content/living-organization';
import { LivingAtmosphere } from '@/components/living/LivingAtmosphere';
import { LivingAnatomy } from '@/components/living/LivingAnatomy';
import { LivingHome, LivingMotionControl } from '@/components/living/LivingHome';
import { EVIDENCE } from '@/content/model';
import { SERVICE_PILLARS } from '@/content/service-pillars';
import { getArticles } from '@/content/insights';
import { SITE } from '@/content/shared';
import { HomeJsonLd } from '@/components/JsonLd';

import '../design-system/home.css';
import '../home-repositioning.css';

/**
 * Homepage (repositioning brief `5, 2026-12-16).
 *
 * Order answers a buyer's questions: what this is (hero) → is this my problem (starting
 * points) → what you do (three pillars) → how it works (method) → proof (selected work with
 * real status) → point of view → who is behind it (founder) → thinking (insights) → next step.
 * The previous thesis-first hero ("Organizations should think.") is kept as the point of view.
 * Copy lives in src/content/home.ts; facts come from the existing registries only.
 * Analytics note: events and ids already tracked here are left unchanged.
 */

export const viewport: Viewport = {
  themeColor: '#060507', colorScheme: 'dark',
  width: 'device-width', initialScale: 1, maximumScale: 5,
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const l = params.locale;
  const title = HOME.meta.title[l];
  const description = HOME.meta.description[l];
  return {
    title,
    description,
    ...socialMeta({
      title,
      description,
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
  const d = dict(locale);
  const m = d.method;
  const h = d.hero;
  const C = HOME;
  const path = (p: string) => `/${locale}${p}`;

  // Problem cards: one published sentence per pillar (service paths' "when this helps" copy, EN + FA).
  const offers = d.services.offers;
  const problems = HOME_PROBLEMS.map((q) => {
    const o = offers.find((x) => x.key === q.offer);
    return { text: o ? o.symptoms.trim() : '', pillar: SERVICE_PILLARS[q.pillar] };
  }).filter((x): x is { text: string; pillar: (typeof SERVICE_PILLARS)[number] } => x.text.length > 0);

  // Selected work: registry order by id; ids without a record yet are skipped.
  const work = HOME_WORK.map((id) => EVIDENCE.find((e) => e.id === id)).filter((e): e is NonNullable<typeof e> => Boolean(e)).slice(0, 3);

  const bySlug = new Map(getArticles(locale).map((a) => [a.slug, a]));
  const insights = C.insights.slugs.map((s) => bySlug.get(s)).filter((a): a is NonNullable<typeof a> => Boolean(a)).slice(0, 3);

  return (
    <LivingHome>
      {locale === 'en' && <link rel="preload" href="/fonts/Inter-Variable-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
      <link rel="preload" as="image" href="/scene/strata-poster-600.webp" imageSrcSet="/scene/strata-poster-600.webp 600w, /scene/strata-poster-1200.webp 1200w" imageSizes="(max-width: 1000px) 100vw, 52vw" fetchPriority="high" />

      <HomeJsonLd />
      {/* ---- 01 · Hero: what Quantiviq is, for whom, and the two next actions ---- */}
      <section className="lo-hero" aria-labelledby="lo-title">
        <div className="lo-container lo-hero-content">
          <div className="lo-hero-copy" dir={locale === 'fa' ? 'rtl' : 'ltr'}>
            <p className="lo-eyebrow">{pick(locale, C.hero.eyebrow)}</p>
            <h1 id="lo-title" className="lo-display"><span>{pick(locale, C.hero.h1)}</span></h1>
            <p className="lo-hero-intro">{pick(locale, C.hero.sub)}</p>
            <div className="lo-experience-actions" data-q-event="cta_click" data-q-role="primary">
              <Link prefetch={false} href={path('/contact')} className="lo-button lo-button-primary">{pick(locale, C.hero.primary)}</Link>
              <Link prefetch={false} href={path('/proof')} className="lo-button lo-button-secondary">{pick(locale, C.hero.secondary)}</Link>
            </div>
            <p className="lo-trust">{pick(locale, C.hero.trust)}</p>
          </div>
          <LivingAnatomy locale={locale} hero />
        </div>
        <div className="lo-hero-bottom lo-container"><p>{t.caption}</p><a href="#problems" className="lo-scroll-cue">{pick(locale, C.hero.scroll)}<span aria-hidden="true" /></a><LivingMotionControl locale={locale} /></div>
      </section>

      {/* ---- 02 · Starting points: the problems the work is designed for ---- */}
      <section className="lo-section lo-entry" id="problems" aria-labelledby="lo-entry-title">
        <div className="lo-container">
          <div className="lo-section-heading"><p className="lo-eyebrow">{pick(locale, C.problems.eyebrow)}</p><h2 id="lo-entry-title" className="lo-heading">{pick(locale, C.problems.title)}</h2><p className="lo-section-intro">{pick(locale, C.problems.intro)}</p></div>
          <div className="lo-entry-grid">
            {problems.map((p, i) => (
              <Link key={p.text + i} prefetch={false} className="lo-entry-card" href={path(p.pillar.href)}>
                <span className="lo-entry-count">{String(i + 1).padStart(2, '0')}</span>
                <span className="lo-entry-name">{p.text}</span>
                <small>{p.pillar.name[locale]}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---- 03 · Three pillars ---- */}
      <section className="lo-section" id="pillars" aria-labelledby="lo-pillars-title">
        <div className="lo-container">
          <div className="lo-section-heading"><p className="lo-eyebrow">{pick(locale, C.pillars.eyebrow)}</p><h2 id="lo-pillars-title" className="lo-heading">{pick(locale, C.pillars.title)}</h2><p className="lo-section-intro">{pick(locale, C.pillars.intro)}</p></div>
          <div className="lo-pillars">
            {SERVICE_PILLARS.map((p) => (
              <article className="lo-continue-card" key={p.id}>
                <h3>{p.name[locale]}</h3>
                <p>{p.short[locale]}</p>
                <Link prefetch={false} className="lo-text-link" href={path(p.href)}>{pick(locale, C.pillars.more)} <span aria-hidden="true">→</span></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---- 04 · How we work: the engagement method ---- */}
      <section className="lo-section" id="how" aria-labelledby="lo-method-title">
        <div className="lo-container">
          <div className="lo-editorial-grid"><div><p className="lo-eyebrow">{m.eyebrow}</p><h2 id="lo-method-title" className="lo-heading">{m.h1}</h2></div><div className="lo-editorial-body"><p className="lo-lead">{m.lede}</p><p>{m.close}</p><div className="lo-section-actions"><Link prefetch={false} className="lo-text-link" href={path('/method')}>{pick(locale, C.how.link)}</Link><Link prefetch={false} className="lo-text-link" href={path('/services')}>{pick(locale, C.how.services)}</Link></div></div></div>
          <ol className="lo-method-strip">{m.stages.map((st) => <li key={st.title}><span>{st.title}</span><small>{st.note}</small></li>)}</ol>
        </div>
      </section>

      {/* ---- 05 · Selected work: real status, no client results claimed ---- */}
      <section className="lo-section" id="work" aria-labelledby="lo-work-title">
        <div className="lo-container lo-editorial-grid">
          <div><p className="lo-eyebrow">{pick(locale, C.work.eyebrow)}</p><h2 id="lo-work-title" className="lo-heading">{pick(locale, C.work.title)}</h2><p className="lo-section-intro">{pick(locale, C.work.intro)}</p><Link prefetch={false} href={path('/proof')} className="lo-text-link">{pick(locale, C.work.link)}</Link></div>
          <ul className="lo-evidence-list">
            {work.map((e) => (
              <li key={e.id}>
                <div className="lo-evidence-head"><h3>{e.title[locale]}</h3><span className={`lo-status lo-status-${e.lifecycle}`}>{e.lifecycleLabel[locale]}</span><span className="lo-verify">{e.verificationLabel[locale]}</span></div>
                <p>{e.summary[locale]}</p>
                <Link prefetch={false} className="lo-text-link" href={evidenceRoute(locale, e.route)}>{pick(locale, C.work.open)}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- 06 · Point of view: the earlier thesis, kept where it belongs ---- */}
      <section className="lo-section lo-execution" id="point-of-view" aria-labelledby="lo-pov-title">
        <div className="lo-container">
          <div className="lo-editorial-grid"><div><p className="lo-eyebrow">{pick(locale, C.pov.eyebrow)}</p><blockquote className="lo-pov-quote" id="lo-pov-title"><span>“{t.headline}</span><em>{t.headlineSecond}”</em></blockquote></div><div className="lo-editorial-body"><p>{pick(locale, C.pov.body)}</p><Link prefetch={false} className="lo-text-link" href={path('/insights')}>{pick(locale, C.pov.link)}</Link></div></div>
          <div className="lo-continue-grid">
            <article className="lo-continue-card">
              <p className="lo-eyebrow">{t.experienceEyebrow}</p>
              <h3>{t.experienceTitle}</h3>
              <p>{t.experienceBody}</p>
              <p className="lo-experience-label">{t.experienceLabel}</p>
              <Link prefetch={false} className="lo-button lo-button-primary" href={path('/explore#simulator')}>{t.experienceOpen}</Link>
            </article>
            <article className="lo-continue-card">
              <p className="lo-eyebrow">{t.anatomyEyebrow}</p>
              <h3>{t.anatomyTitle}</h3>
              <p>{t.anatomyBody}</p>
              <Link prefetch={false} className="lo-button lo-button-secondary" href={path('/system')}>{t.secondary}</Link>
            </article>
          </div>
        </div>
      </section>

      {/* ---- 07 · Founder: published facts only ---- */}
      <section className="lo-section" id="founder" aria-labelledby="lo-founder-title">
        <div className="lo-container lo-editorial-grid">
          <div><p className="lo-eyebrow">{pick(locale, C.founder.eyebrow)}</p><h2 id="lo-founder-title" className="lo-heading">{SITE.fullName}</h2><p className="lo-section-intro">{h.bodyP2}</p></div>
          <div className="lo-editorial-body"><p>{h.bodyP1}</p><p>{h.sub}</p><nav className="lo-founder-links" aria-label={pick(locale, C.founder.label)}><Link prefetch={false} className="lo-text-link" href={path('/leadership')}>{pick(locale, C.founder.about)}</Link><Link prefetch={false} className="lo-text-link" href="/journey">{pick(locale, C.founder.journey)}</Link><Link prefetch={false} className="lo-text-link" href="/work">{pick(locale, C.founder.work)}</Link><Link prefetch={false} className="lo-text-link" href="/resume">{pick(locale, C.founder.resume)}</Link></nav></div>
        </div>
      </section>

      {/* ---- 08 · Insights preview ---- */}
      <section className="lo-section" id="insights" aria-labelledby="lo-insights-title">
        <div className="lo-container">
          <div className="lo-section-heading"><p className="lo-eyebrow">{pick(locale, C.insights.eyebrow)}</p><h2 id="lo-insights-title" className="lo-heading">{pick(locale, C.insights.title)}</h2><Link prefetch={false} className="lo-text-link" href={path('/insights')}>{pick(locale, C.insights.link)}</Link></div>
          <ul className="lo-insight-list">
            {insights.map((a) => (
              <li key={a.id}><Link prefetch={false} href={path('/insights/' + a.slug)}><strong>{a.title}</strong></Link></li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- 09 · Next step ---- */}
      <section className="lo-closing" aria-labelledby="lo-closing-title">
        <LivingAtmosphere locale={locale} />
        <div className="lo-container lo-closing-content"><p className="lo-eyebrow">{pick(locale, C.closing.eyebrow)}</p><h2 id="lo-closing-title" className="lo-display">{pick(locale, C.closing.title)}</h2><p>{pick(locale, C.closing.body)}</p>
          <div className="lo-experience-actions"><Link prefetch={false} href={path('/contact')} className="lo-button lo-button-primary">{pick(locale, C.closing.primary)}</Link><Link prefetch={false} href={path('/proof')} className="lo-button lo-button-secondary">{pick(locale, C.closing.secondary)}</Link></div>
        </div>
      </section>
    </LivingHome>
  );
}
