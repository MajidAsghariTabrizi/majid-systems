import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

/**
 * Branded, localized 404 for every unknown /en|/fa path (and for bare unknown paths the
 * middleware rewrites into the locale tree). Static and dynamic routes always win over
 * this required catch-all; an optional one would collide with /[locale] (the home page).
 * Rendered per request so the response carries HTTP 404.
 */
export const dynamic = 'force-dynamic';

/** Next adds noindex only to its own default 404 page; the branded one must declare it. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function UnknownRoute() {
  notFound();
}
