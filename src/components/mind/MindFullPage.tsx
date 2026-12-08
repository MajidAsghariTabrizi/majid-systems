'use client';

/**
 * Quantiviq Mind — standalone full-page conversation experience for
 * /en/mind and /fa/mind. Reuses useMindChat + MindMessage (the SAME
 * backend, session and streaming path as the floating panel).
 *
 * ?q= prefills the composer. It NEVER auto-sends, is length-capped, and
 * carries no executable semantics.
 */
import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMindChat, useFollow, MAX_QUESTIONS } from './useMindChat';
import { MindMessage, EvidenceInspector, normalizeSources, type EvidenceSel } from './evidence';
import type { MindStrings } from './strings';
import { qEvent } from '@/lib/analytics';

function MindPageInner({ locale, s }: { locale: 'en' | 'fa'; s: MindStrings }) {
  const params = useSearchParams();
  const { messages, busy, error, notice, asked, retryQuestion, send, stop, reset, scope, setScope } = useMindChat(locale, s);
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const follow = useFollow<HTMLDivElement>();
  const [evidence, setEvidence] = useState<EvidenceSel>(null);
  const [expandedSources, setExpandedSources] = useState<Set<string>>(new Set());
  const openEvidence = (msgId: string, srcId: string) => {
    const s = normalizeSources(messages.find((m) => m.id === msgId)?.sources).find((x) => x.id === srcId);
    if (s) qEvent('source_open', { category: s.type, sid: s.id });
    setEvidence({ msgId, srcId });
  };
  const toggleExpand = (msgId: string) =>
    setExpandedSources((prev) => { const n = new Set(prev); if (n.has(msgId)) n.delete(msgId); else n.add(msgId); return n; });

  // ?q= prefill: cap length, never auto-send, strip control chars.
  useEffect(() => {
    const q = params.get('q');
    if (q) setInput(q.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 2000));
  }, [params]);

  // restore a failed question for one-tap retry (429/5xx/network only)
  useEffect(() => {
    if (retryQuestion) setInput(retryQuestion);
  }, [retryQuestion]);

  // Viewport policy (2026-10-30): turn-start anchoring by default. A NEW
  // user turn is brought near the transcript top ONCE (keyed by its
  // persistent id); streaming alone never moves the reader afterwards.
  // follow-latest runs only after explicit Jump activation.
  const anchoredUserRef = useRef<string | null>(null);
  useEffect(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser && lastUser.id !== anchoredUserRef.current) {
      anchoredUserRef.current = lastUser.id;
      requestAnimationFrame(() =>
        follow.anchorTurn(document.querySelector('[data-mid="' + lastUser.id + '"]'))
      );
      return;
    }
    follow.afterFlush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const last = messages.at(-1);
  const showContact = !busy && last?.role === 'assistant' && (last.content?.length ?? 0) > 80;
  const other = locale === 'fa' ? '/en/mind' : '/fa/mind';

  const submit = (text: string) => {
    if (busy || asked >= MAX_QUESTIONS || !text.trim()) return;
    send(text);
    setInput('');
  };

  return (
    <section className="mind-full mind-workspace" id="mind-chat" aria-labelledby="mind-chat-title" data-locale={locale}>
      {/* ===== HEADER ===== */}
      <div className="mind-full-head">
        <div className="container-wide">
          <div className="mind-full-head-row">
            <div className="mind-full-head-l">
              <h2 id="mind-chat-title" className="q-display mind-full-h1">{locale === 'fa' ? 'از کوانتی‌ویک مایند بپرسید' : 'Ask Quantiviq Mind'}</h2>
              <p className="mind-full-sub">{locale === 'fa' ? 'سؤال خود را مطرح کنید و منابع پاسخ را بررسی کنید.' : 'Ask a question and inspect the sources behind the answer.'}</p>
            </div>
            <div className="mind-full-head-actions">
              <Link href={other} className="mind-full-switch" lang={locale === 'fa' ? 'en' : 'fa'}>
                {s.switchLabel}
              </Link>
              {messages.length > 0 && (
                <button type="button" className="mind-full-reset" onClick={reset}>
                  {s.reset} ⟳
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ===== CONVERSATION ===== */}
      <div className="mind-full-body">
        <div className="container-wide">
          <div className="mind-full-card">
            <div className="mind-full-scroll" ref={follow.ref} role="region" aria-label={locale === 'fa' ? 'متن گفت‌وگو' : 'Conversation transcript'} tabIndex={0}>
              {messages.length === 0 ? (
                <details className="mind-full-empty">
                  <summary>{s.startersTitle}</summary>
                  <div className="mind-full-starters">
                    {s.starters.map((sg) => (
                      <button key={sg} type="button" className="mind-full-starter" onClick={() => submit(sg)}>
                        {sg}
                      </button>
                    ))}
                  </div>
                </details>
              ) : (
                <>
                  {messages.map((m) => (
                    <MindMessage
                      key={m.id}
                      m={m}
                      locale={locale}
                      label={s.sources}
                      viewAll={s.viewAll}
                      incompleteLabel={s.incomplete}
                      onOpen={openEvidence}
                      expandedSet={expandedSources}
                      onToggleExpand={toggleExpand}
                    />
                  ))}
                  {busy && (
                    <div className="mind-typing" role="status" aria-label={locale === 'fa' ? 'در حال آماده‌سازی پاسخ' : 'Preparing a response'}>
                      <span aria-hidden="true" /> <span aria-hidden="true" /> <span aria-hidden="true" />
                    </div>
                  )}
                  {error && (
                    <div className="mind-error" role="alert">
                      {error}
                      {retryQuestion && <span className="mind-retry-hint"> · {s.retryHint}</span>}
                    </div>
                  )}
                  {notice && (
                    <div className="mind-notice" role="status">
                      {notice}
                    </div>
                  )}
                  {showContact && (
                    <div className="mind-contact mind-contact-page">
                      <span>{s.contactCta}</span>
                      <div className="mind-contact-actions">
                        <a
                          className="mind-contact-btn"
                          href={'/' + locale + '/contact?intent=diagnostic'}
                        >
                          {s.contactLink}
                        </a>
                        <button
                          type="button"
                          className="mind-icon-btn"
                          aria-label={copied ? s.copied : s.copy}
                          onClick={() => {
                            navigator.clipboard?.writeText(last?.content ?? '');
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                          }}
                        >
                          {copied ? '✓' : '⧉'}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              {follow.mode !== 'follow-latest' && !follow.atBottom && messages.length > 0 && (
                <button type="button" className="mind-jump" onClick={follow.jumpToLatest}>
                  ↓ {s.jumpToLatest}
                </button>
              )}
            </div>

            <details className="mind-source-options">
              <summary>{locale === 'fa' ? 'محدوده منابع' : 'Source filters'}{scope !== 'all' ? ' · ' + (s.scopes.find(item => item.id === scope)?.label ?? '') : ''}</summary>
              <div className="mind-scope-row mind-scope-row-composer" role="group" aria-label={s.scopeTitle}>
              {s.scopes.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`chip chip-btn mind-scope-chip ${scope === sc.id ? 'on' : ''}`}
                  aria-pressed={scope === sc.id}
                  onClick={() => setScope(sc.id as typeof scope)}
                >
                  {sc.label}
                </button>
              ))}
              </div>
            </details>

            {/* ===== COMPOSER (sticky) ===== */}
            <form
              className="mind-compose mind-compose-page"
              onSubmit={(e) => {
                e.preventDefault();
                submit(input);
              }}
            >
              <label className="mind-sr" htmlFor="mind-page-input">
                {s.inputLabel}
              </label>
              <textarea
                id="mind-page-input"
                ref={composerRef}
                rows={2}
                dir="auto"
                value={input}
                maxLength={2000}
                placeholder={s.placeholder}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submit(input);
                  }
                }}
                disabled={asked >= MAX_QUESTIONS && !busy}
              />
              {busy ? (
                <button type="button" className="mind-send" onClick={stop}>
                  {s.stop}
                </button>
              ) : (
                <button type="submit" className="mind-send" disabled={!input.trim() || asked >= MAX_QUESTIONS}>
                  {s.send}
                </button>
              )}
            </form>
            {asked > 0 && (
              <p className="mind-full-remaining">
                {s.remainingTemplate
                  .replace('{n}', locale === 'fa' ? (Math.max(0, MAX_QUESTIONS - asked)).toLocaleString('fa-IR') : String(Math.max(0, MAX_QUESTIONS - asked)))
                  .replace('questions left', Math.max(0, MAX_QUESTIONS - asked) === 1 ? 'question left' : 'questions left')}
              </p>
            )}
            {/* discreet, persistent AI transparency note (§7 hierarchy: after input) */}
            <p className="mind-full-disclosure">
              <span aria-hidden>✦</span> {s.aiNote} <span className="mind-full-disclosure-detail">{s.aiNoteDetail}</span>
            </p>
          </div>
        </div>
      </div>
    <EvidenceInspector
      source={
        evidence
          ? normalizeSources(messages.find((m) => m.id === evidence.msgId)?.sources).find(
              (x) => x.id === evidence.srcId
            ) ?? null
          : null
      }
      locale={locale}
      s={s}
      onClose={() => setEvidence(null)}
    />
    </section>
  );
}

export function MindFullPage({ locale, s }: { locale: 'en' | 'fa'; s: MindStrings }) {
  return (
    <Suspense fallback={<div id="mind-chat" className="mind-full mind-workspace" data-locale={locale} />}>
      <MindPageInner locale={locale} s={s} />
    </Suspense>
  );
}
