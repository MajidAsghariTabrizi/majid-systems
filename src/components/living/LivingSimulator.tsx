'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { primaryNav } from '@/content/nav';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { Locale } from '@/content/i18n';
import { livingContent } from '@/content/living-organization';

// The existing complete demonstration is loaded only after a visitor asks.
// It retains role lenses, four scenarios, source drawers, gates and transcript.
const ExploreExperience = dynamic(() => import('@/components/explore/ExploreExperience'), {
  ssr: false,
  loading: () => <div className="lo-demo-loading" role="status"><span className="lo-loading-ring" aria-hidden="true" /><p>Quantiviq</p></div>,
});

const finderLabelOf = (locale: 'en' | 'fa') => primaryNav(locale)[0].items.find((i) => i.href.endsWith('/solutions/find'))!.label;

export function LivingSimulator({ locale, hero = false }: { locale: Locale; hero?: boolean }) {
  const t = livingContent(locale);
  const finderLabel = finderLabelOf(locale);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const opener = buttonRef.current;
    document.documentElement.classList.add('lo-demo-open');
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('.lo-demo-close')?.focus();
    return () => {
      dialog.close();
      document.documentElement.classList.remove('lo-demo-open');
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      else opener?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <div className="lo-experience-actions">
        {hero && <Link prefetch={false} href={`/${locale}/solutions/find`} className="lo-button lo-button-primary">{finderLabel}</Link>}
        <a ref={buttonRef} href={`/${locale}/explore#simulator`} className={"lo-button " + (hero ? "lo-button-secondary" : "lo-button-primary")} aria-haspopup="dialog" onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); setOpen(true);
        }}>{hero ? t.primary : t.experienceOpen}</a>
        {hero ? null : <Link prefetch={false} href={`/${locale}/explore#simulator`} className="lo-text-link">{t.experienceRoute}</Link>}
      </div>
      {open && createPortal(
        <dialog ref={dialogRef} className="lo-dialog" dir={locale === 'fa' ? 'rtl' : 'ltr'} lang={locale} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); setOpen(false); }}>
          <header className="lo-demo-header"><div><h2 id={titleId}>{t.demoTitle}</h2><p>{t.demoNote}</p></div><button className="lo-demo-close" type="button" onClick={() => setOpen(false)}>{t.close}<span aria-hidden="true">×</span></button></header>
          <div className="lo-demo-scroll"><ExploreExperience locale={locale} embedded /></div>
        </dialog>, document.body,
      )}
    </>
  );
}
