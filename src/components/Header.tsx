'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { BRAND } from '@/content/shared';
import { PILOT_CTA } from '@/content/mind-pilots';
import { primaryNav, isActivePath, activeGroup, type LocalizedNavItem, type LocalizedNavGroup } from '@/content/nav';
import { dict, localePath, type Locale } from '@/content/i18n';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';

type NavItem = LocalizedNavItem & { sharedEn?: boolean };
type NavGroup = LocalizedNavGroup;

/**
 * SiteHeader (2026-10-29 redesign)
 *
 * Desktop: brand + four primary destinations (What We Do, Work, Insights,
 * About) + locale control + ONE CTA. Model: src/content/nav.ts (2026-12-16). Groups with items open
 * accessible dropdown menus; plain groups link directly. Keyboard:
 * Enter/Space/ArrowDown open, ArrowUp/Down move, Escape closes and
 * restores focus, click-outside closes. Current page is marked with
 * aria-current and reflected on the owning group.
 *
 * Mobile (<1024px): a dialog sheet (role=dialog, aria-modal) opened from a
 * labeled Menu button - grouped destinations, visible close, focus
 * containment, Escape, focus return. No hidden horizontal strip.
 */
export function Header({ locale }: { locale?: Locale }) {
  const pathname = usePathname();
  const t = dict(locale ?? 'en');
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);

  const lp = (p: string) => (locale ? localePath(locale, p) : p);
  const isActive = (href: string) => isActivePath(pathname ?? '/', href);

  // One navigation model for every layout: the shared builder tree uses the same four
  // groups, with localized hrefs (it is an English-only tree).
  const groups: NavGroup[] = primaryNav(locale ?? 'en');

  const groupActive = (g: NavGroup) =>
    g.href ? isActive(g.href) : activeGroup(pathname ?? '/') === g.key;

  useEffect(() => {
    if (!openKey) return;
    const onDoc = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpenKey(null);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [openKey]);

  useEffect(() => {
    setOpenKey(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    document.documentElement.classList.add('sheet-open');
    const prevFocused = document.activeElement as HTMLElement | null;
    const returnTarget = menuBtnRef.current;
    sheet.showModal();
    sheet.querySelector<HTMLElement>('button, a')?.focus();
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onViewport = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener('change', onViewport);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMobileOpen(false); return; }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const f = [...sheetRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('sheet-open');
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onViewport);
      sheet.close();
      if (prevFocused?.isConnected) prevFocused.focus({ preventScroll: true });
      else if (returnTarget?.isConnected) returnTarget.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  const desktopGroups: NavGroup[] = groups;

  const openMenu = (key: string) => {
    setOpenKey(key);
    requestAnimationFrame(() => {
      const menu = barRef.current?.querySelector('[data-menu="' + key + '"]');
      (menu?.querySelector('a') as HTMLElement | null)?.focus();
    });
  };

  const onGroupKey = (e: React.KeyboardEvent, g: NavGroup) => {
    if (!g.items) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMenu(g.key); }
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpenKey(g.key);
      requestAnimationFrame(() => {
        const links = barRef.current?.querySelectorAll<HTMLElement>('[data-menu="' + g.key + '"] a');
        links?.[links.length - 1]?.focus();
      });
    }
    else if (e.key === 'Escape' && openKey === g.key) setOpenKey(null);
  };

  const onMenuKey = (e: React.KeyboardEvent, key: string) => {
    const menu = e.currentTarget as HTMLElement;
    const items = [...menu.querySelectorAll<HTMLElement>('a')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    else if (e.key === 'Escape') {
      setOpenKey(null);
      const grp = barRef.current?.querySelector('[data-group="' + key + '"]');
      (grp?.querySelector('button') as HTMLElement | null)?.focus();
    } else if (e.key === 'Tab') {
      const group = barRef.current?.querySelector('[data-group="' + key + '"]');
      const trigger = group?.querySelector<HTMLButtonElement>('button');
      const controls = [...(barRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]
        .filter((element) => element.offsetParent !== null && !menu.contains(element));
      const triggerIndex = trigger ? controls.indexOf(trigger) : -1;
      const next = e.shiftKey ? trigger : controls[triggerIndex + 1];
      if (next) { e.preventDefault(); next.focus(); }
      setOpenKey(null);
    }
  };

  const closeAll = () => { setOpenKey(null); setMobileOpen(false); };

  return (
    <>
    <header className={`site-header ${locale ? 'site-header-locale' : 'site-header-root'}`}>
      <div className="site-header-inner" ref={barRef}>
        <Link href={locale ? localePath(locale) : '/en'} className="brand" aria-label={locale === 'fa' ? 'خانه کوانتی‌ویک' : 'Quantiviq home'} onClick={closeAll}>
          <svg className="brand-mark" aria-hidden="true" focusable="false" viewBox="0 0 32 32" width="22" height="22">
            <rect width="32" height="32" rx="7" fill="#542b3a" />
            <rect x="5" y="5" width="22" height="22" rx="3" fill="none" stroke="#e7c5a6" strokeWidth="1.2" />
            <path d="M11 11h10v10H11zm7 7 6 6" fill="none" stroke="#faf3e8" strokeWidth="2" />
          </svg>
          <span className="brand-word">{BRAND.wordmark}</span>
        </Link>

        <nav className="nv-bar" aria-label={locale === 'fa' ? 'راهبری اصلی کوانتی‌ویک' : 'Primary - Quantiviq'}>
          {desktopGroups.map((g) =>
            g.items ? (
              <div key={g.key} className="nv-group" data-group={g.key}>
                <button
                  type="button"
                  className={'nv-btn' + (groupActive(g) ? ' is-here' : '') + (openKey === g.key ? ' is-open' : '')}
                  aria-expanded={openKey === g.key}
                  aria-haspopup="true"
                  aria-controls={openKey === g.key ? `nav-menu-${g.key}` : undefined}
                  onClick={() => (openKey === g.key ? setOpenKey(null) : openMenu(g.key))}
                  onKeyDown={(e) => onGroupKey(e, g)}
                >
                  {g.label}
                  <span className="nv-caret" aria-hidden>&#9662;</span>
                </button>
                {openKey === g.key && (
                  <div id={`nav-menu-${g.key}`} className="nv-menu" data-menu={g.key} role="menu" aria-label={g.label} onKeyDown={(e) => onMenuKey(e, g.key)}>
                    {g.items.map((it, idx) => (
                      <Fragment key={it.href}>
                      {it.group && g.items[idx - 1]?.group !== it.group ? <p className="nv-group-label">{it.group}</p> : null}
                      <Link
                        href={it.href}
                        role="menuitem"
                        className={'nv-item' + (isActive(it.href) ? ' is-here' : '')}
                        aria-current={pathname === it.href ? 'page' : undefined}
                        onClick={closeAll}
                      >
                        <span>{it.label}</span>
                        {it.shared && locale === 'fa' ? <em className="nv-en" aria-label="محتوا به زبان انگلیسی">EN</em> : null}
                      </Link>
                      </Fragment>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={g.key} href={g.href as string} className={'nv-link' + (groupActive(g) ? ' is-here' : '')} aria-current={pathname === g.href ? 'page' : undefined} onClick={closeAll}>
                {g.label}
              </Link>
            )
          )}
        </nav>

        <div className="site-header-actions">
          <LocaleSwitcher />
          <Link href={locale ? localePath(locale, '/contact') : '/en/contact'} className="btn btn-primary nav-cta">
            {t.nav2.start}
          </Link>
          <button ref={menuBtnRef} type="button" className="nv-burger" aria-expanded={mobileOpen} aria-haspopup="dialog" aria-controls={mobileOpen ? 'site-mobile-menu' : undefined} onClick={() => { setOpenKey(null); setMobileOpen((v) => !v); }}>
            <span className="nv-burger-label">{t.nav2.menu}</span>
            <span className="nv-burger-icon" aria-hidden />
          </button>
        </div>
      </div>

    </header>

      {mobileOpen && createPortal(
        <dialog id="site-mobile-menu" ref={sheetRef} className="nv-sheet" dir={locale === 'fa' ? 'rtl' : 'ltr'} aria-label={t.nav2.menu} aria-modal="true" onCancel={(e) => { e.preventDefault(); closeAll(); }}>
          <div className="nv-sheet-head">
            <Link href={locale ? localePath(locale) : '/en'} className="brand" onClick={closeAll} aria-label={locale === 'fa' ? 'خانه کوانتی‌ویک' : 'Quantiviq home'}><span className="brand-mark" aria-hidden /><span className="brand-word">{BRAND.wordmark}</span></Link>
            <button type="button" className="nv-sheet-close" onClick={closeAll}>{t.nav2.close}<span aria-hidden> ×</span></button>
          </div>
          <div className="nv-sheet-body">
            {locale && <div className="nv-sheet-start">
              <p className="nv-sheet-kicker">{locale === 'fa' ? 'از اینجا شروع کنید' : 'Start here'}</p>
              <h2>{locale === 'fa' ? 'دوست دارید چه کاری انجام دهید؟' : 'What would you like to do?'}</h2>
              <div className="nv-sheet-shortcuts">
                <Link href={lp('/solutions/find')} onClick={closeAll}><span>{locale === 'fa' ? 'راهکار مناسب را پیدا کنید' : 'Find the right solution'}</span><small>{locale === 'fa' ? 'از مسئله واقعی تیم شروع کنید' : 'Start with your team’s bottleneck'}</small><b aria-hidden>↗</b></Link>
                <Link href={lp('/mind')} onClick={closeAll}><span>{PILOT_CTA[locale]}</span><small>{locale === 'fa' ? 'یک فرایند را انتخاب کنید و طرح بگیرید' : 'Pick a workflow and get a starting plan'}</small><b aria-hidden>↗</b></Link>
              </div>
            </div>}
            <nav className="nv-sheet-nav" aria-label={locale === 'fa' ? 'همه بخش‌های سایت' : 'Explore the site'}>
            {groups.map((g) => (
              <section key={g.key} className="nv-sheet-group">
                {g.href ? (
                  <Link href={g.href} className={'nv-sheet-link' + (groupActive(g) ? ' is-here' : '')} aria-current={pathname === g.href ? 'page' : undefined} onClick={closeAll}>{g.label}</Link>
                ) : (
                  <h3 className="nv-sheet-h">{g.label}</h3>
                )}
                {g.href && g.items.length > 0 && (
                  <details className="nv-sheet-more">
                    <summary>{locale === 'fa' ? 'بیشتر' : 'More'}</summary>
                      <ul>
                        {(g.items ?? []).map((it) => (
                          <li key={it.href}>
                            <Link href={it.href} className={'nv-sheet-item' + (isActive(it.href) ? ' is-here' : '')} aria-current={pathname === it.href ? 'page' : undefined} onClick={closeAll}>
                              {it.label}
                              {it.shared && locale === 'fa' ? <em className="nv-en" aria-label="محتوا به زبان انگلیسی">EN</em> : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                  </details>
                )}
                {!g.href && (
                    <ul>
                      {(g.items ?? []).map((it) => (
                        <li key={it.href}>
                          <Link href={it.href} className={'nv-sheet-item' + (isActive(it.href) ? ' is-here' : '')} aria-current={pathname === it.href ? 'page' : undefined} onClick={closeAll}>
                            {it.label}
                            {it.shared && locale === 'fa' ? <em className="nv-en" aria-label="محتوا به زبان انگلیسی">EN</em> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                )}
              </section>
            ))}
            </nav>
            <Link href={locale ? localePath(locale, '/contact') : '/en/contact'} className="btn btn-primary nv-sheet-cta" onClick={closeAll}>
              {t.nav2.start}
            </Link>
            <p className="nv-sheet-note">{locale === 'fa' ? 'یک فرایند، پرسش یا مسئله را مطرح کنید؛ نقطه شروع را با هم روشن می‌کنیم.' : 'Bring a workflow, a question or a bottleneck. We’ll work out a useful first step.'}</p>
          </div>
        </dialog>, document.body
      )}
    </>
  );
}
