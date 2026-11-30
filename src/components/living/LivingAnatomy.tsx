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

  useEffect(() => {
    const element = stage.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={'lo-tree-explorer ' + (hero ? 'lo-tree-hero' : 'lo-tree-full')}>
      <div ref={stage} className={'lo-tree-stage' + (motionAllowed ? ' is-moving' : '')}>
        <div className="lo-tree-plane">
          <LivingScene concept={SCENE_CONCEPT} layer={active} paused={!motionAllowed} mirror={locale === 'fa'} reduced={home?.reducedMotion ?? true} poster={poster} posterAlt={t.treeAlt} priority={hero} />
          <div className="lo-tree-hotspots" role="group" aria-label={t.anatomyMap}>
            {LIVING_LAYERS.map((item, i) => {
              const point = TREE_POINTS[item.key];
              return <button key={item.key} ref={element => { buttons.current[i] = element; }} type="button" className={'lo-tree-node' + (active === item.key ? ' is-selected' : '')} data-layer={item.key} data-side={point.side} style={{ '--tree-x': (point.x / PLANE_W * 100).toFixed(2) + '%', '--tree-y': (point.y / PLANE_H * 100).toFixed(2) + '%' } as CSSProperties} aria-pressed={active === item.key} aria-controls={panelId} aria-label={item.title[locale]} onClick={() => select(item.key)} onKeyDown={event => {
                const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? LIVING_LAYERS.length - 1 : event.key in keys ? (i + keys[event.key] + LIVING_LAYERS.length) % LIVING_LAYERS.length : null;
                if (next !== null) { event.preventDefault(); buttons.current[next]?.focus({ preventScroll: true }); }
              }}><span className="lo-tree-point" aria-hidden="true" /><span dir={locale === 'fa' ? 'rtl' : 'ltr'}>{point[locale]}</span></button>;
            })}
          </div>
        </div>
      </div>
      <div id={panelId} className="lo-tree-inspector" data-layer={active} role="region" aria-label={layer.title[locale]}>
        <span className="lo-tree-index" aria-hidden="true">{new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }).format(LIVING_LAYERS.indexOf(layer) + 1)} / {new Intl.NumberFormat(locale).format(7)}</span>
        <div>
          <h3>{layer.title[locale]}</h3>
          {hero ? <p className="lo-tree-hint">{summaries[active][locale]}</p> : <><p>{layer.body[locale]}</p><span className="lo-layer-status">{layer.status[locale]}</span></>}
          <Link prefetch={false} href={hero ? '/' + locale + '/system' : layer.shared ? layer.href : '/' + locale + layer.href} className="lo-text-link">{hero ? t.treeDetail : t.evidence}{!hero && layer.shared && locale === 'fa' ? ' · ' + t.english : ''}<span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      {!hero && <noscript><ol className="lo-tree-fallback">{LIVING_LAYERS.map(item => <li key={item.key}><h3>{item.title[locale]}</h3><p>{item.body[locale]}</p><a href={item.shared ? item.href : '/' + locale + item.href}>{t.evidence}</a></li>)}</ol></noscript>}
    </div>
  );
}
