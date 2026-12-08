import { localePath, type Locale } from './i18n';
import { CATEGORIES } from './solutions/index';
import { PILOT_CTA } from './mind-pilots';

/**
 * One navigation model for the whole site (2026-11-30 information-architecture refactor).
 *
 * Five primary groups — Solutions | Approach | Evidence | Knowledge | About — are the ONLY
 * primary navigation on every public layout (localized, shared builder tree and the homepage).
 * Labels live here once, bilingual, so the header, the mobile sheet and the footer can never
 * drift apart again. Quantiviq Mind stays a utility (floating launcher on every page) and is
 * listed once under Knowledge. The single persistent engagement CTA is "Start a conversation".
 *
 * 'href' is the canonical route WITHOUT the locale prefix; primaryNav(locale) localizes it.
 * 'shared: true' marks the unlocalized builder tree (work, notes, journey, …) which the
 * localized header links to directly (no 307/308 hop).
 */
export type L<T> = { en: T; fa: T };
export type NavItem = { label: L<string>; href: string; shared?: boolean; group?: L<string> };
export type NavGroupKey = 'solutions' | 'approach' | 'evidence' | 'knowledge' | 'about';
export type NavGroup = { key: NavGroupKey; label: L<string>; href?: string; items: NavItem[] };

export const NAV_LABELS = {
  cta: { en: 'Start a conversation', fa: 'شروع گفت‌وگو' },
  byArea: { en: 'By business area', fa: 'بر اساس حوزه کسب‌وکار' },
} as const;

const RAW: NavGroup[] = [
  {
    key: 'solutions',
    label: { en: 'Solutions', fa: 'راهکارها' },
    items: [
      { label: { en: 'All solutions', fa: 'همه راهکارها' }, href: '/solutions' },
      { label: { en: 'Find your solution', fa: 'راهکار خود را پیدا کنید' }, href: '/solutions/find' },
      { label: PILOT_CTA, href: '/mind' },
      ...CATEGORIES.map((c) => ({ label: c.label, href: '/solutions?domain=' + c.key, group: NAV_LABELS.byArea })),
    ],
  },
  {
    key: 'approach',
    label: { en: 'Approach', fa: 'رویکرد' },
    items: [
      { label: { en: 'System', fa: 'سیستم' }, href: '/system' },
      { label: { en: 'Living Organization', fa: 'سازمان زنده' }, href: '/explore' },
      { label: { en: 'Method', fa: 'روش' }, href: '/method' },
      { label: { en: 'Services', fa: 'خدمات' }, href: '/services' },
    ],
  },
  {
    key: 'evidence',
    label: { en: 'Evidence', fa: 'شواهد' },
    items: [
      { label: { en: 'Evidence overview', fa: 'مرور شواهد' }, href: '/proof' },
      { label: { en: 'Built systems', fa: 'سیستم‌های ساخته‌شده' }, href: '/work', shared: true },
      { label: { en: 'Engineering & repositories', fa: 'مهندسی و مخازن کد' }, href: '/engineering', shared: true },
      { label: { en: 'Open source', fa: 'متن‌باز' }, href: '/open-source', shared: true },
      { label: { en: 'Laboratory', fa: 'آزمایشگاه' }, href: '/lab' },
    ],
  },
  {
    key: 'knowledge',
    label: { en: 'Knowledge', fa: 'دانش' },
    items: [
      { label: { en: 'Insights', fa: 'تحلیل‌ها' }, href: '/insights' },
      { label: { en: 'Book Library', fa: 'کتابخانه' }, href: '/insights/books' },
      { label: { en: 'Field notes', fa: 'یادداشت‌ها' }, href: '/notes', shared: true },
      { label: { en: 'Ask Quantiviq Mind', fa: 'از دستیار هوشمند بپرسید' }, href: '/mind#mind-chat' },
    ],
  },
  {
    key: 'about',
    label: { en: 'About', fa: 'درباره' },
    items: [
      { label: { en: 'Founder', fa: 'بنیان‌گذار' }, href: '/about' },
      { label: { en: 'Leadership', fa: 'رهبری' }, href: '/leadership' },
      { label: { en: 'Journey', fa: 'سفر' }, href: '/journey', shared: true },
      { label: { en: 'Builder Profile', fa: 'پروفایل سازنده' }, href: '/profile', shared: true },
      { label: { en: 'Résumé', fa: 'رزومه' }, href: '/resume', shared: true },
    ],
  },
];

export const PRIMARY_GROUPS: NavGroupKey[] = ['solutions', 'approach', 'evidence', 'knowledge', 'about'];

export type LocalizedNavItem = { label: string; href: string; shared?: boolean; group?: string };
export type LocalizedNavGroup = { key: NavGroupKey; label: string; href?: string; items: LocalizedNavItem[] };

/** Localized navigation tree. Shared (unlocalized) routes are returned as-is. */
export function primaryNav(locale: Locale): LocalizedNavGroup[] {
  return RAW.map((g) => ({
    key: g.key,
    label: g.label[locale],
    href: g.href,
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
  solutions: ['/solutions'],
  approach: ['/system', '/explore', '/method', '/services'],
  evidence: ['/proof', '/lab', '/work', '/engineering', '/open-source'],
  knowledge: ['/insights', '/notes', '/mind'],
  about: ['/about', '/leadership', '/journey', '/profile', '/resume'],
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
