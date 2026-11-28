'use client';

import { useEffect, useRef, useState } from 'react';
import { livingContent } from '@/content/living-organization';
import type { Locale } from '@/content/i18n';

/** Static art first. CSS atmosphere sleeps offscreen; parallax only follows
 * deliberate fine-pointer movement, with at most one queued frame. */
export function LivingAtmosphere({ locale, priority = false }: { locale: Locale; priority?: boolean }) {
  const t = livingContent(locale);
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [resting, setResting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') { setResting(true); return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(pointer: fine)');
    let visible = true;
    let frame = 0;
    const update = () => setResting(paused || reduced.matches || document.hidden || !visible);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(element);
    const move = (event: PointerEvent) => {
      if (paused || reduced.matches || !fine.matches || !visible || document.hidden || frame) return;
      const x = (event.clientX / window.innerWidth - .5) * 9;
      const y = (event.clientY / window.innerHeight - .5) * 6;
      frame = requestAnimationFrame(() => {
        element.style.setProperty('--lo-drift-x', `${x}px`);
        element.style.setProperty('--lo-drift-y', `${y}px`);
        frame = 0;
      });
    };
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pointermove', move, { passive: true });
    update();
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pointermove', move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [paused]);

  return (
    <>
      <div ref={ref} className={`lo-atmosphere${resting ? ' is-resting' : ''}${priority ? '' : ' lo-atmosphere-closing'}`} aria-hidden={!priority || undefined}>
        <picture className="lo-landscape">
          <source media="(max-width: 760px)" srcSet="/images/living-organization/tree-mobile-480.webp 480w, /images/living-organization/tree-mobile-768.webp 768w" sizes="100vw" />
          {/* The picture provides independently cropped, pre-encoded mobile art. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/living-organization/tree-1536.webp" srcSet="/images/living-organization/tree-768.webp 768w, /images/living-organization/tree-1280.webp 1280w, /images/living-organization/tree-1536.webp 1536w" sizes="100vw" width="1536" height="1024" alt={priority ? t.treeAlt : ''} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />
        </picture>
        <div className="lo-mist lo-mist-back" />
        <div className="lo-mist lo-mist-front" />
        <svg className="lo-sap" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M580 918C820 886 1020 906 1084 742C1138 604 1110 466 1145 360C1166 302 1231 245 1290 176" />
          <path d="M1084 742C1096 593 1007 477 910 354C850 294 737 269 626 248" />
        </svg>
        <div className="lo-image-shade" />
      </div>
      {priority && <button className="lo-motion-toggle" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}><span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>{paused ? t.resume : t.pause}</button>}
    </>
  );
}
