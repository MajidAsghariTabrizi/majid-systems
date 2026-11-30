import Link from 'next/link';

import { SITE } from '@/content/shared';
import { dict, localePath, type Locale } from '@/content/i18n';
import { primaryNav } from '@/content/nav';
import styles from './Footer.module.css';

type FooterLink = { label: string; href: string; english?: boolean; external?: boolean };
type FooterGroup = { title: string; links: FooterLink[] };

export function Footer({ locale }: { locale?: Locale }) {
  const year = new Date().getUTCFullYear();
  const t = dict(locale ?? 'en');
  const fa = locale === 'fa';
  const lp = (path: string) => localePath(locale ?? 'en', path);
  // Footer groups mirror the five primary navigation groups (src/content/nav.ts) so the
  // header and footer always describe the same architecture. "Elsewhere" is appended.
  const groups: FooterGroup[] = [
    ...primaryNav(locale ?? 'en').map((g) => ({
      title: g.label,
      links: g.items.map((it) => ({ label: it.label, href: it.href, english: Boolean(it.shared) })),
    })),
    { title: 'Elsewhere', links: [
      { href: SITE.githubUrl, label: 'GitHub', external: true },
      { href: SITE.linkedinUrl, label: 'LinkedIn', external: true },
    ] },
  ];

  return (
    <footer className={`site-footer ${styles.footer}`}>
      <div className={`site-footer-inner ${styles.inner}`}>
        <div className={styles.identity}>
          <Link className={styles.wordmark} href={locale ? localePath(locale) : '/en'}>QUANTIVIQ</Link>
          <p className={styles.tagline}>{locale ? t.footer.tagline : `${SITE.tagline} · ${SITE.location}`}</p>
          <div className="footer-founder">
            <span className="footer-founder-name">{SITE.fullName} <span aria-hidden="true">·</span> {SITE.fullNameFa}</span>
            <span className="footer-founder-title">{locale ? t.footer.founderTitle : SITE.founderTitle}</span>
            <a href={SITE.linkedinUrl} rel="me noopener" target="_blank">LinkedIn <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <nav className={styles.navigation} aria-label={fa ? 'مسیرهای پیشنهادی و منابع سایت' : 'Next steps and site resources'}>
          {groups.map((group) => (
            <div className={styles.group} key={group.title}>
              <h2 className={styles.heading}>{group.title}</h2>
              <ul className={styles.linkList}>
                {group.links.map((item) => (
                  <li key={item.href}>
                    {item.external ? (
                      <a href={item.href} target="_blank" rel="me noopener">{item.label} <span aria-hidden="true">↗</span></a>
                    ) : (
                      <Link href={item.href}>
                        {item.label}
                        {item.english && fa ? <span className={styles.english} lang="en" dir="ltr">EN</span> : null}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              {fa && group.links.some((item) => item.english) ? <p className={styles.note}>{t.footer.englishNote}</p> : null}
            </div>
          ))}
        </nav>
        <div className={styles.bottom}>
          <span>© {year} · {SITE.domain}</span>
          <Link href={lp('/privacy')}>{t.meta.privacy.title.split(' — ')[0]}</Link>
        </div>
      </div>
    </footer>
  );
}
