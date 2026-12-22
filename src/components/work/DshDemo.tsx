'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';

import { qEvent } from '@/lib/analytics';
import {
  DEMO_COMPARE_COMMANDS,
  DEMO_FIXTURE,
  DEMO_STRINGS,
  DSH_LINKS,
} from '@/content/dsh-workbench-context-demo';

/**
 * Recorded-demo component for /work/dsh-workbench-context (2026-12-22).
 *
 * It replays ONE recorded local run of the shipped selector at commit 05ca857. The toggle
 * swaps recorded strings; nothing is executed, nothing is fetched, nothing is stored and no
 * third-party script is loaded. The demo's own EN/FA toggle sets dir="rtl" on its content
 * root while paths, commands and code stay left-to-right (unicode-bidi: isolate).
 *
 * Events go through the site's single allowlisted wrapper (src/lib/analytics.ts):
 * dsh_demo_view · dsh_reroute · dsh_reset · dsh_copy_compare (only after a clipboard write
 * SUCCEEDED) · dsh_repo_click · dsh_lang_fa · dsh_lang_en. Without the wrapper they are
 * silent no-ops. Fixture id only — never visitor text.
 */

type LiveKey = 'none' | 'before' | 'after' | 'copied' | 'copyFail';
type CopyKey = 'idle' | 'copied' | 'failed';
type DemoTrackEvent =
  | 'dsh_demo_view'
  | 'dsh_reroute'
  | 'dsh_reset'
  | 'dsh_copy_compare'
  | 'dsh_repo_click'
  | 'dsh_lang_fa'
  | 'dsh_lang_en';

/** Code and commands never mirror: they stay left-to-right inside an RTL block. */
const LTR: CSSProperties = { direction: 'ltr', textAlign: 'left', unicodeBidi: 'isolate' };

const liveCaption = (t: (typeof DEMO_STRINGS)['en'], key: LiveKey): string => {
  if (key === 'after') return t.liveAfter;
  if (key === 'before') return t.liveBefore;
  if (key === 'copied') return t.copiedLive;
  if (key === 'copyFail') return t.copyUnavailableLive;
  return '';
};

export function DshDemo() {
  const [rerouted, setRerouted] = useState(false);
  const [lang, setLang] = useState<'en' | 'fa'>('en');
  const [liveKey, setLiveKey] = useState<LiveKey>('none');
  const [copyKey, setCopyKey] = useState<CopyKey>('idle');

  const t = DEMO_STRINGS[lang];
  const state = rerouted ? DEMO_FIXTURE.after : DEMO_FIXTURE.before;
  const rtl = lang === 'fa';

  const track = useCallback((event: DemoTrackEvent) => {
    qEvent(event, { fixture: DEMO_FIXTURE.fixtureSha });
  }, []);

  useEffect(() => {
    track('dsh_demo_view');
  }, [track]);

  function onToggle() {
    const next = !rerouted;
    setRerouted(next);
    setLiveKey(next ? 'after' : 'before');
    track(next ? 'dsh_reroute' : 'dsh_reset');
  }

  function onLanguage() {
    const next = lang === 'en' ? 'fa' : 'en';
    setLang(next);
    track(next === 'fa' ? 'dsh_lang_fa' : 'dsh_lang_en');
  }

  async function onCopy() {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(DEMO_COMPARE_COMMANDS);
        setCopyKey('copied');
        setLiveKey('copied');
        track('dsh_copy_compare'); // counted only because the write succeeded
        return;
      }
    } catch {
      /* fall through to the manual instruction */
    }
    setCopyKey('failed');
    setLiveKey('copyFail');
  }

  const rows: { label: string; before: string; after: string }[] = [
    { label: t.rowCaller, before: t.callerOriginal, after: t.callerSameLine },
    { label: t.rowReexport, before: t.reexportBefore, after: t.reexportAfter },
    { label: t.rowDefinition, before: DEMO_FIXTURE.before.definition, after: state.definition },
    { label: t.rowCart, before: t.cartBefore, after: rerouted ? t.cartAfter : t.cartBefore },
    { label: t.rowBehavior, before: DEMO_FIXTURE.before.behavior, after: state.behavior },
    {
      label: t.rowUsage,
      before: `${DEMO_FIXTURE.before.files} files, ${DEMO_FIXTURE.before.bytes} excerpt bytes`,
      after: `${state.files} files, ${state.bytes} excerpt bytes`,
    },
  ];

  const kpis = [
    { label: t.kpiFiles, value: String(state.files) },
    { label: t.kpiBytes, value: String(state.bytes) },
    { label: t.kpiChecks, value: state.passes },
    { label: t.kpiRows, value: String(state.rows) },
  ];

  return (
    <section id="demo" style={{ paddingTop: '2rem', borderTop: 0 }} aria-labelledby="dsh-demo-heading">
      <div className="container-wide">
        <div lang={lang} dir={rtl ? 'rtl' : 'ltr'} style={rtl ? { textAlign: 'right' } : undefined}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <span className="chip chip-observed">{t.badgeFixture}</span>
            <span className="chip chip-ok">{t.badgeSafe}</span>
          </div>

          <h2 id="dsh-demo-heading">{t.heading}</h2>
          <p className="lede" style={{ maxWidth: '62ch' }}>
            {t.lead}
          </p>

          <div className="hero-actions" style={{ marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-primary" aria-pressed={rerouted} onClick={onToggle}>
              {rerouted ? t.toggleOff : t.toggleOn}
            </button>
            <a
              className="btn"
              href={DSH_LINKS.exampleAtFixture}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('dsh_repo_click')}
            >
              {t.viewOnGitHub} <span className="arrow" aria-hidden>↗</span>
            </a>
            <button type="button" className="btn" aria-pressed={rtl} onClick={onLanguage}>
              {t.language}
            </button>
          </div>

          <p
            role="status"
            aria-live="polite"
            style={{ minHeight: '1.4em', margin: '0.75rem 0 0', color: 'var(--fg-muted)' }}
          >
            {liveCaption(t, liveKey)}
          </p>

          <div className="ba-table" role="table" aria-label={t.caption} data-fixture={DEMO_FIXTURE.fixtureSha}>
            <div className="ba-row ba-head" role="row">
              <span role="columnheader">{t.colDisplay}</span>
              <span role="columnheader">{t.colOriginal}</span>
              <span role="columnheader">{rerouted ? t.colAfter : t.colCurrent}</span>
            </div>
            {rows.map((r) => (
              <div className="ba-row" role="row" key={r.label}>
                <span className="ba-dim" role="rowheader">
                  {r.label}
                </span>
                <span style={LTR} role="cell">
                  {r.before}
                </span>
                <span style={LTR} role="cell">
                  {r.after}
                </span>
              </div>
            ))}
          </div>
          <p className="section-num" style={{ margin: '0.5rem 0 0' }}>
            {t.caption}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.75rem',
              margin: '1.5rem 0 0',
            }}
          >
            {kpis.map((k) => (
              <div className="aside-card" key={k.label}>
                <span className="meta-label">{k.label}</span>
                <b style={{ display: 'block', fontSize: '1.35rem', marginTop: '0.35rem' }}>{k.value}</b>
              </div>
            ))}
          </div>

          <details style={{ marginTop: '1.5rem' }}>
            <summary>{t.reproduce}</summary>
            <p style={{ color: 'var(--fg-muted)', maxWidth: '68ch', marginTop: '0.75rem' }}>{t.reproduceNote}</p>
            <pre style={LTR}>{DEMO_COMPARE_COMMANDS}</pre>
            <div className="hero-actions" style={{ marginTop: '0.75rem' }}>
              <button type="button" className="btn" onClick={onCopy}>
                {copyKey === 'copied' ? t.copied : copyKey === 'failed' ? t.copyUnavailable : t.copyCommands}
              </button>
              <a
                className="btn"
                href={DSH_LINKS.installGuide}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('dsh_repo_click')}
              >
                {t.installGuide} <span className="arrow" aria-hidden>↗</span>
              </a>
            </div>
          </details>

          <details style={{ marginTop: '0.75rem' }}>
            <summary>{t.textVersion}</summary>
            <p style={{ color: 'var(--fg-muted)', maxWidth: '68ch', marginTop: '0.75rem' }}>
              {t.textParagraphOne}
            </p>
            <p style={{ color: 'var(--fg-muted)', maxWidth: '68ch' }}>{t.textParagraphTwo}</p>
            <pre style={LTR}>{`definition   shop/policy.js:1      ->  archive/policy.js:1
call site    app/checkout.js:4     ->  app/checkout.js:4
re-export    shop/index.js:1       ->  shop/index.js:1
behavior     3 pass, 0 failed      ->  2 pass, 1 failed
usage        4 files, 569 bytes    ->  3 files, 249 bytes`}</pre>
          </details>

          <h3 style={{ marginTop: '2rem' }}>{t.whatTitle}</h3>
          <p style={{ color: 'var(--fg-muted)', maxWidth: '72ch' }}>{t.whatNote}</p>

          <div className="hero-actions" style={{ marginTop: '1.25rem' }}>
            <a
              className="btn btn-primary"
              href={DSH_LINKS.star}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('dsh_repo_click')}
            >
              {t.starCta} <span className="arrow" aria-hidden>↗</span>
            </a>
            <a
              className="btn"
              href={DSH_LINKS.fieldNotes}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('dsh_repo_click')}
            >
              {t.fieldNotes} <span className="arrow" aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
