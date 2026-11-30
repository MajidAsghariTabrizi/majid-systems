'use client';

import type { ReactNode } from 'react';

import type { Locale } from '@/content/i18n';
import { qEvent } from '@/lib/analytics';

/**
 * Email / LinkedIn touchpoints of the leadership contact block.
 * Records the INTENT only — an allowlisted channel enumeration plus the
 * locale. The address and the profile URL never reach analytics.
 */
export function LeadershipContactLink({
  locale,
  channel,
  href,
  className,
  external = false,
  children,
}: {
  locale: Locale;
  channel: 'email' | 'linkedin';
  href: string;
  className?: string;
  external?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={() => qEvent('leadership_contact_intent', { locale, channel })}
    >
      {children}
    </a>
  );
}
