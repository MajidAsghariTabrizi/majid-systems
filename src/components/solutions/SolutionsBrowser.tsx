'use client';

/** Catalog browser: client-side search + domain and readiness filters over the static catalog.
 *  Filter state is shareable (?domain=&q=&readiness=): read on mount, written with
 *  history.replaceState on change and re-read on popstate, so back/forward is safe and a
 *  shared link opens the same view. The search text never leaves the address bar — analytics
 *  receives only result counts and catalog enumerations. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CATEGORIES, SOLUTIONS, SOLUTION_UI, STATUS_LABEL, filterSolutions, parseBrowserState, serializeBrowserState, type BrowserState, type Readiness, type SolutionCategory } from '@/content/solutions';
import { SOLUTION_VIEWS } from '@/content/model';
import type { Locale } from '@/content/i18n';
import { qEvent } from '@/lib/analytics';
import { SolutionCard } from './SolutionCard';

const EMPTY: BrowserState = { q: '', domain: 'all', readiness: 'all' };
const READINESS_OPTIONS: Readiness[] = ['documented', 'discovery'];
const SEARCH_DEBOUNCE_MS = 400;

export function SolutionsBrowser({ locale }: { locale: Locale }) {
  const l = locale === 'fa' ? 'fa' : 'en';
  const t = SOLUTION_UI;
  const [state, setState] = useState<BrowserState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  // The first state after hydration comes FROM the URL — never write it back.
  const skipWrite = useRef(true);

  // Read the shared state on mount and on back/forward navigation.
  useEffect(() => {
    const sync = () => setState(parseBrowserState(window.location.search));
    sync();
    setHydrated(true);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // Write state changes back to the address bar. replaceState: filtering never floods history.
  useEffect(() => {
    if (!hydrated) return;
    if (skipWrite.current) { skipWrite.current = false; return; }
    const qs = serializeBrowserState(state);
    window.history.replaceState(window.history.state, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
  }, [state, hydrated]);

  const filtered = useMemo(() => filterSolutions(state, l), [state, l]);
  const countRef = useRef(filtered.length);
  countRef.current = filtered.length;
  const hasFilters = state.q.trim().length > 0 || state.domain !== 'all' || state.readiness !== 'all';

  useEffect(() => { qEvent('solutions_view', { locale }); }, [locale]);

  // Anonymous search signal — debounced, COUNT ONLY (never the query text), only for a non-empty query.
  useEffect(() => {
    if (!hydrated || !state.q.trim()) return;
    const handle = setTimeout(() => qEvent('solution_search', { locale, results: countRef.current }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [state.q, hydrated, locale]);

  const update = useCallback((patch: Partial<BrowserState>) => setState((s) => ({ ...s, ...patch })), []);
  const pickDomain = (domain: SolutionCategory | 'all') => { update({ domain }); qEvent('solution_domain_select', { domain, locale }); };
  const pickReadiness = (readiness: Readiness | 'all') => { update({ readiness }); qEvent('solution_filter', { filter: 'readiness', value: readiness, locale }); };
  const reset = () => setState({ ...EMPTY });

  const total = SOLUTIONS.length.toLocaleString(l === 'fa' ? 'fa-IR' : 'en-US');
  const readinessLabel = (r: Readiness) => SOLUTION_VIEWS.find((v) => v.readiness === r)?.readinessLabel[l] ?? STATUS_LABEL[r === 'documented' ? 'flagship' : 'scoping'][l];

  return (
    <>
      <div className="sol-controls">
        <label className="sol-search-label" htmlFor="solution-search">{l === 'fa' ? 'کدام بخش از کارتان را می‌خواهید بهتر کنید؟' : 'What would you like to improve?'}</label>
        <div className="sol-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            id="solution-search"
            type="search"
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={t.searchPlaceholder[l]}
            aria-label={t.searchPlaceholder[l]}
            aria-describedby="solution-result-count"
          />
        </div>
        <div className="sol-cat-chips" role="group" aria-label={l === 'fa' ? 'حوزه کسب‌وکار' : 'Business area'}>
          <button type="button" className={`sol-chip ${state.domain === 'all' ? 'on' : ''}`} aria-pressed={state.domain === 'all'} onClick={() => pickDomain('all')}>
            {t.allCategories[l]}
          </button>
          {CATEGORIES.map((c) => (
            <button type="button" key={c.key} className={`sol-chip ${state.domain === c.key ? 'on' : ''}`} aria-pressed={state.domain === c.key} onClick={() => pickDomain(c.key)}>
              {c.label[l]}
            </button>
          ))}
        </div>
        <div className="sol-filter-group" role="group" aria-label={l === 'fa' ? 'شیوه همکاری' : 'Readiness'}>
          <span className="sol-filter-label" aria-hidden="true">{l === 'fa' ? 'شیوه همکاری:' : 'Readiness:'}</span>
          <div className="sol-cat-chips">
            <button type="button" className={`sol-chip ${state.readiness === 'all' ? 'on' : ''}`} aria-pressed={state.readiness === 'all'} onClick={() => pickReadiness('all')}>
              {t.allCategories[l]}
            </button>
            {READINESS_OPTIONS.map((r) => (
              <button type="button" key={r} className={`sol-chip ${state.readiness === r ? 'on' : ''}`} aria-pressed={state.readiness === r} onClick={() => pickReadiness(r)}>
                {readinessLabel(r)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="sol-results-head">
        <div className="sol-result-summary">
          <p id="solution-result-count" className="sol-count" role="status">{l === 'fa' ? `${filtered.length.toLocaleString('fa-IR')} راهکار از ${total}` : `${filtered.length} of ${total} solutions`}</p>
          {hasFilters && <button type="button" className="sol-filter-reset" onClick={reset}>{l === 'fa' ? 'پاک کردن فیلترها' : 'Clear filters'}<span aria-hidden="true">×</span></button>}
        </div>
        <p className="sol-status-guide">{l === 'fa' ? `«${STATUS_LABEL.flagship.fa}» جزئیات تحویل دارد؛ «${STATUS_LABEL.scoping.fa}» پس از شناخت کسب‌وکار شما تعریف می‌شود.` : `“${STATUS_LABEL.flagship.en}” offerings have a delivery path; “${STATUS_LABEL.scoping.en}” engagements are defined after discovery.`}</p>
      </div>
      {filtered.length === 0 ? (
        <div className="sol-empty" role="region" aria-live="polite">
          <p>{t.noResults[l]}</p>
          <p className="sol-empty-hint">{l === 'fa' ? 'نام مسئله را ساده‌تر بنویسید یا فیلتر حوزه یا شیوه همکاری را بردارید.' : 'Try a simpler problem description, or remove the business-area or readiness filter.'}</p>
          <button type="button" className="sol-chip" onClick={reset}>{l === 'fa' ? 'نمایش همه‌ی راهکارها' : 'Show all solutions'}</button>
        </div>
      ) : (
        <div className="sol-grid">
          {filtered.map((s) => (
            <SolutionCard key={s.id} s={s} locale={locale} />
          ))}
        </div>
      )}
    </>
  );
}
