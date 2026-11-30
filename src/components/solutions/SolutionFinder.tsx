'use client';

/** Deterministic guided finder — four short questions (priority, bottleneck, business type and
 *  an optional business area), transparent tag matching, zero LLM calls.
 *  Answers live in the URL (?outcome=&bottleneck=&type=&domain= — enumeration keys only),
 *  written with history.replaceState and re-read on popstate, so returning from a detail page
 *  restores the suggestions and back/forward works. Fit reasons are always human labels from
 *  BOTTLENECK_LABELS / the option lists — never raw tag keys. Exploring never submits anything:
 *  analytics receives anonymous enumerations and recommendation ids only. */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import { CATEGORIES, OUTCOME_OPTIONS, SOLUTION_UI, STATUS_LABEL, TYPE_OPTIONS, bottleneckOptions, finderMatch, parseFinderState, serializeFinderState, type FinderAnswers } from '@/content/solutions';
import { solutionView } from '@/content/model';
import type { Locale } from '@/content/i18n';
import { oncePerSession, qEvent } from '@/lib/analytics';

type Step = 'outcome' | 'bottleneck' | 'type' | 'domain';

export function SolutionFinder({ locale }: { locale: Locale }) {
  const l = locale === 'fa' ? 'fa' : 'en';
  const t = SOLUTION_UI.finder;
  const copy = l === 'fa' ? {
    progress: ['اولویت شما', 'مسئله فعلی', 'نوع کسب‌وکار', 'حوزه کسب‌وکار'],
    lead: 'اولویتتان را انتخاب کنید، سپس از مسئله، نوع یا حوزه کسب‌وکارتان بگویید. چند مسیر نزدیک‌تر به نیازتان را برای بررسی پیشنهاد می‌کنیم.',
    status: (done: number, ready: boolean) => ready ? `${done.toLocaleString('fa-IR')} پاسخ انتخاب شده؛ آماده بررسی پیشنهادها` : `${done.toLocaleString('fa-IR')} از ۴ پاسخ انتخاب شده`,
    next: 'با انتخاب اولویت، گزینه‌های مرتبط با مسئله شما اینجا نمایش داده می‌شود.',
    typeHint: 'اگر مسئله را انتخاب کرده‌اید، پاسخ به این پرسش اختیاری است و به دقیق‌تر شدن پیشنهادها کمک می‌کند.',
    submit: 'نمایش پیشنهادها',
    selectionHint: 'اولویت و دست‌کم یکی از موارد «مسئله فعلی»، «نوع کسب‌وکار» یا «حوزه کسب‌وکار» را انتخاب کنید.',
    privacySummary: 'پیشنهادها چگونه انتخاب می‌شوند؟',
    privacyBody: 'پیشنهادها با تطبیق انتخاب‌های شما با موضوع راهکارها مرتب می‌شوند. برای انتخاب نهایی، شرایط واقعی کسب‌وکارتان را با هم بررسی می‌کنیم.',
    resultNote: 'ابتدا فرایند، ورودی‌ها و خروجی‌های هر گزینه را ببینید؛ اگر به نیاز شما نزدیک بود، برای بررسی شرایطتان درخواست ثبت کنید.',
    noMatch: 'با این ترکیب، پیشنهاد مشخصی نداریم — اما مسیر درست، یک گفت‌وگوی کوتاه است.',
    seeHow: 'این راهکار چطور کار می‌کند؟', discuss: 'بررسی نیاز من',
    readiness: 'شیوه همکاری', prerequisites: 'پیش‌نیازها', readinessAndPrerequisites: 'شیوه همکاری و پیش‌نیازها',
    describe: 'شرح مسئله شما',
  } : {
    progress: ['Your priority', 'Your bottleneck', 'Business type', 'Business area'],
    lead: 'Choose your priority, then add a bottleneck, business type or business area. We’ll suggest a few relevant paths for you to explore.',
    status: (done: number, ready: boolean) => ready ? `${done} answers selected — ready to explore` : `${done} of 4 answers selected`,
    next: 'Choose a priority above to reveal relevant bottlenecks, business types and business areas.',
    typeHint: 'Optional if you’ve chosen a bottleneck. This helps narrow the suggestions.',
    submit: 'Show suggestions',
    selectionHint: 'Choose a priority and at least one bottleneck, business type or business area to continue.',
    privacySummary: 'How are suggestions selected?',
    privacyBody: 'Your selections are matched to solution topics. We review your real workflow and data with you before recommending an engagement.',
    resultNote: 'Explore each workflow, its inputs and deliverables first. If it looks relevant, share your context so we can review the fit.',
    noMatch: 'No specific match for this combination — but the right path is a short conversation.',
    seeHow: 'See how it works', discuss: 'Discuss my need',
    readiness: 'Engagement type', prerequisites: 'Prerequisites', readinessAndPrerequisites: 'Engagement type & prerequisites',
    describe: 'Describe your problem',
  };

  const [answers, setAnswers] = useState<FinderAnswers>({});
  const [submitted, setSubmitted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  // The first answers after hydration come FROM the URL — never write them back.
  const skipWrite = useRef(true);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const outcomeRef = useRef<HTMLHeadingElement>(null);

  const { outcome, bottleneck, type, domain } = answers;
  const bottlenecks = bottleneckOptions(outcome);
  const answered = Boolean(outcome) && Boolean(bottleneck || type || domain);
  const completed = [outcome, bottleneck, type, domain].filter(Boolean).length;
  const results = submitted && answered ? finderMatch(answers) : [];
  const ctx = serializeFinderState(answers);
  const detailHref = (id: string) => `/${locale}/solutions/${id}?src=finder`;
  const requestHref = (id: string) => `/${locale}/solutions/${id}/request?src=finder${ctx ? '&' + ctx : ''}`;

  // Read the answers on mount and on back/forward. A complete answer set restores the
  // suggestions without re-firing the completion event.
  useEffect(() => {
    const sync = () => {
      const a = parseFinderState(window.location.search);
      setAnswers(a);
      setSubmitted(Boolean(a.outcome) && Boolean(a.bottleneck || a.type || a.domain));
    };
    sync();
    setHydrated(true);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // Keep the address bar in step with the answers (replaceState: answering never floods history).
  useEffect(() => {
    if (!hydrated) return;
    if (skipWrite.current) { skipWrite.current = false; return; }
    const qs = serializeFinderState(answers);
    window.history.replaceState(window.history.state, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
  }, [answers, hydrated]);

  const patchAnswers = useCallback((patch: Partial<FinderAnswers>) => {
    setAnswers((a) => {
      const next = { ...a };
      for (const [k, v] of Object.entries(patch)) { if (v) (next as Record<string, string>)[k] = v; else delete (next as Record<string, string>)[k]; }
      return next;
    });
    setSubmitted(false);
  }, []);
  const trackStep = (step: Step) => { if (oncePerSession('finder-step-' + step)) qEvent('solution_finder_start_step', { locale, step }); };

  function pickOutcome(key: string) {
    trackStep('outcome');
    // Options are outcome-scoped: a previously chosen bottleneck outside the new outcome's
    // group would silently stop matching — clear it instead.
    const keep = bottleneck && !bottleneckOptions(key).some((o) => o.key === bottleneck) ? undefined : bottleneck;
    patchAnswers({ outcome: key, bottleneck: keep });
  }

  function showSuggestions() {
    if (!answered) return;
    qEvent('solution_finder_start', { locale });
    qEvent('solution_finder_complete', { locale, outcome, bottleneck, type });
    setSubmitted(true);
    requestAnimationFrame(() => {
      resultsRef.current?.focus({ preventScroll: true });
      resultsRef.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  }

  function restart() {
    setAnswers({}); setSubmitted(false);
    requestAnimationFrame(() => outcomeRef.current?.focus());
  }

  const num = (n: number) => n.toLocaleString(l === 'fa' ? 'fa-IR' : 'en-US');

  return (
    <div className="sol-finder">
      <Link className="sol-form-back" href={`/${locale}/solutions`}><span aria-hidden="true">{l === 'fa' ? '→' : '←'}</span>{l === 'fa' ? 'همه راهکارها' : 'All solutions'}</Link>
      <p className="eyebrow">{l === 'fa' ? 'یک نقطه شروع روشن' : 'Find a clear starting point'}</p>
      <h1>{t.title[l]}</h1>
      <p className="lead">{copy.lead}</p>
      <ol className="sol-finder-progress" aria-label={l === 'fa' ? 'پرسش‌های انتخاب راهکار' : 'Solution finder questions'}>
        {[
          [copy.progress[0], Boolean(outcome)],
          [copy.progress[1], Boolean(bottleneck)],
          [copy.progress[2], Boolean(type)],
          [copy.progress[3], Boolean(domain)],
        ].map(([label, complete], i) => <li key={String(label)} className={complete ? 'is-complete' : ''}><span aria-hidden="true">{complete ? '✓' : num(i + 1)}</span><span>{label}</span></li>)}
      </ol>
      <p className="sol-finder-status" role="status">{copy.status(completed, answered)}</p>

      <div className="sol-q">
        <h2 id="fq-outcome" ref={outcomeRef} tabIndex={-1}><span className="sol-q-number" aria-hidden="true">{num(1)}</span>{t.q1[l]}</h2>
        <div className="opts" role="group" aria-labelledby="fq-outcome">
          {OUTCOME_OPTIONS.map((o) => (
            <button key={o.key} type="button" className={`opt-btn ${outcome === o.key ? 'on' : ''}`} aria-pressed={outcome === o.key}
              onClick={() => pickOutcome(o.key)}>
              {o.label[l]}
            </button>
          ))}
        </div>
      </div>

      {outcome ? <div className="sol-q">
        <h2 id="fq-bottleneck"><span className="sol-q-number" aria-hidden="true">{num(2)}</span>{t.q2[l]}</h2>
        <p className="sol-q-hint">{l === 'fa' ? 'یک مورد را انتخاب کنید؛ اگر هنوز مطمئن نیستید، نوع یا حوزه کسب‌وکارتان را در پرسش‌های بعدی مشخص کنید.' : 'Choose one. If you’re unsure, add your business type or area in the next questions instead.'}</p>
        <div className="opts" role="group" aria-labelledby="fq-bottleneck">
          {bottlenecks.map((o) => (
            <button key={o.key} type="button" className={`opt-btn ${bottleneck === o.key ? 'on' : ''}`} aria-pressed={bottleneck === o.key}
              onClick={() => { trackStep('bottleneck'); patchAnswers({ bottleneck: bottleneck === o.key ? undefined : o.key }); }}>
              {o.label[l]}
            </button>
          ))}
        </div>
      </div> : <div className="sol-finder-next"><span aria-hidden="true">↓</span><p>{copy.next}</p></div>}

      {outcome && <div className="sol-q">
        <h2 id="fq-type"><span className="sol-q-number" aria-hidden="true">{num(3)}</span>{t.q3[l]}</h2>
        <p className="sol-q-hint">{copy.typeHint}</p>
        <div className="opts" role="group" aria-labelledby="fq-type">
          {TYPE_OPTIONS.map((o) => (
            <button key={o.key} type="button" className={`opt-btn ${type === o.key ? 'on' : ''}`} aria-pressed={type === o.key}
              onClick={() => { trackStep('type'); patchAnswers({ type: type === o.key ? undefined : o.key }); }}>
              {o.label[l]}
            </button>
          ))}
        </div>
      </div>}

      {outcome && <div className="sol-q">
        <h2 id="fq-domain"><span className="sol-q-number" aria-hidden="true">{num(4)}</span>{t.q4[l]}</h2>
        <p className="sol-q-hint">{t.q4Hint[l]}</p>
        <div className="opts" role="group" aria-labelledby="fq-domain">
          {CATEGORIES.map((c) => (
            <button key={c.key} type="button" className={`opt-btn ${domain === c.key ? 'on' : ''}`} aria-pressed={domain === c.key}
              onClick={() => { trackStep('domain'); patchAnswers({ domain: domain === c.key ? undefined : c.key }); }}>
              {c.label[l]}
            </button>
          ))}
        </div>
      </div>}

      <button type="button" className="sol-submit" onClick={showSuggestions} disabled={!answered} aria-describedby={!answered ? 'finder-selection-hint' : undefined}>
        {copy.submit}
      </button>
      {!answered && <p id="finder-selection-hint" className="sol-q-hint">{copy.selectionHint}</p>}
      <details className="sol-finder-privacy"><summary>{copy.privacySummary}</summary><p>{copy.privacyBody}</p><p>{t.lead[l]}</p><p>{t.urlNote[l]}</p></details>

      {submitted && (
        <section className="sol-finder-results" aria-labelledby="finder-results-title">
          <h2 id="finder-results-title" className="sol-section-h" ref={resultsRef} tabIndex={-1}>{t.matches[l]}</h2>
          <p className="sol-finder-result-note">{copy.resultNote}</p>
          {results.length === 0 ? (
            <p className="sol-empty">{copy.noMatch}</p>
          ) : (
            <div className="sol-grid">
              {results.map(({ solution: s, reasons }, i) => {
                const view = solutionView(s);
                const prerequisites = s.flagship ? s.flagship.inputs[l] : view.readinessHint[l];
                const merged = prerequisites === view.readinessHint[l];
                const click = () => qEvent('solution_finder_recommendation_click', { solution: s.id, locale, position: i + 1 });
                return (
                  <article key={s.id} className="sol-card" data-position={i + 1}>
                    <div className="sol-badges"><span className={`sol-badge ${s.status}`}>{STATUS_LABEL[s.status][l]}</span></div>
                    <h3><Link href={detailHref(s.id)} onClick={click}>{s.title[l]}</Link></h3>
                    <p className="sol-one">{s.oneLiner[l]}</p>
                    <p className="sol-why">{t.why[l]}: {reasons.map((r) => r[l]).join(' · ')}</p>
                    <dl className="sol-match-facts">
                      <div><dt>{merged ? copy.readinessAndPrerequisites : copy.readiness}</dt><dd><strong>{view.readinessLabel[l]}</strong> — {view.readinessHint[l]}</dd></div>
                      {!merged && <div><dt>{copy.prerequisites}</dt><dd>{prerequisites}</dd></div>}
                    </dl>
                    <div className="sol-card-actions">
                      <Link className="sol-link" href={detailHref(s.id)} onClick={click}>
                        {copy.seeHow}<span aria-hidden="true">{l === 'fa' ? '←' : '→'}</span>
                      </Link>
                      <Link className="sol-cta-mini" href={requestHref(s.id)} onClick={click}>
                        {copy.discuss}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <div className="sol-bridge" style={{ maxWidth: '100%' }}>
            <h3>{t.custom[l]}</h3>
            <p>{t.customNote[l]}</p>
            <div className="links">
              <Link className="sol-cta-mini" href={`/${locale}/contact?intent=other&src=finder`}>
                {copy.describe}
              </Link>
            </div>
          </div>
          <div className="restart">
            <button type="button" className="sol-chip" onClick={restart}>
              {t.start[l]}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
