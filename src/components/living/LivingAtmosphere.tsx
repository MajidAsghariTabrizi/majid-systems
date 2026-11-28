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
      <img src="/images/living-organization/tree-1280.webp" srcSet="/images/living-organization/tree-768.webp 768w, /images/living-organization/tree-1280.webp 1280w, /images/living-organization/tree-1536.webp 1536w" sizes="100vw" width="1536" height="1024" alt="" loading="lazy" />
    </picture>
    <div className="lo-mist lo-mist-back" /><div className="lo-mist lo-mist-front" /><div className="lo-image-shade" />
  </div>;
}
