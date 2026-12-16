import { localePath, type Locale } from './i18n';
import { PILOT_CTA } from './mind-pilots';
import { SERVICE_PILLARS } from './service-pillars';

/**
 * One navigation model for the whole site.
 *
 * 2026-12-16 (repositioning brief): FOUR primary destinations — What We Do | Work |
 * Insights | About — plus ONE persistent engagement CTA ("Start a conversation", which is
 * the Contact destination). The five-group model of 2026-11-30 carried 26 links; this one
 * carries the same pages behind four labels. Labels live here once, bilingual, so the
 * header, the mobile sheet and the footer can never drift apart. Quantiviq Mind stays a
 * utility (floating launcher on every page) and is listed once under Work.
 *
 * 'href' is the canonical route WITHOUT the locale prefix; primaryNav(locale) localizes it.
 * 'shared: true' marks the unlocalized builder tree (work, notes, journey, …) which the
 * localized header links to directly (no 307/308 hop).
 */
export type L<T> = { en: T; fa: T };
export type NavItem = { label: L<string>; href: string; shared?: boolean; group?: L<string> };
export type NavGroupKey = 'what-we-do' | 'work' | 'insights' | 'about';
export type NavGroup = { key: NavGroupKey; label: L<string>; href?: string; items: NavItem[] };

export const NAV_LABELS = {
  cta: { en: 'Start a conversation', fa: 'شروع گفت‌وگو' },
  demos: { en: 'Demos', fa: 'نمونه‌های تعاملی' },
} as const;

const RAW: NavGroup[] = [
  {
    key: 'what-we-do',
    label: { en: 'What We Do', fa: 'کارهایی که انجام می‌دهیم' },
    href: '/services',
    items: [
      ...SERVICE_PILLARS.map((p) => ({ label: p.name, href: p.href })),
      { label: { en: 'How we work', fa: 'روش کار ما' }, href: '/method' },
      { label: { en: 'All solutions', fa: 'همه راهکارها' }, href: '/solutions' },
      { label: { en: 'Find the right approach', fa: 'یافتن رویکرد مناسب' }, href: '/solutions/find' },
    ],
  },
  {
    key: 'work',
    label: { en: 'Work', fa: 'نمونه‌کارها' },
    href: '/proof',
    items: [
      { label: { en: 'All work', fa: 'همه کارها' }, href: '/proof' },
      { label: { en: 'Built systems', fa: 'سیستم‌های ساخته‌شده' }, href: '/work', shared: true },
      { label: { en: 'Engineering & repositories', fa: 'مهندسی و مخازن کد' }, href: '/engineering', shared: true },
      { label: { en: 'Open source', fa: 'متن‌باز' }, href: '/open-source', shared: true },
      { label: { en: 'Architecture', fa: 'معماری' }, href: '/system' },
      { label: { en: 'Living Organization simulator', fa: 'شبیه‌ساز سازمان زنده' }, href: '/explore', group: NAV_LABELS.demos },
      { label: PILOT_CTA, href: '/mind', group: NAV_LABELS.demos },
      { label: { en: 'Laboratory', fa: 'آزمایشگاه' }, href: '/lab', group: NAV_LABELS.demos },
    ],
  },
  {
    key: 'insights',
    label: { en: 'Insights', fa: 'تحلیل‌ها' },
    href: '/insights',
    items: [
      { label: { en: 'All articles', fa: 'همه مقاله‌ها' }, href: '/insights' },
      { label: { en: 'Field notes', fa: 'یادداشت‌ها' }, href: '/notes', shared: true },
      { label: { en: 'Book library', fa: 'کتابخانه' }, href: '/insights/books' },
      { label: { en: 'Ask Quantiviq Mind', fa: 'از دستیار هوشمند بپرسید' }, href: '/mind#mind-chat' },
    ],
  },
  {
    key: 'about',
    label: { en: 'About', fa: 'درباره' },
    href: '/about',
    items: [
      { label: { en: 'About Quantiviq', fa: 'درباره کوانتی‌ویک' }, href: '/about' },
      { label: { en: 'Founder', fa: 'بنیان‌گذار' }, href: '/leadership' },
      { label: { en: 'Builder profile', fa: 'پروفایل سازنده' }, href: '/profile', shared: true },
      { label: { en: 'Résumé', fa: 'رزومه' }, href: '/resume', shared: true },
      { label: { en: 'Journey', fa: 'سفر' }, href: '/journey', shared: true },
      { label: { en: 'Contact', fa: 'تماس' }, href: '/contact' },
    ],
  },
];

export const PRIMARY_GROUPS: NavGroupKey[] = ['what-we-do', 'work', 'insights', 'about'];

export type LocalizedNavItem = { label: string; href: string; shared?: boolean; group?: string };
export type LocalizedNavGroup = { key: NavGroupKey; label: string; href?: string; items: LocalizedNavItem[] };

/** Localize the model for one locale. */
export function primaryNav(locale: Locale): LocalizedNavGroup[] {
  return RAW.filter((g) => PRIMARY_GROUPS.includes(g.key)).map((g) => ({
    key: g.key,
    label: g.label[locale],
    href: g.href ? localePath(locale, g.href) : undefined,
    items: g.items.map((it) => ({
      label: it.label[locale],
      href: it.shared ? it.href : localePath(locale, it.href),
      shared: it.shared,
      group: it.group ? it.group[locale] : undefined,
    })),
  }));
}

/** Routes (without locale prefix) that each group owns — used for the active state. */
export const GROUP_MATCH: Record<NavGroupKey, string[]> = {
  'what-we-do': ['/services', '/solutions', '/method'],
  work: ['/proof', '/work', '/lab', '/explore', '/system', '/engineering', '/open-source', '/mind'],
  insights: ['/insights', '/notes'],
  about: ['/about', '/leadership', '/journey', '/profile', '/resume', '/contact'],
};

function bare(pathname: string): string {
  return (pathname || '/').replace(/^\/(en|fa)(?=\/|$)/, '') || '/';
}

/** A hub link is active only on its exact path (query strings ignored). */
export function isActivePath(pathname: string, href: string): boolean {
  return bare(pathname) === bare(href.split('?')[0]);
}

/** The primary group a route belongs to, or null on the homepage. */
export function activeGroup(pathname: string): NavGroupKey | null {
  const b = bare(pathname);
  for (const key of PRIMARY_GROUPS) {
    if (GROUP_MATCH[key].some((p) => b === p || b.startsWith(p + '/'))) return key;
  }
  return null;
}
