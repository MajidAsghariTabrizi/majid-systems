import type { Project } from '@/content/projects';
import type { Note } from '@/content/notes';
import { BRAND, SITE } from '@/content/shared';
import { DSH_STUDY_META } from '@/content/dsh-workbench-context-cases';
import { DSH_LINKS } from '@/content/dsh-workbench-context-demo';

type JsonLdProps = {
  data: Record<string, unknown>;
};

function JsonLdScript({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function HomeJsonLd() {
  const websiteData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.canonicalUrl}/#website`,
    name: 'Quantiviq',
    url: SITE.canonicalUrl,
    description: BRAND.description,
    inLanguage: ['en', 'fa'],
    publisher: { '@type': 'Organization', '@id': `${SITE.canonicalUrl}/#organization`, name: 'Quantiviq' },
  };

  return <JsonLdScript data={websiteData} />;
}

export function QuantiviqJsonLd() {
  // One @graph carrying the Organization node, @id-stable and emitted on every
  // locale page. Stage 7 (2026-12-16, audit M4 + plan A5): the Person node moved
  // to the founder page (`FounderJsonLd`) instead of being repeated sitewide, and
  // `ProfessionalService` was dropped because the commercial type is unconfirmed —
  // the graph now declares a plain Organization.
  const ORG_ID = `${SITE.canonicalUrl}/#organization`;
  const FOUNDER_ID = `${SITE.canonicalUrl}/#founder`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: 'Quantiviq',
        url: SITE.canonicalUrl,
        description:
          BRAND.description,
        slogan: 'Build better decisions into your business.',
        founder: { '@id': FOUNDER_ID },
        areaServed: 'Worldwide',
        serviceType: [
          'AI decision intelligence',
          'Product strategy and transformation',
          'AI product engineering',
        ],
        knowsAbout: [
          'Decision systems',
          'Decision intelligence',
          'Product strategy',
          'AI product engineering',
          'Agent architecture',
          'Model routing',
          'Marketplace systems',
        ],
      },
    ],
  };
  return <JsonLdScript data={graph} />;
}

export function ProjectJsonLd({ project: p }: { project: Project }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: p.name,
    description: p.thesis,
    url: `${SITE.canonicalUrl}/work/${p.slug}`,
    codeRepository: p.githubUrl,
    programmingLanguage: p.languages,
    keywords: p.topics?.join(', '),
    author: { '@type': 'Person', name: SITE.name, url: SITE.githubUrl },
    creator: { '@type': 'Person', name: SITE.name, url: SITE.githubUrl },
    license: 'https://opensource.org/licenses/MIT',
    dateCreated: p.dates.started,
    dateModified: p.dates.latest,
    about: p.problem,
    applicationCategory: p.category === 'flagship' ? 'DeveloperApplication' : 'WebApplication',
  };
  return <JsonLdScript data={data} />;
}

/**
 * Repository study page (/work/dsh-workbench-context, 2026-12-22): the source of the plugin,
 * the developer application it ships as, and the trail Home > Work > DSH Workbench Context.
 * The version is 0.1.0 from package.json and CHANGELOG.md — no GitHub release is claimed,
 * because none is published at the time of writing.
 */
export function DshWorkbenchJsonLd() {
  const base = SITE.canonicalUrl;
  const page = `${base}/work/dsh-workbench-context`;
  const license = 'https://opensource.org/licenses/MIT';
  const author = { '@type': 'Person', name: SITE.name, url: SITE.githubUrl };
  const source = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    '@id': `${page}#source`,
    name: 'DSH Workbench Context',
    description: DSH_STUDY_META.description,
    url: page,
    codeRepository: DSH_LINKS.repository,
    programmingLanguage: 'JavaScript',
    license,
    softwareVersion: '0.1.0',
    datePublished: '2026-12-22',
    dateModified: '2026-12-22',
    author,
    creator: author,
    keywords: 'static analysis, code context, coding agent, DeepSeek Harness, Node.js',
    isAccessibleForFree: true,
    mainEntityOfPage: { '@type': 'WebPage', '@id': page },
  };
  const application = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${page}#application`,
    name: 'DSH Workbench Context',
    description: DSH_STUDY_META.description,
    url: page,
    codeRepository: DSH_LINKS.repository,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Node.js 22+',
    softwareVersion: '0.1.0',
    license,
    author,
    publisher: { '@type': 'Organization', '@id': `${base}/#organization`, name: 'Quantiviq' },
    softwareHelp: DSH_LINKS.installGuide,
    isAccessibleForFree: true,
  };
  const trail = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/en` },
      { '@type': 'ListItem', position: 2, name: 'Work', item: `${base}/work` },
      { '@type': 'ListItem', position: 3, name: 'DSH Workbench Context', item: page },
    ],
  };
  return (
    <>
      <JsonLdScript data={source} />
      <JsonLdScript data={application} />
      <JsonLdScript data={trail} />
    </>
  );
}

export function NoteJsonLd({ note: n }: { note: Note }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: n.title,
    abstract: n.lede,
    articleBody: n.body.join(' '),
    datePublished: n.date,
    dateModified: n.date,
    inLanguage: 'en-US',
    author: { '@type': 'Person', name: SITE.name, url: SITE.githubUrl },
    publisher: { '@type': 'Organization', '@id': `${SITE.canonicalUrl}/#organization`, name: 'Quantiviq' },
    keywords: n.category,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE.canonicalUrl}/notes/${n.slug}`,
    },
  };
  return <JsonLdScript data={data} />;
}

/**
 * Founder page only (/en/leadership, /fa/leadership): the Person entity.
 * It carries the same @id the layout's Organization graph references as
 * `founder`, so a consumer resolves Person <-> Organization across pages.
 * Stage 7 (2026-12-16): the Person moved off the sitewide graph (audit M4) to
 * the founder page, which is where a buyer checks who stands behind the work.
 */
export function FounderJsonLd() {
  const ORG_ID = `${SITE.canonicalUrl}/#organization`;
  const FOUNDER_ID = `${SITE.canonicalUrl}/#founder`;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: SITE.fullName,
    alternateName: [SITE.fullNameFa, SITE.name],
    jobTitle: SITE.founderTitle,
    url: `${SITE.canonicalUrl}/en/leadership`,
    image: `${SITE.canonicalUrl}${SITE.ogImage}`,
    sameAs: [SITE.githubUrl, SITE.linkedinUrl].filter(Boolean),
    worksFor: { '@id': ORG_ID },
    address: { '@type': 'PostalAddress', addressCountry: SITE.location },
    knowsAbout: [
      'Decision systems',
      'Decision intelligence',
      'Product strategy',
      'AI product engineering',
      'Marketplace systems',
    ],
  };
  return <JsonLdScript data={data} />;
}