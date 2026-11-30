import Link from 'next/link';

/**
 * Breadcrumbs — reusable trail for the shared (English) builder tree,
 * 2026-11-30 information-architecture refactor.
 *
 * Reuses the markup and classes already used by the localized insight article
 * (`.ins-breadcrumb`, globals.css) so every trail on the site looks the same
 * and no new CSS is needed. The last item is the current page and is rendered
 * with aria-current="page" instead of a link; every earlier item links to its
 * hub. Labels use the navigation model's vocabulary (Evidence, Knowledge, …).
 */
export type Crumb = { label: string; href: string };

export function Breadcrumbs({ items, label = 'Breadcrumb' }: { items: Crumb[]; label?: string }) {
  if (!items.length) return null;
  const lastIndex = items.length - 1;
  return (
    <nav className="ins-breadcrumb" aria-label={label}>
      <ol>
        {items.map((c, i) =>
          i === lastIndex ? (
            <li key={c.href}>
              <span aria-current="page">{c.label}</span>
            </li>
          ) : (
            <li key={c.href}>
              <Link href={c.href}>{c.label}</Link>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
