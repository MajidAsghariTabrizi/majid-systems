import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { dict, isLocale, type Locale } from '@/content/i18n';
import { EVIDENCE, type EvidenceItem } from '@/content/model';
import { socialMeta } from '@/lib/social';
import { Reveal } from '@/components/Reveal';

/**
 * /proof — the Work hub the navigation points to (repositioning Stage 5, 2026-12-16), EN + FA.
 *
 * Four sections: case studies (every /work page, with lifecycle + evidence level from the
 * EVIDENCE registry), open source, demos and architecture. Company Brain and Agent Runtime
 * have no public repository: they appear as owner-attested cards without a link. Copy comes
 * from dict(locale).proof, which mirrors EN/FA exactly. Shared-tree routes (/work/*,
 * /open-source, /engineering) are English and are visibly marked on the Persian page.
 */

const CASE_IDS = ['phoenix', 'smart-trader', 'free-best-router', 'universal-engineering-agent', 'bandpass', 'credence'];
const ATTESTED_IDS = ['company-brain', 'agent-runtime'];
const DEMO_IDS = ['living-organization-simulator', 'decision-intelligence-lab'];
const SHARED_EN = ['/work', '/open-source', '/engineering'];

const CHIP: Record<string, string> = {
  released: 'chip-ok',
  'in-use': 'chip-ok',
  retired: 'chip-warn',
  archived: 'chip-stale',
  reference: 'chip-path',
  experimental: 'chip-unknown',
  PUBLICLY_VERIFIED: 'chip-ok',
  'OWNER-ATTESTED': 'chip-warn',
  DEMONSTRATION: 'chip-unknown',
};

const byId = (id: string): EvidenceItem => {
  const e = EVIDENCE.find((x) => x.id === id);
  if (!e) throw new Error(`EVIDENCE missing id: ${id}`);
  return e;
};

/** Localize a registry route and say whether it is an English-only shared-tree page. */
function localize(route: string, l: Locale): { href: string; sharedEn: boolean } {
  return {
    href: route.replace(/^\/en(?=\/|$)/, `/${l}`),
    sharedEn: l === 'fa' && SHARED_EN.some((s) => route.startsWith(s)),
  };
}

type CardProps = {
  name: string;
  blurb: string;
  chip?: string;
  chipClass?: string;
  level?: string;
  measured?: string;
  cta: string;
  href?: string;
  sharedEn?: boolean;
  english: string;
};

function HubCard({ name, blurb, chip, chipClass, level, measured, cta, href, sharedEn, english }: CardProps) {
  const inner = (
    <>
      <div className="primitive-head">
        {chip ? (
          <span className={`chip ${chipClass ?? 'chip-unknown'}`} data-status={chip}>
            {chip}
          </span>
        ) : null}
        <h3>{name}</h3>
      </div>
      <p className="primitive-one">{blurb}</p>
      {level ? (
        <p className="primitive-proof">
          <span data-evidence-level={level}>{level}</span>
          {measured ? ` · ${measured}` : ''}
        </p>
      ) : null}
      <span className="card-cta">
        <span>
          {cta}
          {sharedEn ? <span className="shared-en-mark" dir="ltr">{` · ${english}`}</span> : null}
        </span>
        {href ? <span aria-hidden>→</span> : null}
      </span>
    </>
  );
  return href ? (
    <Link href={href} className="primitive-link" data-work-card={name}>
      {inner}
    </Link>
  ) : (
    <div className="primitive-link" data-attested="true">
      {inner}
    </div>
  );
}

function HubSection({
  eyebrow,
  title,
  body,
  count,
  children,
}: {
  eyebrow: string;
  title: string;
  body: string;
  count: string;
  children: ReactNode;
}) {
  return (
    <section className="q-section">
      <div className="container-wide">
        <div className="section-header">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
          </div>
          <span className="section-num">{count}</span>
        </div>
        <p className="q-hero-body">{body}</p>
        <div className="primitive-grid">{children}</div>
      </div>
    </section>
  );
}

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const t = dict(params.locale).meta.proof;
  return {
    title: t.title,
    description: t.description,
    ...socialMeta({
      title: t.title,
      description: t.description,
      path: `/${params.locale}/proof`,
      locale: params.locale === 'fa' ? 'fa' : 'en',
      languages: { en: '/en/proof', fa: '/fa/proof', 'x-default': '/en/proof' },
    }),
  };
}

export default async function ProofPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const l: Locale = params.locale;
  const t = dict(l).proof;
  const nf = new Intl.NumberFormat(l);
  const item = (key: string) => {
    const it = t.items.find((x) => x.key === key);
    if (!it) throw new Error(`proof dictionary missing key: ${key}`);
    return it;
  };

  const cases = CASE_IDS.map(byId);
  const attested = ATTESTED_IDS.map(byId);
  const demos = DEMO_IDS.map(byId);

  return (
    <>
      <section className="q-hero" style={{ minHeight: 'auto', paddingBottom: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow sig">{t.eyebrow}</span>
          <h1 className="q-display">{t.h1}</h1>
          <p className="q-hero-body" style={{ maxWidth: '62ch' }}>{t.lede}</p>
          <p className="section-num" style={{ marginTop: '1rem' }}>{t.levels}</p>
        </div>
      </section>

      <HubSection eyebrow={t.sections.caseStudies.eyebrow} title={t.sections.caseStudies.title} body={t.sections.caseStudies.body} count={nf.format(cases.length)}>
        {cases.map((e, i) => {
          const it = item(e.id);
          const { href, sharedEn } = localize(e.route, l);
          return (
            <Reveal key={e.id} delay={i * 60} className="primitive-card">
              <HubCard
                name={it.name}
                blurb={it.blurb}
                chip={e.lifecycleLabel[l]}
                chipClass={CHIP[e.lifecycle]}
                level={e.verificationLabel[l]}
                measured={e.measured?.[l]}
                cta={t.seeSystem}
                href={href}
                sharedEn={sharedEn}
                english={t.labels.english}
              />
            </Reveal>
          );
        })}
        {attested.map((e, i) => {
          const it = item(e.id);
          return (
            <Reveal key={e.id} delay={(cases.length + i) * 60} className="primitive-card">
              <HubCard
                name={it.name}
                blurb={it.blurb}
                chip={e.lifecycleLabel[l]}
                chipClass={CHIP[e.lifecycle]}
                level={e.verificationLabel[l]}
                cta={t.labels.attested}
                english={t.labels.english}
              />
            </Reveal>
          );
        })}
      </HubSection>

      <HubSection eyebrow={t.sections.openSource.eyebrow} title={t.sections.openSource.title} body={t.sections.openSource.body} count={nf.format(2)}>
        {[
          { href: '/open-source', ...t.pages.openSource },
          { href: '/engineering', ...t.pages.engineering },
        ].map((p, i) => (
          <Reveal key={p.href} delay={i * 60} className="primitive-card">
            <HubCard name={p.name} blurb={p.blurb} cta={t.labels.open} href={p.href} sharedEn={l === 'fa'} english={t.labels.english} />
          </Reveal>
        ))}
      </HubSection>

      <HubSection eyebrow={t.sections.demos.eyebrow} title={t.sections.demos.title} body={t.sections.demos.body} count={nf.format(demos.length + 1)}>
        {demos.map((e, i) => {
          const { href } = localize(e.route, l);
          return (
            <Reveal key={e.id} delay={i * 60} className="primitive-card">
              <HubCard
                name={e.title[l]}
                blurb={e.summary[l]}
                chip={e.lifecycleLabel[l]}
                chipClass={CHIP[e.lifecycle]}
                level={e.verificationLabel[l]}
                cta={t.labels.open}
                href={href}
                english={t.labels.english}
              />
            </Reveal>
          );
        })}
        <Reveal delay={demos.length * 60} className="primitive-card">
          <HubCard name={t.pages.mind.name} blurb={t.pages.mind.blurb} cta={t.labels.open} href={`/${l}/mind`} english={t.labels.english} />
        </Reveal>
      </HubSection>

      <HubSection eyebrow={t.sections.architecture.eyebrow} title={t.sections.architecture.title} body={t.sections.architecture.body} count={nf.format(1)}>
        <Reveal className="primitive-card">
          <HubCard name={t.pages.system.name} blurb={t.pages.system.blurb} cta={t.labels.open} href={`/${l}/system`} english={t.labels.english} />
        </Reveal>
      </HubSection>

      <section className="q-section" style={{ paddingTop: 0 }}>
        <div className="container-wide">
          <Reveal>
            <div className="hero-actions">
              <Link href="/journey" className="btn">
                {t.journeyCta}
                {l === 'fa' ? <span className="shared-en-mark">{` · ${t.labels.english}`}</span> : null} <span className="arrow" aria-hidden>→</span>
              </Link>
              <Link href="/profile" className="btn">
                {t.profileCta}
                {l === 'fa' ? <span className="shared-en-mark">{` · ${t.labels.english}`}</span> : null} <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
