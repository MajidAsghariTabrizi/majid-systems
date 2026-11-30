import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/**
 * /admin/requests — operator console over the solution-request inbox.
 * The page is a client component, so its metadata lives here: never indexed,
 * never offered as a canonical URL (robots.txt disallows the path as well).
 */
export const metadata: Metadata = {
  title: 'Solution requests',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function AdminRequestsLayout({ children }: { children: ReactNode }) {
  return children;
}
