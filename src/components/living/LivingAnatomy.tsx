'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { LIVING_LAYERS, livingContent, type LivingLayerKey } from '@/content/living-organization';
import type { Locale } from '@/content/i18n';
import { useLivingHome } from './LivingHome';

// Points are registered to the original 1536×1024 artwork. The portrait crop
// is exactly original x=780…1463; photograph, paths and buttons share a plane.
export const TREE_POINTS: Record<LivingLayerKey, { x: number; y: number; side: 'start' | 'end'; en: string; fa: string }> = {
  design: { x: 830, y: 220, side: 'start', en: 'Design', fa: 'طراحی' },
  workflows: { x: 1300, y: 240, side: 'end', en: 'Workflows', fa: 'فرایندها' },
  runtime: { x: 1130, y: 600, side: 'end', en: 'Agents', fa: 'عامل‌ها' },
  router: { x: 1000, y: 420, side: 'start', en: 'Models', fa: 'مدل‌ها' },
  brain: { x: 880, y: 850, side: 'start', en: 'Memory', fa: 'حافظه' },
  tools: { x: 1330, y: 470, side: 'end', en: 'Tools', fa: 'ابزارها' },
  learning: { x: 1090, y: 120, side: 'start', en: 'Learning', fa: 'یادگیری' },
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
  const panelId = `${uid}-detail`;
  const t = livingContent(locale);
  const layer = LIVING_LAYERS.find(item => item.key === active)!;

  useEffect(() => {
    const element = stage.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`lo-tree-explorer ${hero ? 'lo-tree-hero' : 'lo-tree-full'}`}>
      <div ref={stage} className={`lo-tree-stage${visible && home?.motionAllowed ? ' is-moving' : ''}`}>
        <div className="lo-tree-plane">
          <picture className="lo-tree-photo">
            <source media="(max-width: 1000px)" srcSet="/images/living-organization/tree-mobile-480.webp 480w, /images/living-organization/tree-mobile-768.webp 768w" sizes="(max-width: 500px) 100vw, 500px" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/living-organization/tree-1280.webp" srcSet="/images/living-organization/tree-768.webp 768w, /images/living-organization/tree-1280.webp 1280w, /images/living-organization/tree-1536.webp 1536w" sizes={hero ? '(max-width: 1000px) 100vw, 75vw' : '(max-width: 1000px) 100vw, 55vw'} width="1536" height="1024" alt={t.treeAlt} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} />
          </picture>
          <svg className="lo-tree-paths" viewBox="0 0 1536 1024" aria-hidden="true">
            <path className="lo-tree-vein" d="M880 850C980 822 1110 750 1130 600S1095 301 1090 120M1130 600C1100 489 1034 451 1000 420C938 349 865 291 830 220M1130 600C1189 499 1252 330 1300 240M1130 600C1198 563 1262 517 1330 470" />
            <path className="lo-tree-pulse" d={`M880 850Q1110 780 1130 600Q1130 400 ${TREE_POINTS[active].x} ${TREE_POINTS[active].y}`} />
          </svg>
          <div className="lo-tree-hotspots" role="group" aria-label={t.anatomyMap}>
            {LIVING_LAYERS.map((item, i) => {
              const point = TREE_POINTS[item.key];
              return <button key={item.key} ref={element => { buttons.current[i] = element; }} type="button" className={`lo-tree-node${active === item.key ? ' is-selected' : ''}`} data-layer={item.key} data-side={point.side} style={{ '--tree-x': `${point.x / 1536 * 100}%`, '--tree-mobile-x': `${(point.x - 780) / 683 * 100}%`, '--tree-y': `${point.y / 1024 * 100}%` } as CSSProperties} aria-pressed={active === item.key} aria-controls={panelId} aria-label={item.title[locale]} onClick={() => select(item.key)} onKeyDown={event => {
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
          <Link prefetch={false} href={hero ? '#anatomy' : layer.shared ? layer.href : `/${locale}${layer.href}`} className="lo-text-link">{hero ? t.treeDetail : t.evidence}{!hero && layer.shared && locale === 'fa' ? ` · ${t.english}` : ''}<span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      {!hero && <noscript><ol className="lo-tree-fallback">{LIVING_LAYERS.map(item => <li key={item.key}><h3>{item.title[locale]}</h3><p>{item.body[locale]}</p><a href={item.shared ? item.href : `/${locale}${item.href}`}>{t.evidence}</a></li>)}</ol></noscript>}
    </div>
  );
}
