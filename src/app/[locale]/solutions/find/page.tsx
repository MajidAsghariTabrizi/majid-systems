import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isLocale, LOCALES } from '@/content/i18n';
import { socialMeta } from '@/lib/social';
import { SolutionFinder } from '@/components/solutions/SolutionFinder';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const l = params.locale === 'fa' ? 'fa' : 'en';
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://quantiviq.xyz';
  return {
    title: l === 'fa' ? 'راهکار خود را پیدا کنید' : 'Find Your Solution',
    description: l === 'fa'
      ? 'چهار پرسش کوتاه، بدون ثبت‌نام — راهکار مناسب کسب‌وکار خود را پیدا کنید.'
      : 'Four short questions, no sign-in — find the solution that fits your business.',
    alternates: {
      canonical: `${base}/${params.locale}/solutions/find`,
      languages: { en: `${base}/en/solutions/find`, fa: `${base}/fa/solutions/find` },
    },
    ...socialMeta({
      title: l === 'fa' ? 'راهکار خود را پیدا کنید — راهکارهای کوانتی‌ویک' : 'Find Your Solution — Quantiviq Solutions',
      description: l === 'fa' ? 'چهار پرسش کوتاه، بدون ثبت‌نام — راهکار مناسب کسب‌وکار خود را پیدا کنید.' : 'Four short questions, no sign-in — find the solution that fits your business.',
      path: `/${params.locale}/solutions/find`,
      locale: l,
      languages: { en: `${base}/en/solutions/find`, fa: `${base}/fa/solutions/find` },
    }),
    robots: { index: false, follow: true },
  };
}

export default async function FindPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return (
    <div>
      <SolutionFinder locale={params.locale as 'en' | 'fa'} />
    </div>
  );
}
