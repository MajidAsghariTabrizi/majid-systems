'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Locale } from '@/content/i18n';
import { livingContent, type LivingLayerKey } from '@/content/living-organization';

type HomeState = {
  active: LivingLayerKey;
  select: (key: LivingLayerKey) => void;
  paused: boolean;
  toggle: () => void;
  motionAllowed: boolean;
  reducedMotion: boolean;
};
const HomeContext = createContext<HomeState | null>(null);
export const useLivingHome = () => useContext(HomeContext);

/** One motion policy and one selected layer for every scene on this page. */
export function LivingHome({ children }: { children: ReactNode }) {
  const [active, select] = useState<LivingLayerKey>('brain');
  const [paused, setPaused] = useState(false);
  const [available, setAvailable] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(preference.matches);
      setAvailable(!preference.matches && !document.hidden);
    };
    preference.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      preference.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const value = useMemo(() => ({ active, select, paused, toggle: () => setPaused(p => !p), motionAllowed: available && !paused, reducedMotion }), [active, paused, available, reducedMotion]);
  return <HomeContext.Provider value={value}><div className="lo-home" data-motion={value.motionAllowed ? 'running' : 'paused'}>{children}</div></HomeContext.Provider>;
}

export function LivingMotionControl({ locale }: { locale: Locale }) {
  const home = useLivingHome();
  const t = livingContent(locale);
  if (!home) return null;
  return <button className="lo-motion-toggle" type="button" aria-pressed={home.paused} onClick={home.toggle}><span aria-hidden="true">{home.paused ? '▷' : 'Ⅱ'}</span>{home.paused ? t.resume : t.pause}</button>;
}
