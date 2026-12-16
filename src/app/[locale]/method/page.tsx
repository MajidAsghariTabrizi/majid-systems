import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { dict, isLocale } from '@/content/i18n';
import { socialMeta } from '@/lib/social';
import { Reveal } from '@/components/Reveal';
import { livingContent } from '@/content/living-organization';

/**
 * /method — "How we work" (repositioning brief, Stage 4): five steps — Understand,
 * Validate, Design, Build, Measure — each stating what happens and what the client
 * receives. No durations and no outcomes are promised; the scope note is the existing
 * services copy (scope, timing and cost agreed around the organization).
 */

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const t = dict(params.locale).meta.method;
  return {
    title: t.title,
    description: t.description,
    ...socialMeta({
      title: t.title,
      description: t.description,
      path: `/${params.locale}/method`,
      locale: params.locale === 'fa' ? 'fa' : 'en',
      languages: { en: '/en/method', fa: '/fa/method', 'x-default': '/en/method' },
    }),
  };
}

export default async function MethodPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const l = params.locale;
  const t = dict(l).method;
  const lc = livingContent(l);
  const num = (i: number) => new Intl.NumberFormat(l, { minimumIntegerDigits: 2 }).format(i + 1);

  return (
    <>
      <section className="q-hero" style={{ minHeight: 'auto', paddingBottom: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow sig">{t.eyebrow}</span>
          <h1 className="q-display">{t.h1}</h1>
          <p className="q-hero-body" style={{ maxWidth: '62ch' }}>{t.lede}</p>
        </div>
      </section>

      <section className="q-section" aria-label={t.eyebrow}>
        <div className="container-wide">
          <ol className="steps-list">
            {t.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 70} className="step-row">
                <span className="step-num">{num(i)}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.summary}</p>
                  <dl className="service-facts" style={{ marginTop: '0.9rem' }}>
                    <div>
                      <dt>{t.whatLabel}</dt>
                      {s.what.map((p) => (
                        <dd key={p.slice(0, 24)}>{p}</dd>
                      ))}
                    </div>
                    <div>
                      <dt>{t.receiveLabel}</dt>
                      <dd>{s.receive}</dd>
                    </div>
                  </dl>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal>
            <p className="q-founder-p" style={{ marginTop: '1.75rem' }}>{t.close}</p>
            <p className="q-honesty">{dict(l).services.notPackaged}</p>
          </Reveal>
        </div>
      </section>

      {/* Kept from the previous method page (IA refactor 2026-11-30): what the work preserves. */}
      <section className="q-section" aria-labelledby="method-learning-title">
        <div className="container-wide">
          <Reveal>
            <span className="eyebrow sig">{lc.intelligenceEyebrow}</span>
            <h2 id="method-learning-title" className="q-h2">{lc.intelligenceTitle}</h2>
            <p className="q-lede" style={{ maxWidth: '62ch' }}>{lc.intelligenceBody}</p>
          </Reveal>
          <ol className="steps-list">
            {lc.intelligenceDetails.map((item, i) => (
              <Reveal as="li" key={item.title} delay={i * 70} className="step-row">
                <span className="step-num">{num(i)}</span>
                <div><h3>{item.title}</h3><p>{item.body}</p></div>
              </Reveal>
            ))}
          </ol>
          <Reveal><p className="q-founder-p"><Link prefetch={false} href={'/' + l + '/proof'}>{lc.intelligenceLink}</Link></p></Reveal>
        </div>
      </section>

      <section className="q-section" aria-label={t.cta}>
        <div className="container-wide">
          <Reveal>
            <div className="hero-actions" style={{ marginTop: '0' }}>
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
