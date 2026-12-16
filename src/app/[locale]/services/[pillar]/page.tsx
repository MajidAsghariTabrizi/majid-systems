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

/**
 * Pillar page (repositioning brief `6.2–6.4), 2026-12-16.
 *
 * Everything on the page REGROUPS content the site already publishes: the four service
 * paths, the 40-solution library and the evidence registry with its lifecycle and
 * verification labels. No "included / not included" list appears until the owner confirms
 * deliverability (claims register O-3). The scope note is the existing services copy, so
 * nothing new is promised here.
 */

const COPY = {
  en: {
    eyebrow: 'What we do',
    whoFor: 'Who it is for',
    howWeHelp: 'How we help',
    solutions: 'From the solution library',
    evidence: 'Evidence behind this work',
    methodTitle: 'How an engagement runs',
    methodBody: 'A clear owner, practical deliverables and a way to assess the result — step by step.',
    methodLink: 'See how we work',
    ctaTitle: 'Start with a conversation',
    ctaBody: 'Bring a problem, a workflow or a decision. You will be told honestly whether this is the right starting point.',
    workLink: 'See the work',
    lifecycle: 'Status',
    verification: 'Evidence level',
  },
  fa: {
    eyebrow: 'کاری که انجام می‌دهیم',
    whoFor: 'برای چه کسانی',
    howWeHelp: 'چطور کمک می‌کنیم',
    solutions: 'از کتابخانه راهکارها',
    evidence: 'شواهد این کار',
    methodTitle: 'یک همکاری چگونه پیش می‌رود',
    methodBody: 'مسئول روشن، خروجی‌های عملی و راهی برای سنجش نتیجه — گام‌به‌گام.',
    methodLink: 'روش کار ما را ببینید',
    ctaTitle: 'با یک گفت‌وگو شروع کنید',
    ctaBody: 'یک مسئله، یک گردش‌کار یا یک تصمیم را مطرح کنید. صادقانه گفته می‌شود که این نقطه شروع مناسبی هست یا نه.',
    workLink: 'کارها را ببینید',
    lifecycle: 'وضعیت',
    verification: 'سطح شواهد',
  },
} as const;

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
  const c = COPY[l];
  const t = dict(l);

  const services = t.services.offers.filter((o) => pillar.serviceKeys.includes(o.key));
  const related = SOLUTIONS.filter((s) => pillar.categories.includes(s.category));
  const evidence = EVIDENCE.filter((e) => pillar.evidence.includes(e.id));
  const intent = services[0]?.intent;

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
              <h2>{c.howWeHelp}</h2>
              <p>{pillar.short[l]}</p>
            </Reveal>
          </div>

          {services.map((o, i) => (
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
                <Link href={`/${l}/contact?intent=${o.intent}`} className="btn btn-primary">
                  {t.services.cta} <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </Reveal>
          ))}
          <Reveal>
            <p className="q-honesty">{t.services.notPackaged}</p>
          </Reveal>

          {related.length > 0 && (
            <>
              <h2>
                {c.solutions} <span className="pillar-count">{new Intl.NumberFormat(l).format(related.length)}</span>
              </h2>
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
            </>
          )}

          {evidence.length > 0 && (
            <>
              <h2>{c.evidence}</h2>
              <ul className="pillar-list pillar-cards">
                {evidence.map((e) => (
                  <li key={e.id}>
                    <Link href={e.route}>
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
            </>
          )}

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
