import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { dict, isLocale, localePath } from '@/content/i18n';
import { SERVICE_PILLARS } from '@/content/service-pillars';
import { socialMeta } from '@/lib/social';
import { Reveal } from '@/components/Reveal';

/**
 * /services — the "What We Do" hub (repositioning brief 6.1, Stage 4).
 *
 * One paragraph on what Quantiviq does, the three pillar pages, the four existing
 * service paths kept as "ways to work together" (same service-card markup and the
 * same honest scope note as before), and one primary CTA to /contact. Everything
 * regroups content the site already publishes; no capability is added here.
 */

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const t = dict(params.locale).meta.services;
  return {
    title: t.title,
    description: t.description,
    ...socialMeta({
      title: t.title,
      description: t.description,
      path: `/${params.locale}/services`,
      locale: params.locale === 'fa' ? 'fa' : 'en',
      languages: { en: '/en/services', fa: '/fa/services', 'x-default': '/en/services' },
    }),
  };
}

export default async function ServicesPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const l = params.locale;
  const t = dict(l).services;

  return (
    <>
      <section className="q-hero" style={{ minHeight: 'auto', paddingBottom: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow sig">{t.eyebrow}</span>
          <h1 className="q-display">{t.h1}</h1>
          <p className="q-hero-body" style={{ maxWidth: '62ch' }}>{t.lede}</p>
          <div className="hero-actions" style={{ marginTop: '1.5rem' }}>
            <Link href={`/${l}/contact`} className="btn btn-primary">
              {t.primaryCta} <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="q-section" aria-label={t.pillarsTitle}>
        <div className="container-wide">
          <Reveal>
            <h2 className="q-h2">{t.pillarsTitle}</h2>
            <p className="q-lede" style={{ maxWidth: '62ch' }}>{t.pillarsIntro}</p>
          </Reveal>
          <ul className="pillar-list pillar-cards">
            {SERVICE_PILLARS.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i * 60}>
                <Link href={localePath(l, p.href)}>
                  <strong>{p.name[l]}</strong>
                  <span>{p.short[l]}</span>
                  <small>{t.seePillar}</small>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="q-section" aria-label={t.waysTitle}>
        <div className="container-wide">
          <Reveal>
            <h2 className="q-h2">{t.waysTitle}</h2>
            <p className="q-lede" style={{ maxWidth: '62ch' }}>{t.waysIntro}</p>
          </Reveal>
          {t.offers.map((o, i) => (
            <Reveal key={o.key} delay={i * 60} className="service-card">
              <div className="service-head">
                <span className="service-num">{new Intl.NumberFormat(l, { minimumIntegerDigits: 2 }).format(i + 1)}</span>
                <div>
                  <h3 className="service-name">{o.name}</h3>
                  <p className="service-one">{o.oneLiner}</p>
                </div>
              </div>
              <dl className="service-facts">
                <div>
                  <dt>{t.whoFor}</dt>
                  <dd>{o.whoFor}</dd>
                </div>
                <div>
                  <dt>{t.symptoms}</dt>
                  <dd>{o.symptoms}</dd>
                </div>
                <div>
                  <dt>{t.deliverables}</dt>
                  <dd>{o.deliverables}</dd>
                </div>
                <div>
                  <dt>{t.notPromised}</dt>
                  <dd>{o.notPromised}</dd>
                </div>
                <div>
                  <dt>{t.process}</dt>
                  <dd>{o.process}</dd>
                </div>
              </dl>
              <div className="hero-actions">
                <Link href={`/${l}/contact?intent=${o.intent}`} className="btn">
                  {t.cta} <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </Reveal>
          ))}
          <Reveal>
            <p className="q-honesty">{t.notPackaged}</p>
          </Reveal>
        </div>
      </section>

      <section className="q-section" aria-label={t.ctaTitle}>
        <div className="container-narrow">
          <Reveal>
            <h2 className="q-h2">{t.ctaTitle}</h2>
            <p className="q-founder-p">{t.ctaBody}</p>
            <div className="hero-actions" style={{ marginTop: '1.25rem' }}>
              <Link href={`/${l}/contact`} className="btn btn-primary">
                {t.primaryCta} <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
