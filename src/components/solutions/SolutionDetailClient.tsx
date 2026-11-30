'use client';

/** Client-side pieces of the solution detail page (the page itself stays a server component):
 *  - SolutionViewTracker: 'solution_view' once per session per solution on mount.
 *  - MindAskLink: contextual Quantiviq Mind entry seeded with a CURATED question built from
 *    the solution title (never visitor text). Only the catalog id travels in analytics. */
import { useEffect } from 'react';
import Link from 'next/link';

import type { Locale } from '@/content/i18n';
import { oncePerSession, qEvent } from '@/lib/analytics';
import { mindAskHref, trackMindContextEntry } from '@/components/mind/context';

export function SolutionViewTracker({ solution, locale }: { solution: string; locale: Locale }) {
  useEffect(() => {
    if (oncePerSession('solution-view-' + solution)) qEvent('solution_view', { solution, locale });
  }, [solution, locale]);
  return null;
}

/** Curated question for the Mind page — built from the catalog title, no free text. */
export function mindQuestionFor(title: string, locale: Locale): string {
  return locale === 'fa'
    ? `«${title}» در سازمان ما چگونه اجرا می‌شود و برای شروع به چه داده‌ها و تصمیم‌هایی نیاز دارد؟`
    : `How could “${title}” work in our organization, and what data and decisions would it need to start?`;
}

export function MindAskLink({ solution, title, locale }: { solution: string; title: string; locale: Locale }) {
  const l = locale === 'fa' ? 'fa' : 'en';
  return (
    <Link className="sol-text-link sol-mind-link" href={mindAskHref(locale, mindQuestionFor(title, locale))}
      onClick={() => trackMindContextEntry('solution', solution, 'solution-detail')}>
      {l === 'fa' ? 'از دستیار هوشمند درباره این فرایند بپرسید' : 'Ask Quantiviq Mind about this workflow'}
      <span aria-hidden="true">{l === 'fa' ? '←' : '→'}</span>
    </Link>
  );
}
