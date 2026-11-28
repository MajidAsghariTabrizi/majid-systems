'use client';

/**
 * SystemFlow — the one canonical loop of the AI-native company:
 * SIGNAL → RETRIEVE STATE → DECIDE → AUTHORITY CHECK → ACT → MEASURE → LEARN.
 * A signal pulse steps through it while visible; static under reduced motion.
 * The authority gate is the distinguished step — it is the thesis.
 */

import { useEffect, useState } from 'react';

import { SYSTEM_FLOW } from '@/content/quantiviq';
import { useInView, usePrefersReducedMotion } from '@/lib/motion';
import { useLivingHome } from '@/components/living/LivingHome';

type FlowStep = { key: string; label: string; note: string };

/** Localized steps can be injected (locale dictionaries); default = canonical EN. */
export function SystemFlow({ steps = SYSTEM_FLOW as readonly FlowStep[], locale = 'en' }: { steps?: readonly FlowStep[]; locale?: 'en' | 'fa' }) {
  const { ref, inView } = useInView<HTMLDivElement>('60px');
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const home = useLivingHome();
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  const animate = inView && !reduced && pageVisible && (home?.motionAllowed ?? true);

  useEffect(() => {
    if (!animate) return;
    const id = setInterval(() => setStep((s) => (s + 1) % steps.length), 1100);
    return () => clearInterval(id);
  }, [animate, steps.length]);

  return (
    <div ref={ref}>
      <ol className="loop-flow" aria-label={locale === 'fa' ? 'مسیر یادگیری سیستم؛ از رویداد تا دانش تازه' : 'How the system learns — signal to learning'}>
        {steps.map((s, i) => (
          <li
            key={s.key}
            className={`loop-step ${s.key === 'authority' ? 'loop-step-gate' : ''} ${
              animate && i === step ? 'is-active' : ''
            } ${!animate && i === steps.length - 1 ? 'is-active-static' : ''}`}
            aria-current={animate && i === step ? 'step' : undefined}
          >
            <span className="loop-step-label">{s.label}</span>
            <span className="loop-step-note">{s.note}</span>
          </li>
        ))}
        <li className="loop-return" aria-hidden>
          <span>{locale === 'fa' ? '↺ یادگیری پیوسته' : '↺ compounds'}</span>
        </li>
      </ol>
    </div>
  );
}
