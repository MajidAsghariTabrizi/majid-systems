import Link from 'next/link';
import type { Metadata } from 'next';

import { PROJECTS } from '@/content/projects';
import { REPOSITORY_STUDIES } from '@/content/open-source-projects';
import { EVIDENCE, type EvidenceItem } from '@/content/model';
import { socialMeta } from '@/lib/social';

/**
 * /work — the case-study list of the shared (English) builder tree (repositioning Stage 5).
 *
 * Every work page appears here as a card that shows its lifecycle and evidence level from
 * the EVIDENCE registry. Company Brain and Agent Runtime have no public repository: they
 * appear only as owner-attested cards with no link (claims register P-6, P-7, P-11).
 * Star counts are never rendered (M-2). /en/proof is the localized Work hub that the
 * navigation points to; this page is the English list it links to.
 */

const DESCRIPTION =
  'Case studies and public repositories built by Majid Asghari, each with its lifecycle and evidence level stated.';

export const metadata: Metadata = {
  title: 'Work',
  description: DESCRIPTION,
  ...socialMeta({
    title: 'Work — Case Studies & Public Repositories',
    description: DESCRIPTION,
    path: '/work',
  }),
};

/** Card order: the four case studies, then the two repository studies. */
const PAGE_IDS = ['phoenix', 'smart-trader', 'free-best-router', 'universal-engineering-agent', 'bandpass', 'credence', 'dsh-workbench-context'];
/** Owner-attested systems without a public repository (no link, no page). */
const ATTESTED_IDS = ['company-brain', 'agent-runtime'];

/** Card title = the page's H1 (project name or study name); falls back to the registry title. */
function nameFor(id: string): string {
  return PROJECTS.find((x) => x.slug === id)?.name ?? REPOSITORY_STUDIES.find((x) => x.slug === id)?.name ?? '';
}

function tagsFor(id: string): string[] {
  const p = PROJECTS.find((x) => x.slug === id);
  if (p) return p.languages.slice(0, 5);
  const s = REPOSITORY_STUDIES.find((x) => x.slug === id);
  return s ? ['TypeScript', s.license, s.version] : [];
}

function WorkCard({ e, href, blurb, cta }: { e: EvidenceItem; href?: string; blurb: string; cta: string }) {
  const quiet = e.lifecycle === 'retired' || e.lifecycle === 'archived';
  const name = nameFor(e.id) || e.title.en;
  const body = (
    <>
      <span className={`card-status ${quiet ? 'fork' : ''}`} data-lifecycle={e.lifecycle} data-verification={e.verification}>
        {e.lifecycleLabel.en} · {e.verificationLabel.en}
      </span>
      <div>
        <h3>{name}</h3>
        <p className="card-thesis">{blurb}</p>
      </div>
      <div className="card-tags">
        {href ? tagsFor(e.id).map((t) => <span key={t} className="tag">{t}</span>) : null}
      </div>
      <div className="card-cta">
        <span>{cta}</span>
        {href ? <span aria-hidden>→</span> : null}
      </div>
    </>
  );
  return href ? (
    <Link href={href} className="project-card" data-work-card={e.id}>
      {body}
    </Link>
  ) : (
    <div className="project-card" data-work-card={e.id} data-attested="true">
      {body}
    </div>
  );
}

export default function WorkPage() {
  const pages = PAGE_IDS.map((id) => EVIDENCE.find((e) => e.id === id)).filter((e): e is EvidenceItem => Boolean(e));
  const attested = ATTESTED_IDS.map((id) => EVIDENCE.find((e) => e.id === id)).filter((e): e is EvidenceItem => Boolean(e));

  return (
    <>
      <section style={{ paddingTop: '4.5rem', borderTop: 0 }}>
        <div className="container-wide">
          <span className="eyebrow">Work</span>
          <h1>Documented systems, with their status.</h1>
          <p style={{ maxWidth: '62ch', fontSize: '1.08rem', color: 'var(--fg-muted)' }}>
            Every entry below links to a case study or a public repository. Each page states what
            was built, the project’s lifecycle, its evidence level, what the evidence does and does
            not show, and where to inspect it. A count is quoted only when a public artifact carries
            it or the owner attests it, and the page says which. Star counts are not shown.
          </p>
          <p className="section-num" style={{ margin: 0 }}>
            Evidence levels: publicly verifiable = anyone can check it in the repository · owner-attested = stated by the builder, not independently reproducible today.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <div className="section-header">
            <div>
              <span className="eyebrow">Case studies</span>
              <h2>Six documented systems.</h2>
            </div>
            <span className="section-num">{pages.length} pages · English</span>
          </div>
          <div className="project-grid">
            {pages.map((e) => (
              <WorkCard key={e.id} e={e} href={`/work/${e.id}`} blurb={e.summary.en} cta="Read the case study" />
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <div className="section-header">
            <div>
              <span className="eyebrow">Owner-attested</span>
              <h2>In use, without a public repository.</h2>
            </div>
            <span className="section-num">{attested.length} systems</span>
          </div>
          <div className="project-grid">
            {attested.map((e) => (
              <WorkCard key={e.id} e={e} blurb={`${e.summary.en} ${e.scope.en}.`} cta="Owner-attested · no public repository" />
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <div className="hero-actions">
            <Link href="/en/proof" className="btn">
              Work hub: open source, demos and architecture <span className="arrow" aria-hidden>→</span>
            </Link>
            <Link href="/open-source" className="btn">
              Open source <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
