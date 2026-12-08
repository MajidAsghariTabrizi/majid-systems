'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Locale } from '@/content/i18n';
import { MIND_PILOTS, PILOT_IDS, PILOT_SOURCES, type PilotId } from '@/content/mind-pilots';
import { qEvent } from '@/lib/analytics';
import { mindAskHref } from './context';

const COPY = {
  en: {
    title: 'Find a practical first AI pilot.',
    intro: 'Choose a workflow. Get a plan for what to try, what to measure, and who should approve the result.',
    legend: 'Which workflow would you improve?',
    create: 'Get the pilot plan',
    noSetup: 'Free to try. No account or company data needed.',
    ask: 'Ask your own question',
    result: 'Your pilot plan',
    steps: ['Start with one task', 'Measure the result', 'Keep a human in charge'],
    format: 'Starting plan based on the Quantiviq method',
    copy: 'Copy the plan',
    copied: 'Plan copied.',
    copyError: 'Copy is unavailable here. You can select the plan text.',
    adapt: 'Adapt it with Mind',
    sources: 'Sources and method',
  },
  fa: {
    title: 'اولین پایلوت هوش مصنوعی را از یک کار واقعی شروع کنید.',
    intro: 'یک فرایند را انتخاب کنید تا مشخص شود چه چیزی را امتحان کنید، چه چیزی را بسنجید و چه کسی نتیجه را تأیید کند.',
    legend: 'کدام فرایند را می‌خواهید بهتر کنید؟',
    create: 'دریافت طرح پایلوت',
    noSetup: 'رایگان، بدون ثبت‌نام یا نیاز به داده‌های شرکت.',
    ask: 'پرسش خودم را بپرسم',
    result: 'طرح پایلوت شما',
    steps: ['از یک کار مشخص شروع کنید', 'نتیجه را بسنجید', 'تأیید نهایی را به انسان بسپارید'],
    format: 'طرح اولیه بر پایه روش کوانتی‌ویک',
    copy: 'کپی طرح',
    copied: 'طرح کپی شد.',
    copyError: 'کپی در دسترس نیست. می‌توانید متن طرح را انتخاب کنید.',
    adapt: 'تطبیق طرح با دستیار',
    sources: 'منابع و روش',
  },
} as const;

export function MindPilot({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const pilots = MIND_PILOTS[locale];
  const [selected, select] = useState<PilotId>('support');
  const [result, setResult] = useState<PilotId | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const enteredAt = useRef(0);
  const firstResult = useRef(false);
  const focusResult = useRef(false);

  useEffect(() => {
    enteredAt.current = performance.now();
    qEvent('mind_pilot_view', { locale });
  }, [locale]);

  useEffect(() => {
    if (focusResult.current) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start' });
      focusResult.current = false;
    }
    if (result && !firstResult.current) {
      firstResult.current = true;
      qEvent('mind_pilot_first_value', {
        locale,
        pilot: result,
        seconds: Math.round((performance.now() - enteredAt.current) / 1000),
      });
    }
  }, [locale, result]);

  const plan = result ? pilots[result] : null;
  const steps = plan ? [plan.start, plan.measure, plan.approval] : [];

  async function copyPlan() {
    if (!plan) return;
    const sources = PILOT_SOURCES.map(source => source[locale] + ' — ' + window.location.origin + '/' + locale + source.path);
    const body = [plan.label, ...steps.map((step, index) => c.steps[index] + '\n' + step), c.sources + '\n' + sources.join('\n')].join('\n\n');
    try {
      await navigator.clipboard.writeText(body);
      setCopyStatus(c.copied);
    } catch {
      setCopyStatus(c.copyError);
    }
  }

  return (
    <section className="mind-pilot" aria-labelledby="mind-pilot-title">
      <header className="mind-pilot-intro">
        <p className="eyebrow sig">Quantiviq Mind</p>
        <h1 id="mind-pilot-title">{c.title}</h1>
        <p>{c.intro}</p>
      </header>
      <form className="mind-pilot-form" onSubmit={event => {
        event.preventDefault();
        setCopyStatus('');
        if (result !== selected) focusResult.current = true;
        else heading.current?.scrollIntoView({ block: 'start' });
        setResult(selected);
      }}>
        <fieldset>
          <legend>{c.legend}</legend>
          <div className="mind-pilot-choices">
            {PILOT_IDS.map(id => (
              <label key={id}>
                <input type="radio" name="pilot" value={id} checked={selected === id} onChange={() => select(id)} />
                <span>{pilots[id].label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mind-pilot-actions">
          <button type="submit" className="btn btn-primary">{c.create}</button>
          <a className="mind-pilot-link" href="#mind-chat">{c.ask}</a>
        </div>
        <p className="mind-pilot-note">{c.noSetup}</p>
      </form>
      {plan && (
        <article className="mind-pilot-result" aria-labelledby="mind-pilot-result">
          <p className="mind-pilot-note">{c.format}</p>
          <h2 id="mind-pilot-result" tabIndex={-1} ref={heading}>{c.result} · {plan.label}</h2>
          <ol className="mind-pilot-steps">
            {steps.map((step, index) => <li key={c.steps[index]}><h3>{c.steps[index]}</h3><p>{step}</p></li>)}
          </ol>
          <div className="mind-pilot-actions">
            <button type="button" className="btn btn-primary" onClick={copyPlan}>{c.copy}</button>
            <Link prefetch={false} href={mindAskHref(locale, plan.question)} className="mind-pilot-link">{c.adapt}</Link>
          </div>
          <p className="mind-pilot-note" role="status">{copyStatus}</p>
          <details className="mind-pilot-sources">
            <summary>{c.sources}</summary>
            <ul>{PILOT_SOURCES.map(source => <li key={source.path}><Link href={'/' + locale + source.path}>{source[locale]}</Link></li>)}</ul>
          </details>
        </article>
      )}
    </section>
  );
}
