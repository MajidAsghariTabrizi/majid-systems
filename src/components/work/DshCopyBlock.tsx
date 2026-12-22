'use client';

import { useState } from 'react';

import { qEvent } from '@/lib/analytics';

/**
 * Copyable command block for /work/dsh-workbench-context (2026-12-22).
 *
 * The text is README/install-guide text rendered by the server; this component only adds the
 * button and the clipboard write. dsh_copy_compare is counted ONLY when the write succeeded,
 * and the region announces the outcome through role="status" so nobody has to guess.
 */

const LTR = { direction: 'ltr' as const, textAlign: 'left' as const, unicodeBidi: 'isolate' as const };

export function DshCopyBlock({
  text,
  fixture,
  copyLabel,
  copiedLabel,
  unavailableLabel,
  copiedLive,
  unavailableLive,
}: {
  text: string;
  fixture: string;
  copyLabel: string;
  copiedLabel: string;
  unavailableLabel: string;
  copiedLive: string;
  unavailableLive: string;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function onCopy() {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setState('copied');
        qEvent('dsh_copy_compare', { fixture }); // only after a successful clipboard write
        return;
      }
    } catch {
      /* fall through to the manual instruction */
    }
    setState('failed');
  }

  const message = state === 'copied' ? copiedLive : state === 'failed' ? unavailableLive : '';

  return (
    <>
      <pre style={LTR}>{text}</pre>
      <div className="hero-actions" style={{ marginTop: '0.75rem' }}>
        <button type="button" className="btn" onClick={onCopy}>
          {state === 'copied' ? copiedLabel : state === 'failed' ? unavailableLabel : copyLabel}
        </button>
      </div>
      <p role="status" aria-live="polite" style={{ minHeight: '1.4em', margin: '0.5rem 0 0', color: 'var(--fg-muted)' }}>
        {message}
      </p>
    </>
  );
}
