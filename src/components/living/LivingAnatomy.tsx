'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { LIVING_LAYERS, livingContent, type LivingLayerKey } from '@/content/living-organization';
import type { Locale } from '@/content/i18n';
import { useLivingHome } from './LivingHome';
import LivingScene from './LivingScene';
import { buildScene, PLANE_H, PLANE_W } from './scene/geometry';

// The seven anchors are tips of the generated tree (deterministic seed), so the
// poster, the live scene and the buttons always share one plane. Labels sit on
// alternating sides of the crown; the inspector sits at the root.
export const SCENE_CONCEPT = 'strata' as const;
const ANCHORS = buildScene(SCENE_CONCEPT).anchors;
export const TREE_POINTS: Record<LivingLayerKey, { x: number; y: number; side: 'start' | 'end'; en: string; fa: string }> = {
  design: { x: ANCHORS.design.x, y: ANCHORS.design.y, side: 'start', en: 'Design', fa: 'طراحی' },
  workflows: { x: ANCHORS.workflows.x, y: ANCHORS.workflows.y, side: 'end', en: 'Workflows', fa: 'فرایندها' },
  runtime: { x: ANCHORS.runtime.x, y: ANCHORS.runtime.y, side: 'start', en: 'Agents', fa: 'عامل‌ها' },
  router: { x: ANCHORS.router.x, y: ANCHORS.router.y, side: 'end', en: 'Models', fa: 'مدل‌ها' },
  brain: { x: ANCHORS.brain.x, y: ANCHORS.brain.y, side: 'start', en: 'Memory', fa: 'حافظه' },
  tools: { x: ANCHORS.tools.x, y: ANCHORS.tools.y, side: 'end', en: 'Tools', fa: 'ابزارها' },
  learning: { x: ANCHORS.learning.x, y: ANCHORS.learning.y, side: 'start', en: 'Learning', fa: 'یادگیری' },
};
const summaries: Record<LivingLayerKey, { en: string; fa: string }> = {
  design: { en: 'Roles, responsibilities and decision rights.', fa: 'نقش‌ها، مسئولیت‌ها و حدود اختیار تصمیم‌گیری.' },
  workflows: { en: 'A clear path from intent to an accountable outcome.', fa: 'مسیر روشن از هدف تا نتیجه‌ای با مسئول مشخص.' },
  runtime: { en: 'Bounded agents with explicit permissions and recovery.', fa: 'عامل‌های محدود به وظیفه، با مجوز و مسیر بازیابی.' },
  router: { en: 'Choose a model against the task, constraints and cost.', fa: 'انتخاب مدل متناسب با کار، محدودیت‌ها و هزینه.' },
  brain: { en: 'Shared knowledge that keeps its sources and context.', fa: 'دانش مشترک، همراه منبع و زمینه.' },
  tools: { en: 'Approved actions connected to the systems of record.', fa: 'اتصال اقدام تأییدشده به سیستم‌های مرجع.' },
  learning: { en: 'Evaluate outcomes before adding them to shared knowledge.', fa: 'ارزیابی نتیجه پیش از ورود به دانش مشترک.' },
};

export function LivingAnatomy({ locale, hero = false }: { locale: Locale; hero?: boolean }) {
  const home = useLivingHome();
  const [fallbackActive, setFallbackActive] = useState<LivingLayerKey>('brain');
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState<LivingLayerKey | null>(null);
  const [activationId, setActivationId] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'traveling' | 'arrived'>('idle');
  const [fallback, setFallback] = useState(false);
  const introduced = useRef(false);
  const active = home?.active ?? fallbackActive;
  const select = home?.select ?? setFallbackActive;
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const uid = useId();
  const panelId = uid + '-detail';
  const t = livingContent(locale);
  const layer = LIVING_LAYERS.find(item => item.key === active)!;
  const motionAllowed = Boolean(home?.motionAllowed) && visible;
  const poster = '/scene/' + SCENE_CONCEPT + '-poster-600.webp';
  const isFa = locale === 'fa';
  const sceneLayer = preview ?? active;
  const canAnimate = motionAllowed && !fallback;
  const motionSuppressed = Boolean(home?.reducedMotion || home?.paused || fallback);
  const signalText = motionSuppressed ? (isFa ? 'نمایش ارتباط' : 'Show connection') : (isFa ? 'ارسال یک نشانه' : 'Send a signal');
  const statusText = phase === 'traveling'
    ? (isFa ? 'نشانه از ریشه به این شاخه می‌رسد.' : 'Follow the light from the roots to this branch.')
    : phase === 'arrived'
      ? motionSuppressed
        ? (isFa ? 'مسیر مشخص شد؛ شاخه دیگری را انتخاب کنید.' : 'Connection highlighted. Choose another branch.')
        : (isFa ? 'نشانه رسید؛ شاخه دیگری را امتحان کنید.' : 'Signal received. Try another branch.')
      : (isFa ? 'یک شاخه را انتخاب کنید؛ ارتباطش را ببینید.' : 'Choose a branch. See how it connects.');
  const send = (key = active) => {
    setPreview(null);
    select(key);
    setPhase(canAnimate ? 'traveling' : 'arrived');
    setActivationId(id => id + 1);
  };

  // The first signal demonstrates the interaction once, without rotating
  // selected content. Explicit clicks can replay it as often as requested.
  useEffect(() => {
    if (!hero || !canAnimate || introduced.current) return;
    introduced.current = true;
    setPhase('traveling');
    setActivationId(id => id + 1);
  }, [hero, canAnimate]);

  useEffect(() => {
    const element = stage.current;
    const plane = element?.querySelector<HTMLElement>('.lo-tree-plane');
    if (!hero || !element || !plane || !canAnimate || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0;
    let x = 0, y = 0;
    const paint = () => {
      plane.style.setProperty('--look-x', x.toFixed(2) + 'px');
      plane.style.setProperty('--look-y', y.toFixed(2) + 'px');
      frame = 0;
    };
    const move = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1)) * 8;
      y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1)) * 6;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const reset = () => { x = 0; y = 0; if (!frame) frame = requestAnimationFrame(paint); };
    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerleave', reset);
    return () => {
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', reset);
      if (frame) cancelAnimationFrame(frame);
      plane.style.removeProperty('--look-x');
      plane.style.removeProperty('--look-y');
    };
  }, [hero, canAnimate]);

  useEffect(() => {
    const element = stage.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={'lo-tree-explorer ' + (hero ? 'lo-tree-hero' : 'lo-tree-full')} data-signal={phase}>
      <div ref={stage} className={'lo-tree-stage' + (motionAllowed ? ' is-moving' : '')}>
        {hero && <p className="lo-tree-invitation">{isFa ? 'یک سازمان زنده را کشف کنید' : 'Explore a living organization'}</p>}
        <div className="lo-tree-plane">
          <LivingScene concept={SCENE_CONCEPT} layer={sceneLayer} paused={!motionAllowed} mirror={isFa} reduced={home?.reducedMotion ?? true} poster={poster} posterAlt={t.treeAlt} priority={hero} interactive={hero} activationId={activationId} onSignalComplete={() => setPhase('arrived')} onFallback={() => { setFallback(true); setPhase('arrived'); }} />
          <div className="lo-tree-hotspots" role="group" aria-label={t.anatomyMap}>
            {LIVING_LAYERS.map((item, i) => {
              const point = TREE_POINTS[item.key];
              return <button key={item.key} ref={element => { buttons.current[i] = element; }} type="button" className={'lo-tree-node' + (active === item.key ? ' is-selected' : '') + (preview === item.key ? ' is-preview' : '')} data-layer={item.key} data-side={point.side} style={{ '--tree-x': (point.x / PLANE_W * 100).toFixed(2) + '%', '--tree-y': (point.y / PLANE_H * 100).toFixed(2) + '%' } as CSSProperties} aria-pressed={active === item.key} aria-controls={panelId} aria-label={item.title[locale]} onClick={() => send(item.key)} onPointerEnter={() => { if (hero && phase !== 'traveling') setPreview(item.key); }} onPointerLeave={() => setPreview(null)} onFocus={() => { if (hero && phase !== 'traveling') setPreview(item.key); }} onBlur={() => setPreview(null)} onKeyDown={event => {
                const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? LIVING_LAYERS.length - 1 : event.key in keys ? (i + keys[event.key] + LIVING_LAYERS.length) % LIVING_LAYERS.length : null;
                if (next !== null) { event.preventDefault(); buttons.current[next]?.focus({ preventScroll: true }); }
              }}><span className="lo-tree-point" aria-hidden="true" /><span dir={locale === 'fa' ? 'rtl' : 'ltr'}>{point[locale]}</span></button>;
            })}
          </div>
          {hero && <div className="lo-tree-ground" aria-hidden="true"><i /><i /><span /></div>}
        </div>
      </div>
      <div id={panelId} className="lo-tree-inspector" data-layer={active} role="region" aria-label={layer.title[locale]}>
        {!hero && <span className="lo-tree-index" aria-hidden="true">{new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }).format(LIVING_LAYERS.indexOf(layer) + 1)} / {new Intl.NumberFormat(locale).format(7)}</span>}
        <div className="lo-tree-detail-copy">
          <h3 key={active}>{layer.title[locale]}</h3>
          {hero ? <p className="lo-tree-hint">{summaries[active][locale]}</p> : <><p>{layer.body[locale]}</p><span className="lo-layer-status">{layer.status[locale]}</span></>}
          <div className="lo-tree-detail-actions">{hero && <button className="lo-signal-button" type="button" onClick={() => send()}><span className="lo-signal-icon" aria-hidden="true"><i /><i /><i /></span>{signalText}</button>}<Link prefetch={false} href={layer.shared ? layer.href : '/' + locale + layer.href} className="lo-text-link">{hero ? t.treeDetail : t.evidence}{layer.shared && isFa ? ' · ' + t.english : ''}</Link></div>
          {hero && <p className="lo-signal-status" role="status" aria-live="polite">{statusText}</p>}
        </div>
      </div>
      {!hero && <noscript><ol className="lo-tree-fallback">{LIVING_LAYERS.map(item => <li key={item.key}><h3>{item.title[locale]}</h3><p>{item.body[locale]}</p><a href={item.shared ? item.href : '/' + locale + item.href}>{t.evidence}</a></li>)}</ol></noscript>}
    </div>
  );
}
