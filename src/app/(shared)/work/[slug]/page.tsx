import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

import { PROJECTS, PROJECT_BY_SLUG, type Project } from '@/content/projects';
import { REPOSITORY_STUDIES, REPOSITORY_STUDY_BY_SLUG, type RepositoryStudy } from '@/content/open-source-projects';
import { EVIDENCE, type EvidenceItem } from '@/content/model';
import { getGitHubData, repoByName } from '@/content/github';
import { socialMeta } from '@/lib/social';
import { ProjectJsonLd, DshWorkbenchJsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DshWorkbenchSections } from '@/components/work/DshWorkbenchSections';
import { DSH_STUDY_META, DSH_STUDY_SLUG } from '@/content/dsh-workbench-context-cases';
import { getArchitecture, getPipeline, getSafety } from '@/content/architecture';

/**
 * Work pages (repositioning Stage 5, 2026-12-16).
 *
 * One route, two templates:
 *  - PROJECTS (flagship)      → full case study. Sections in this order: what it is · status
 *                              (lifecycle + verification level) · what was built · what the
 *                              evidence does and does not show · limitations · where to
 *                              inspect it — then the engineering deep dive.
 *  - REPOSITORY_STUDIES       → compact study written from the repository's README.
 * Labels come from the EVIDENCE registry (one source for lifecycle + verification).
 * Star counts are never rendered (claims register M-2).
 */

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return [
    ...PROJECTS.filter((p) => p.category === 'flagship').map((p) => ({ slug: p.slug })),
    ...REPOSITORY_STUDIES.map((s) => ({ slug: s.slug })),
  ];
}

/** Lifecycle/verification labels for a work slug; undefined for a slug that is not in the registry. */
function evidenceFor(slug: string): EvidenceItem | undefined {
  return EVIDENCE.find((e) => e.id === slug);
}

const CHIP: Record<string, string> = {
  // lifecycle
  released: 'chip-ok',
  'in-use': 'chip-ok',
  retired: 'chip-warn',
  archived: 'chip-stale',
  reference: 'chip-path',
  experimental: 'chip-unknown',
  // verification
  PUBLICLY_VERIFIED: 'chip-ok',
  'OWNER-ATTESTED': 'chip-warn',
  DEMONSTRATION: 'chip-unknown',
};

function StatusChips({ slug, statusLabel }: { slug: string; statusLabel?: string }) {
  const e = evidenceFor(slug);
  if (!e) return null;
  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }} data-lifecycle={e.lifecycle} data-verification={e.verification}>
      {statusLabel ? (
        <span className={`chip ${CHIP[e.lifecycle]}`} data-status={statusLabel}>
          {statusLabel}
        </span>
      ) : (
        <span className={`chip ${CHIP[e.lifecycle]}`} data-status={e.lifecycle}>
          Lifecycle: {e.lifecycleLabel.en}
        </span>
      )}
      <span className={`chip ${CHIP[e.verification]}`} data-evidence-level={e.verification}>
        Evidence level: {e.verificationLabel.en}
      </span>
    </div>
  );
}

function Toc({ sections }: { sections: { id: string; label: string }[] }) {
  return (
    <div className="aside-card">
      <h4>On this page</h4>
      <nav className="toc" aria-label="Table of contents">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            {s.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

type MetaRow = { label: string; value: string };

function AsideRepository({ href, slug, githubName, extraRows = [] }: { href: string; slug: string; githubName: string; extraRows?: MetaRow[] }) {
  return (
    <div className="aside-card">
      <h4>Repository</h4>
      <div className="meta-row">
        <span className="meta-label">GitHub</span>
        <span className="meta-value">
          <a href={href} target="_blank" rel="noopener noreferrer">
            {githubName}
          </a>
        </span>
      </div>
      <LiveRepoRows slug={slug} />
      {extraRows.map((r) => (
        <div key={r.label} className="meta-row">
          <span className="meta-label">{r.label}</span>
          <span className="meta-value">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Live rows from the build-time GitHub snapshot: language, licence, last push. Never stars. */
async function LiveRepoRows({ slug }: { slug: string }) {
  const gh = await getGitHubData();
  const live = repoByName(gh.repos, slug === 'phoenix' ? 'anti-gravity-phoenix-v4' : slug);
  if (!live) return null;
  return (
    <>
      <div className="meta-row">
        <span className="meta-label">Language</span>
        <span className="meta-value">{live.language ?? '—'}</span>
      </div>
      <div className="meta-row">
        <span className="meta-label">Licence</span>
        <span className="meta-value">{live.license_spdx_id ?? 'none declared'}</span>
      </div>
      <div className="meta-row">
        <span className="meta-label">Last push</span>
        <span className="meta-value">{new Date(live.pushed_at).toISOString().slice(0, 10)}</span>
      </div>
    </>
  );
}

function Header({
  slug,
  name,
  lede,
  githubUrl,
  statusLabel,
  crumbs,
  ledeNote,
}: {
  slug: string;
  name: string;
  lede: string;
  githubUrl: string;
  statusLabel?: string;
  crumbs: { label: string; href: string }[];
  ledeNote?: string;
}) {
  return (
    <header>
      <div className="container-wide">
        <Breadcrumbs items={[{ label: 'Home', href: '/en' }, ...crumbs]} />
        <StatusChips slug={slug} statusLabel={statusLabel} />
        <h1>{name}</h1>
        <p className="lede">{lede}</p>
        {ledeNote ? <p className="section-num" style={{ margin: 0 }}>{ledeNote}</p> : null}
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <a href={githubUrl} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
            View on GitHub <span className="arrow" aria-hidden>↗</span>
          </a>
          <Link href="/work" className="btn">
            ← All work
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Full case study (PROJECTS)                                          */
/* ------------------------------------------------------------------ */

async function ProjectStudy({ project }: { project: Project }) {
  const architecture = getArchitecture(project.slug);
  const pipeline = getPipeline(project.slug);
  const safety = getSafety(project.slug);
  const e = evidenceFor(project.slug);

  const sections: { id: string; label: string }[] = [
    { id: 'overview', label: 'What it is' },
    { id: 'status', label: 'Status' },
    ...(project.figure ? [{ id: 'figure', label: project.figure.heading }] : []),
    { id: 'built', label: 'What was built' },
    { id: 'evidence', label: 'What the evidence does and does not show' },
    { id: 'limits', label: 'Limitations' },
    { id: 'inspect', label: 'Where to inspect it' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'pipeline', label: 'Decision pipeline' },
    { id: 'safety', label: 'Safety model' },
    { id: 'decisions', label: 'Engineering decisions' },
    { id: 'failed', label: 'What changed' },
    { id: 'implementation', label: 'Technical implementation' },
    { id: 'product', label: 'Product implications' },
    { id: 'lessons', label: 'Lessons learned' },
  ].filter((s) => s.id !== 'pipeline' || pipeline).filter((s) => s.id !== 'safety' || safety);

  return (
    <article className="project-detail">
      <ProjectJsonLd project={project} />
      <Header
        slug={project.slug}
        name={project.name}
        lede={project.thesis}
        githubUrl={project.githubUrl}
        statusLabel={project.statusLabel}
        crumbs={[
          { label: 'Work', href: '/en/proof' },
          { label: 'Built systems', href: '/work' },
          { label: project.name, href: `/work/${project.slug}` },
        ]}
      />

      <div className="container-wide">
        <div className="detail-grid">
          <div className="project-detail-body">
            <h2 id="overview">What it is</h2>
            <p>{project.oneLiner}</p>
            <p>{project.problem}</p>

            <h2 id="status">Status</h2>
            <p>
              <strong>Lifecycle:</strong> {e?.lifecycleLabel.en ?? project.statusLabel}.{' '}
              <strong>Evidence level:</strong> {e?.verificationLabel.en ?? project.verification}.
            </p>
            <p>{project.currentState}</p>
            {e?.measured ? (
              <p>
                <strong>Measured:</strong> {e.measured.en}
              </p>
            ) : null}

            {project.figure ? (
              <>
                <h2 id="figure">{project.figure.heading}</h2>
                {project.figure.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </>
            ) : null}

            <h2 id="built">What was built</h2>
            <ul>
              {project.whatIBuilt.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <h3>Why it matters</h3>
            <p>{project.whyItMatters}</p>

            <h2 id="evidence">What the evidence does and does not show</h2>
            <h3>It shows</h3>
            <ul>
              {project.evidence.shows.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <h3>It does not show</h3>
            <ul>
              {project.evidence.doesNotShow.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            <h2 id="limits">Limitations</h2>
            <ul>
              {project.limitations.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            <h2 id="inspect">Where to inspect it</h2>
            <p>{project.inspect}</p>

            <h2 id="architecture">Architecture</h2>
            {architecture}

            {pipeline ? (
              <>
                <h2 id="pipeline">Decision pipeline</h2>
                {pipeline}
              </>
            ) : null}

            {safety ? (
              <>
                <h2 id="safety">Safety model</h2>
                <p>
                  The system is designed around explicit fail-closed controls. These are the
                  invariants that must hold before any execution authority is granted.
                </p>
                {safety}
              </>
            ) : null}

            <h2 id="decisions">Engineering decisions</h2>
            <ul>
              {project.decisions.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            <h2 id="failed">What changed during development</h2>
            <ul>
              {project.whatFailed.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            <h2 id="implementation">Technical implementation</h2>
            <ul>
              {project.technicalImplementation.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            <h2 id="product">Product implications</h2>
            <ul>
              {project.productImplications.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            <h2 id="lessons">Lessons learned</h2>
            <ul>
              {project.lessons.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <aside className="detail-aside">
            <AsideRepository
              href={project.githubUrl}
              slug={project.slug}
              githubName={project.githubUrl.replace('https://github.com/', '')}
              extraRows={[
                { label: 'Started', value: project.dates.started },
                ...(project.dates.latest ? [{ label: 'Latest', value: project.dates.latest }] : []),
              ]}
            />

            <div className="aside-card">
              <h4>Stack</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {project.languages.map((l) => (
                  <span key={l} className="tag">
                    {l}
                  </span>
                ))}
              </div>
            </div>

            {project.topics && project.topics.length > 0 ? (
              <div className="aside-card">
                <h4>Topics</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                  {project.topics.map((t) => (
                    <span key={t} className="tag">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <Toc sections={sections} />
          </aside>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Compact repository study (REPOSITORY_STUDIES) — written from the README */
/* ------------------------------------------------------------------ */

async function RepositoryStudyPage({ study }: { study: RepositoryStudy }) {
  // /work/dsh-workbench-context adds a recorded demo, install commands, the FAQ and the six
  // pinned probe cases below the shared study sections; the other studies render unchanged.
  const extended = study.slug === DSH_STUDY_SLUG;
  const sections: { id: string; label: string }[] = [
    { id: 'what', label: 'What it is' },
    { id: 'status', label: 'Status' },
    { id: 'how', label: 'How it works' },
    ...(extended
      ? [
          { id: 'demo', label: 'Recorded demo' },
          { id: 'install', label: 'Install and run it' },
          { id: 'limits-demo', label: 'Limitations of this page' },
          { id: 'faq', label: 'FAQ' },
          { id: 'cases', label: 'Field probe: six repositories' },
        ]
      : []),
    { id: 'limits', label: 'Limitations' },
    { id: 'not-claimed', label: 'What this page does not claim' },
    { id: 'inspect', label: 'Where to inspect it' },
  ];
  const e = evidenceFor(study.slug);

  return (
    <article className="project-detail">
      {extended ? <DshWorkbenchJsonLd /> : null}
      <Header
        slug={study.slug}
        name={study.name}
        lede={study.repoDescription}
        ledeNote="— the repository’s GitHub description, quoted"
        githubUrl={study.url}
        crumbs={[
          { label: 'Work', href: '/en/proof' },
          { label: 'Built systems', href: '/work' },
          { label: study.name, href: `/work/${study.slug}` },
        ]}
      />

      <div className="container-wide">
        <div className="detail-grid">
          <div className="project-detail-body">
            <h2 id="what">What it is</h2>
            <p>
              <em>“{study.readmeQuote}”</em>
              <br />
              <small>— the README’s own description ({study.repository}, README sha {study.readmeSha.slice(0, 7)})</small>
            </p>
            <p>
              <strong>{study.tagline}</strong>
            </p>

            <h2 id="status">Status</h2>
            <p>
              <strong>Lifecycle:</strong> {e?.lifecycleLabel.en ?? study.lifecycle}.{' '}
              <strong>Evidence level:</strong> {e?.verificationLabel.en ?? study.verification}. The facts below were read
              from the public repository on {study.verifiedOn}; nothing on this page goes beyond what the repository shows.
            </p>
            <ul>
              {study.facts.map((f) => (
                <li key={f.label}>
                  <strong>{f.label}:</strong> {f.value}
                </li>
              ))}
            </ul>
            <ul>
              {study.status.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <h2 id="how">How it works</h2>
            <ol>
              {study.steps.map((s) => (
                <li key={s.step}>
                  <strong>{s.step}.</strong> {s.detail}
                </li>
              ))}
            </ol>

            <h2 id="limits">Limitations</h2>
            <p>As the README states them:</p>
            <ul>
              {study.limitations.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <h2 id="not-claimed">What this page does not claim</h2>
            <ul>
              {study.notClaimed.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <h2 id="inspect">Where to inspect it</h2>
            <ul>
              {study.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <aside className="detail-aside">
            <AsideRepository href={study.url} slug={study.slug} githubName={study.repository} />
            <div className="aside-card">
              <h4>At a glance</h4>
              {study.facts.slice(0, 3).map((f) => (
                <div key={f.label} className="meta-row">
                  <span className="meta-label">{f.label}</span>
                  <span className="meta-value">{f.value}</span>
                </div>
              ))}
            </div>
            <Toc sections={sections} />
          </aside>
        </div>
      </div>

      {extended ? <DshWorkbenchSections study={study} /> : null}
    </article>
  );
}

/* ------------------------------------------------------------------ */

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECT_BY_SLUG[slug];
  const study = REPOSITORY_STUDY_BY_SLUG[slug];
  if ((!project || project.category !== 'flagship') && !study) {
    return { title: 'Project not found' };
  }
  // The repository study that ships a recorded demo owns a longer, unique title and its own
  // description; the other studies keep the "<name> — case study" pattern.
  const extendedStudy = !project && study?.slug === DSH_STUDY_SLUG;
  const title = extendedStudy
    ? DSH_STUDY_META.title
    : `${project ? project.name : study!.name} — case study`;
  const description = project
    ? project.oneLiner
    : extendedStudy
      ? DSH_STUDY_META.description
      : study!.repoDescription;
  return {
    title,
    description,
    ...socialMeta({
      title,
      description,
      path: `/work/${slug}`,
      type: 'article',
      // The study that ships a recorded demo also ships its own social card; the other work
      // pages keep the site default (/og/quantiviq-og.png) through socialMeta.
      ...(extendedStudy ? { image: DSH_STUDY_META.image, imageAlt: DSH_STUDY_META.imageAlt } : {}),
    }),
  };
}

export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = PROJECT_BY_SLUG[slug];
  if (project && project.category === 'flagship') return <ProjectStudy project={project} />;
  const study = REPOSITORY_STUDY_BY_SLUG[slug];
  if (study) return <RepositoryStudyPage study={study} />;
  notFound();
}
