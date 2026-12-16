import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { dict, isLocale, localePath, type Locale } from '@/content/i18n';
import { SERVICE_PILLARS, type ServicePillar } from '@/content/service-pillars';
import { EVIDENCE } from '@/content/model';
import { SOLUTIONS } from '@/content/solutions/index';
import { socialMeta } from '@/lib/social';
import { SITE } from '@/content/shared';
import { Reveal } from '@/components/Reveal';
import { PILLAR_DEEP, PILLAR_PAGE_COPY } from './pillar-content';
import { evidenceRoute } from '@/lib/evidence-route';

/**
 * Pillar page (repositioning brief `6.2–6.4; deepened in Stage 4).
 *
 * Everything on the page REGROUPS content the site already publishes: the four service
 * paths, the 40-solution library, the evidence registry with its lifecycle and
 * verification labels, the eight-layer model on /system and the method. No "included /
 * not included" list appears until the owner confirms deliverability (claims register
 * O-3); the limitations section only repeats the existing notPromised lines and the
 * registry's scope statements. Copy: ./pillar-content.ts (EN source, FA mirror).
 */

function findPillar(slug: string): ServicePillar | undefined {
  return SERVICE_PILLARS.find((p) => p.href === '/services/' + slug);
}

export function generateStaticParams() {
  return SERVICE_PILLARS.map((p) => ({ pillar: p.href.split('/').pop() as string }));
}

export async function generateMetadata({ params }: { params: { locale: string; pillar: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const pillar = findPillar(params.pillar);
  if (!pillar) return {};
  const l = params.locale;
  return {
    title: pillar.seo.title[l],
    description: pillar.seo.description[l],
    ...socialMeta({
      title: pillar.seo.title[l],
      description: pillar.seo.description[l],
      path: `/${l}${pillar.href}`,
      locale: l,
      languages: { en: `/en${pillar.href}`, fa: `/fa${pillar.href}`, 'x-default': `/en${pillar.href}` },
    }),
  };
}

const loc = (l: Locale, v: string | Record<Locale, string>) => (typeof v === 'string' ? v : v[l]);

export default async function PillarPage({ params }: { params: { locale: string; pillar: string } }) {
  if (!isLocale(params.locale)) notFound();
  const l = params.locale;
  const pillar = findPillar(params.pillar);
  if (!pillar) notFound();
  const c = PILLAR_PAGE_COPY[l];
  const deep = PILLAR_DEEP[pillar.id][l];
  const t = dict(l);
  const layers = t.system.osLayers;

  const services = t.services.offers.filter((o) => pillar.serviceKeys.includes(o.key));
  const related = SOLUTIONS.filter((s) => pillar.categories.includes(s.category));
  const evidence = EVIDENCE.filter((e) => pillar.evidence.includes(e.id));
  const intent = services[0]?.intent;
  const num = (i: number) => new Intl.NumberFormat(l, { minimumIntegerDigits: 2 }).format(i + 1);

  const crumbs = [
    { name: 'Quantiviq', href: localePath(l) },
    { name: c.eyebrow, href: localePath(l, '/services') },
    { name: pillar.name[l] },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, ...(x.href ? { item: SITE.canonicalUrl + x.href } : {}) })),
          }),
        }}
      />
      <section className="q-hero" style={{ minHeight: 'auto', paddingBottom: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow sig">{c.eyebrow}</span>
          <h1 className="q-display">{pillar.h1[l]}</h1>
          <p className="q-hero-body" style={{ maxWidth: '62ch' }}>{pillar.lede[l]}</p>
        </div>
      </section>

      <section className="q-section" aria-label={pillar.name[l]}>
        <div className="container-wide">
          <div className="pillar-two">
            <Reveal>
              <h2>{c.whoFor}</h2>
              <ul className="pillar-list">
                {pillar.audience[l].map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={80}>
              <h2>{deep.problemsTitle}</h2>
              <ul className="pillar-list">
                {deep.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal>
            <h2>{c.howWeHelp}</h2>
            {deep.approach.map((p) => (
              <p className="q-founder-p" key={p.slice(0, 32)}>{p}</p>
            ))}
            <p className="q-honesty">{c.serviceIntro}</p>
          </Reveal>

          {services.map((o, i) => (
            <Reveal key={o.key} delay={i * 60} className="service-card">
              <div className="service-head">
                <span className="service-num">{num(i)}</span>
                <div>
                  <h3 className="service-name">{o.name}</h3>
                  <p className="service-one">{o.oneLiner}</p>
                </div>
              </div>
              <dl className="service-facts">
                <div>
                  <dt>{t.services.whoFor}</dt>
                  <dd>{o.whoFor}</dd>
                </div>
                <div>
                  <dt>{t.services.deliverables}</dt>
                  <dd>{o.deliverables}</dd>
                </div>
                <div>
                  <dt>{t.services.notPromised}</dt>
                  <dd>{o.notPromised}</dd>
                </div>
                <div>
                  <dt>{t.services.process}</dt>
                  <dd>{o.process}</dd>
                </div>
              </dl>
              <div className="hero-actions">
                <Link href={`/${l}/contact?intent=${o.intent}`} className="btn">
                  {t.services.cta} <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </Reveal>
          ))}
          <Reveal>
            <p className="q-honesty">{t.services.notPackaged}</p>
          </Reveal>

          {deep.architecture && (
            <Reveal>
              <h2>{deep.architecture.title}</h2>
              <p className="q-founder-p">{deep.architecture.intro}</p>
              <ul className="pillar-list pillar-cards">
                {layers.map((ly) => (
                  <li key={ly.num}>
                    <Link href={localePath(l, '/system')}>
                      <strong>{ly.num} · {ly.name}</strong>
                      <span>{ly.role}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="hero-actions" style={{ marginTop: '1rem' }}>
                <Link href={localePath(l, '/system')} className="btn">{deep.architecture.link} <span className="arrow" aria-hidden>→</span></Link>
              </div>
            </Reveal>
          )}

          {deep.evaluation && (
            <Reveal>
              <h2>{deep.evaluation.title}</h2>
              <p className="q-founder-p">{deep.evaluation.intro}</p>
              <ul className="pillar-list">
                {deep.evaluation.points.map((p) => (
                  <li key={p.slice(0, 32)}>{p}</li>
                ))}
              </ul>
            </Reveal>
          )}

          {related.length > 0 && (
            <Reveal>
              <h2>
                {c.solutions} <span className="pillar-count">{new Intl.NumberFormat(l).format(related.length)}</span>
              </h2>
              <p className="q-founder-p">{c.solutionsIntro}</p>
              <ul className="pillar-list pillar-cards">
                {related.map((s) => (
                  <li key={s.id}>
                    <Link href={localePath(l, '/solutions/' + s.id)}>
                      <strong>{loc(l, s.title)}</strong>
                      <span>{loc(l, s.oneLiner)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {evidence.length > 0 && (
            <Reveal>
              <h2>{c.evidence}</h2>
              <p className="q-founder-p">{c.evidenceIntro}</p>
              <ul className="pillar-list pillar-cards">
                {evidence.map((e) => (
                  <li key={e.id}>
                    <Link href={evidenceRoute(l, e.route)}>
                      <strong>{e.title[l]}</strong>
                      <span>{e.summary[l]}</span>
                      <small>
                        {c.lifecycle}: {e.lifecycleLabel[l]} · {c.verification}: {e.verificationLabel[l]}
                        {e.measured ? ` · ${e.measured[l]}` : ''}
                      </small>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal>
            <h2>{deep.limitsTitle}</h2>
            <p className="q-founder-p">{deep.limitsIntro}</p>
            <ul className="pillar-list">
              {[...services.map((o) => o.notPromised), ...deep.limits].map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Reveal>

          <div className="pillar-two">
            <Reveal>
              <h2>{c.methodTitle}</h2>
              <p>{c.methodBody}</p>
              <div className="hero-actions">
                <Link href={localePath(l, '/method')} className="btn">{c.methodLink} <span className="arrow" aria-hidden>→</span></Link>
                <Link href={localePath(l, '/proof')} className="btn">{c.workLink} <span className="arrow" aria-hidden>→</span></Link>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <h2>{c.ctaTitle}</h2>
              <p>{c.ctaBody}</p>
              <div className="hero-actions">
                <Link href={`/${l}/contact${intent ? '?intent=' + intent : ''}`} className="btn btn-primary">
                  {t.nav2.start} <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
