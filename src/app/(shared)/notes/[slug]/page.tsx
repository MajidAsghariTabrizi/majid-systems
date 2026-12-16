import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

import { NOTES, NOTE_BY_SLUG } from '@/content/notes';
import { PROJECT_BY_SLUG } from '@/content/projects';
import { NoteJsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SITE } from '@/content/shared';
import { socialMeta } from '@/lib/social';

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return NOTES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = NOTE_BY_SLUG[slug];
  if (!note) return { title: 'Note not found' };
  return {
    title: note.title,
    description: note.lede,
    // socialMeta carries alternates.canonical plus the OG/Twitter cards with the site OG image: these
    // ten note pages previously shipped openGraph with no image at all.
    ...socialMeta({ title: note.title, description: note.lede, path: `/notes/${slug}`, type: 'article' }),
  };
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const note = NOTE_BY_SLUG[slug];
  if (!note) notFound();

  const related = (note.relatedProjects ?? [])
    .map((s) => PROJECT_BY_SLUG[s])
    .filter(Boolean);

  return (
    <article className="note-detail">
      <NoteJsonLd note={note} />
      <header>
        <div className="container">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/en' },
              { label: 'Knowledge', href: '/en/insights' },
              { label: 'Field notes', href: '/notes' },
              { label: note.title, href: `/notes/${slug}` },
            ]}
          />
          <span className="eyebrow">
            Note {note.number} · {note.category}
          </span>
          <h1>{note.title}</h1>
          <p className="lede" style={{ fontSize: '1.15rem', color: 'var(--fg-muted)', maxWidth: '60ch' }}>
            {note.lede}
          </p>
          {note.relatedProjects?.includes('phoenix') ? (
            <p style={{ margin: '0 0 .75rem', padding: '.6rem .9rem', borderLeft: '2px solid var(--accent)', background: 'var(--accent-tint)', fontSize: '.9rem', lineHeight: 1.55, color: 'var(--fg-muted)', maxWidth: '72ch' }}>
              Written in {note.date}, before Phoenix was retired on 2026-09-17 as a measured negative result. The note is preserved unchanged.
            </p>
          ) : null}
        </div>
      </header>

      <section style={{ paddingTop: '1.5rem' }}>
        <div className="container">
          <div className="note-body">
            {note.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {related.length > 0 ? (
            <aside style={{ marginTop: '3rem' }}>
              <h4>From the projects</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.5rem' }}>
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/work/${p.slug}`}>
                      {p.name} — {p.oneLiner}
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}

          <p style={{ marginTop: '3rem' }}>
            <Link href="/notes">← All notes</Link>
          </p>
        </div>
      </section>
    </article>
  );
}