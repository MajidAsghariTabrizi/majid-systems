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
import '../living-organization.css';

export const viewport: Viewport = {
  themeColor: '#080b09', colorScheme: 'dark',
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
  return (
    <LivingHome>
      {locale === 'en' && <link rel="preload" href="/fonts/Inter-Variable-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
      <link rel="preload" as="image" media="(min-width: 1001px)" href="/images/living-organization/tree-1536.webp" imageSrcSet="/images/living-organization/tree-768.webp 768w, /images/living-organization/tree-1280.webp 1280w, /images/living-organization/tree-1536.webp 1536w" imageSizes="75vw" fetchPriority="high" />
      <link rel="preload" as="image" media="(max-width: 1000px)" href="/images/living-organization/tree-mobile-480.webp" imageSrcSet="/images/living-organization/tree-mobile-480.webp 480w, /images/living-organization/tree-mobile-768.webp 768w" imageSizes="(max-width: 500px) 100vw, 500px" fetchPriority="high" />

      <section className="lo-hero" aria-labelledby="lo-title">
        <div className="lo-container lo-hero-content">
          <div className="lo-hero-copy" dir={locale === 'fa' ? 'rtl' : 'ltr'}>
            <p className="lo-eyebrow">{t.eyebrow}</p>
            <h1 id="lo-title" className="lo-display"><span>{t.headline}</span><em>{t.headlineSecond}</em></h1>
            <p className="lo-hero-intro">{t.intro}</p>
            <LivingSimulator locale={locale} hero />
          </div>
          <LivingAnatomy locale={locale} hero />
        </div>
        <div className="lo-hero-bottom lo-container"><p>{t.caption}</p><a href="#structure" className="lo-scroll-cue">{locale === 'fa' ? 'درون سازمان' : 'Inside the organization'}<span aria-hidden="true" /></a><LivingMotionControl locale={locale} /></div>
      </section>

      <section className="lo-section lo-structure" id="structure" aria-labelledby="lo-structure-title">
        <div className="lo-structure-shadow" aria-hidden="true" />
        <div className="lo-container lo-editorial-grid">
          <div><p className="lo-eyebrow">{t.structureEyebrow}</p><h2 id="lo-structure-title" className="lo-heading">{t.structureTitle}</h2></div>
          <div className="lo-editorial-body"><p className="lo-lead">{t.structureLead}</p><p>{t.structureBody}</p><p className="lo-model-note">{t.modelNote}</p></div>
        </div>
      </section>

      <section className="lo-section lo-anatomy" id="anatomy" aria-labelledby="lo-anatomy-title">
        <div className="lo-container">
          <div className="lo-section-heading"><p className="lo-eyebrow">{t.anatomyEyebrow}</p><h2 className="lo-heading" id="lo-anatomy-title">{t.anatomyTitle}</h2><p className="lo-section-intro">{t.anatomyBody}</p></div>
          <LivingAnatomy locale={locale} />
          <aside className="lo-authority"><span className="lo-authority-seal" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="M18 3 30 8v10c0 7-5 12-12 15C11 30 6 25 6 18V8Z"/><path d="m12 18 4 4 8-9"/></svg></span><div><h3>{t.authority}</h3><p>{t.authorityBody}</p></div></aside>
        </div>
      </section>

      <section className="lo-section lo-execution" aria-labelledby="lo-execution-title">
        <div className="lo-container">
          <div className="lo-editorial-grid"><div><p className="lo-eyebrow">{t.executionEyebrow}</p><h2 id="lo-execution-title" className="lo-heading">{t.executionTitle}</h2></div><div className="lo-editorial-body"><p>{t.executionBody}</p><Link prefetch={false} className="lo-text-link" href={`/${locale}/mind/flows`}>{t.executionLink}</Link></div></div>
          <SystemFlow steps={flow} locale={locale} />
        </div>
      </section>

      <section className="lo-section lo-experience" id="experience" aria-labelledby="lo-experience-title">
        <div className="lo-container lo-experience-grid">
          <div className="lo-experience-plate" aria-hidden="true">
            <svg viewBox="0 0 600 440"><defs><linearGradient id="lo-plate-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#243222"/><stop offset="1" stopColor="#0b100c"/></linearGradient></defs><rect x="24" y="24" width="552" height="392" rx="2" fill="url(#lo-plate-gradient)"/><g fill="none" stroke="#7d9270"><path d="M300 334V280C300 243 225 238 225 190V140M300 280C300 243 375 238 375 190V140M225 190C225 172 125 172 125 140M375 190C375 172 475 172 475 140M300 334C244 339 190 364 134 369M300 334C356 339 410 364 466 369M300 334V374"/><path d="M300 280V101" strokeDasharray="3 7"/></g><g fill="#101810" stroke="#b5c9a0"><circle cx="300" cy="280" r="31"/><circle cx="225" cy="140" r="10"/><circle cx="375" cy="140" r="10"/><circle cx="125" cy="140" r="7"/><circle cx="475" cy="140" r="7"/><circle cx="300" cy="100" r="14"/><circle cx="134" cy="369" r="5"/><circle cx="466" cy="369" r="5"/></g><path d="m290 280 7 7 14-16" fill="none" stroke="#b5c9a0" strokeWidth="2"/></svg>
          </div>
          <div><p className="lo-eyebrow">{t.experienceEyebrow}</p><h2 id="lo-experience-title" className="lo-heading">{t.experienceTitle}</h2><p className="lo-section-intro">{t.experienceBody}</p><LivingSimulator locale={locale} /><p className="lo-experience-label">{t.experienceLabel}</p><p className="lo-experience-note">{t.experienceNote}</p></div>
        </div>
      </section>

      <section className="lo-section lo-intelligence" aria-labelledby="lo-intelligence-title">
        <div className="lo-container lo-editorial-grid">
          <div><p className="lo-eyebrow">{t.intelligenceEyebrow}</p><h2 id="lo-intelligence-title" className="lo-heading">{t.intelligenceTitle}</h2><p className="lo-section-intro">{t.intelligenceBody}</p><Link prefetch={false} href={`/${locale}/proof`} className="lo-text-link">{t.intelligenceLink}</Link></div>
          <div className="lo-intelligence-list">{t.intelligenceDetails.map((item) => <div key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>)}</div>
        </div>
      </section>

      <section className="lo-closing" aria-labelledby="lo-closing-title">
        <LivingAtmosphere locale={locale} />
        <div className="lo-container lo-closing-content"><p className="lo-eyebrow">{t.finalEyebrow}</p><h2 id="lo-closing-title" className="lo-display">{t.finalTitle}</h2><p>{t.finalBody}</p><div className="lo-experience-actions"><Link prefetch={false} href={`/${locale}/explore#simulator`} className="lo-button lo-button-primary">{t.finalPrimary}</Link><Link prefetch={false} href={`/${locale}/contact`} className="lo-button lo-button-secondary">{t.finalSecondary}</Link></div></div>
      </section>
    </LivingHome>
  );
}
