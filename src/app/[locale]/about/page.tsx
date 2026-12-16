import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { dict, isLocale, localePath } from '@/content/i18n';
import { SERVICE_PILLARS } from '@/content/service-pillars';
import { SITE } from '@/content/shared';
import { socialMeta } from '@/lib/social';
import { Reveal } from '@/components/Reveal';

/**
 * /about — the company page (repositioning brief section 8, Stage 4).
 *
 * What Quantiviq is, the three pillars, how it works, the evidence-first principle
 * (the lifecycle and verification labels every published project carries) and the
 * founder block with the approved facts only (claims register F-1, F-2, F-3):
 * no team size, no offices, no clients, no founding date.
 */

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const t = dict(params.locale).meta.about;
  return {
    title: t.title,
    description: t.description,
    ...socialMeta({
      title: t.title,
      description: t.description,
      path: `/${params.locale}/about`,
      locale: params.locale === 'fa' ? 'fa' : 'en',
      languages: { en: '/en/about', fa: '/fa/about', 'x-default': '/en/about' },
    }),
  };
}

export default async function AboutPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const l = params.locale;
  const t = dict(l).about;
  const en = l === 'fa' ? <span className="shared-en-mark" lang="en" dir="ltr">EN</span> : null;

  return (
    <>
      <section className="q-hero" style={{ minHeight: 'auto', paddingBottom: '2rem' }}>
        <div className="container-narrow">
          <span className="eyebrow sig">{t.eyebrow}</span>
          <h1 className="q-display">{t.h1}</h1>
          <p className="q-hero-body" style={{ maxWidth: '62ch' }}>{t.lede}</p>
        </div>
      </section>

      <section className="q-section" style={{ borderTop: 0 }} aria-label={t.whatTitle}>
        <div className="container-narrow">
          <Reveal>
            <h2 className="q-h2">{t.whatTitle}</h2>
            <p className="q-founder-p">{t.p1}</p>
            <p className="q-founder-p">{t.p2}</p>
          </Reveal>
        </div>
      </section>

      <section className="q-section" aria-label={t.pillarsTitle}>
        <div className="container-wide">
          <Reveal>
            <h2 className="q-h2">{t.pillarsTitle}</h2>
            <p className="q-founder-p">{t.pillarsIntro}</p>
          </Reveal>
          <ul className="pillar-list pillar-cards">
            {SERVICE_PILLARS.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i * 60}>
                <Link href={localePath(l, p.href)}>
                  <strong>{p.name[l]}</strong>
                  <span>{p.short[l]}</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="q-section" aria-label={t.howTitle}>
        <div className="container-narrow">
          <Reveal>
            <h2 className="q-h2">{t.howTitle}</h2>
            <p className="q-founder-p">{t.howBody}</p>
            <div className="hero-actions" style={{ marginTop: '0.75rem' }}>
              <Link href={localePath(l, '/method')} className="btn">{t.methodCta} <span className="arrow" aria-hidden>→</span></Link>
              <Link href={localePath(l, '/services')} className="btn">{t.servicesCta} <span className="arrow" aria-hidden>→</span></Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="q-section" aria-label={t.evidenceTitle}>
        <div className="container-narrow">
          <Reveal>
            <h2 className="q-h2">{t.evidenceTitle}</h2>
            <p className="q-founder-p">{t.evidenceBody}</p>
            <div className="hero-actions" style={{ marginTop: '0.75rem' }}>
              <Link href={localePath(l, '/proof')} className="btn">{t.workCta} <span className="arrow" aria-hidden>→</span></Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="q-section" aria-label={t.founderTitle}>
        <div className="container-narrow">
          <Reveal>
            <div className="founder-identity" data-founder="majid-asghari-tabrizi">
              <p className="founder-name">
                {SITE.fullName} <span aria-hidden="true">·</span> {SITE.fullNameFa}
              </p>
              <p className="founder-title">{t.founderTitle}</p>
              <p className="q-founder-p">{t.founderBody}</p>
              <a
                className="founder-linkedin"
                href={SITE.linkedinUrl}
                rel="me noopener"
                target="_blank"
              >
                {t.founderLinkedIn} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </Reveal>
          <Reveal>
            <div className="hero-actions" style={{ marginTop: '1.25rem' }}>
              <Link href={localePath(l, '/leadership')} className="btn">{t.founderPageCta} <span className="arrow" aria-hidden>→</span></Link>
              <Link href="/profile" className="btn">{t.profileCta} {en}</Link>
              <Link href="/resume" className="btn">{t.resumeCta} {en}</Link>
              <Link href="/journey" className="btn">{t.journeyCta} {en}</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="q-section" aria-label={t.ctaTitle}>
        <div className="container-narrow">
          <Reveal>
            <h2 className="q-h2">{t.ctaTitle}</h2>
            <p className="q-founder-p">{t.ctaBody}</p>
            <div className="hero-actions" style={{ marginTop: '1rem' }}>
              <Link href={`/${l}/contact`} className="btn btn-primary">
                {t.cta} <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
