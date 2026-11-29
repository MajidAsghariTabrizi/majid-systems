'use client';

import { useEffect, useRef, useState } from 'react';
import { useLivingHome } from './LivingHome';
import type { Locale } from '@/content/i18n';

/** Decorative closing scene. Shared page motion policy; no global pointer loop. */
export function LivingAtmosphere({ locale }: { locale: Locale }) {
  const home = useLivingHome();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`lo-atmosphere${visible && home?.motionAllowed ? '' : ' is-resting'}`} aria-hidden="true" lang={locale}>
    <picture className="lo-landscape">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/scene/strata-poster-600.webp" srcSet="/scene/strata-poster-600.webp 600w, /scene/strata-poster-1200.webp 1200w" sizes="100vw" width="1200" height="1600" alt="" loading="lazy" />
    </picture>
    <div className="lo-mist lo-mist-back" /><div className="lo-mist lo-mist-front" /><div className="lo-image-shade" />
  </div>;
}
