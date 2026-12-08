import { qEvent } from '@/lib/analytics';
import { localePath, type Locale } from '@/content/i18n';

/**
 * Contextual Quantiviq Mind entry (2026-11-30 IA refactor).
 *
 * Builds a link to the Mind page seeded with a CURATED question about the entity the visitor
 * is looking at (solution, system layer, scenario, evidence item, article). Only the catalog
 * id travels in analytics — never a user-typed question.
 */
export type MindContextType = 'solution' | 'system-layer' | 'scenario' | 'evidence' | 'article' | 'book';

export function mindAskHref(locale: Locale, question: string): string {
  return localePath(locale, '/mind') + '?q=' + encodeURIComponent(question) + '#mind-chat';
}

/** Fire when a contextual "ask about this" link is used. id = catalog id (slug), never free text. */
export function trackMindContextEntry(context: MindContextType, id: string, surface: string): void {
  qEvent('mind_context_entry', { surface, context, id });
}
