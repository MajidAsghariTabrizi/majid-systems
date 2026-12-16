'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

/**
 * Branded 404 inside the locale shell. Reached by every unknown /en|/fa path through the
 * [locale]/[...rest] catch-all, and by bare unknown paths the middleware rewrites inward.
 *
 * The locale comes from the matched route's params, NOT from the address bar: for a rewritten
 * bare path (/old-page -> /fa/old-page internally) the address bar has no locale segment, and
 * reading it showed an English heading inside a right-to-left Persian page (2026-12-16).
 */
export default function LocaleNotFound() {
  const params = useParams<{ locale?: string }>();
  const fa = params?.locale === 'fa';
  return (
    <section className="q-hero" style={{ minHeight: '60vh' }}>
      <div className="container-narrow" style={{ textAlign: 'center' }}>
        <span className="eyebrow sig">404</span>
        <h1 className="q-display">{fa ? 'این صفحه پیدا نشد.' : 'Not found.'}</h1>
        <p className="q-hero-body">{fa ? 'ممکن است نشانی تغییر کرده باشد یا صفحه دیگر در دسترس نباشد.' : 'The page you are looking for does not exist — or has moved.'}</p>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link href={fa ? '/fa' : '/en'} className="btn btn-primary">{fa ? 'بازگشت به صفحه اصلی ←' : 'Back to the home page →'}</Link>
          <Link href={fa ? '/fa/services' : '/en/services'} className="btn">{fa ? 'کارهایی که انجام می‌دهیم' : 'What we do'}</Link>
        </div>
      </div>
    </section>
  );
}
