import type { Locale } from './i18n';

type Pilot = {
  label: string;
  start: string;
  measure: string;
  approval: string;
  question: string;
};

export type PilotId = 'support' | 'sales' | 'reporting';
export const PILOT_IDS: readonly PilotId[] = ['support', 'sales', 'reporting'];
export const PILOT_CTA = { en: 'Get an AI pilot plan', fa: 'طرح پایلوت هوش مصنوعی بگیرید' } as const;

export const MIND_PILOTS: Record<Locale, Record<PilotId, Pilot>> = {
  en: {
    support: {
      label: 'Customer support',
      start: 'Pick one frequent request, such as checking an order status. Use past tickets and approved help articles to trial a draft response.',
      measure: 'On the same set of tickets, compare median time to an approved reply and count corrections for incorrect information.',
      approval: 'A support agent checks the facts and sends the reply. Keep refunds and account changes outside the pilot.',
      question: 'Help me adapt the customer support pilot. Start by asking what common request my team handles and where it gets stuck.',
    },
    sales: {
      label: 'Sales quotes',
      start: 'Pick one standard quote type. Replay past requests using an approved price list and stock snapshot to draft the quote.',
      measure: 'Compare median time from request to approved quote on the same cases. Count pricing and stock errors as well as turnaround.',
      approval: 'A salesperson verifies price, availability and discounts before sending. Route exceptions to the existing approver.',
      question: 'Help me adapt the sales quote pilot. Start by asking what type of quote is repeated and how pricing and discounts are approved.',
    },
    reporting: {
      label: 'Weekly reporting',
      start: 'Pick one recurring report. Use frozen past exports to draft a summary with each number linked back to its source.',
      measure: 'Compare median time to a report the owner accepts. Count unsupported figures and corrections on the same reporting periods.',
      approval: 'The report owner checks figures against the source before sharing. Leave source systems and distribution permissions as they are.',
      question: 'Help me adapt the weekly reporting pilot. Start by asking which report takes the most manual work and which sources supply its figures.',
    },
  },
  fa: {
    support: {
      label: 'پشتیبانی مشتری',
      start: 'یک درخواست پرتکرار مثل پیگیری سفارش را انتخاب کنید. با تیکت‌های قبلی و راهنماهای تأییدشده، تهیه پیش‌نویس پاسخ را امتحان کنید.',
      measure: 'روی همان تیکت‌ها، میانه زمان رسیدن به پاسخ تأییدشده و تعداد اصلاحات ناشی از اطلاعات نادرست را مقایسه کنید.',
      approval: 'کارشناس پشتیبانی اطلاعات را بررسی و پاسخ را ارسال می‌کند. بازپرداخت و تغییر حساب را از این آزمون کنار بگذارید.',
      question: 'برای تطبیق پایلوت پشتیبانی با کار تیمم کمک کن. ابتدا بپرس کدام درخواست پرتکرار است و پاسخ‌گویی کجا کند می‌شود.',
    },
    sales: {
      label: 'پیش‌فاکتور فروش',
      start: 'یک نوع پیش‌فاکتور پرتکرار انتخاب کنید. درخواست‌های قبلی را با فهرست قیمت تأییدشده و موجودی ثبت‌شده دوباره بررسی کنید و پیش‌نویس بسازید.',
      measure: 'روی همان درخواست‌ها، میانه زمان از استعلام تا پیش‌فاکتور تأییدشده و تعداد خطاهای قیمت و موجودی را مقایسه کنید.',
      approval: 'کارشناس فروش پیش از ارسال، قیمت، موجودی و تخفیف را بررسی می‌کند. موارد استثنا به مسئول فعلی ارجاع داده می‌شوند.',
      question: 'برای تطبیق پایلوت پیش‌فاکتور با کار تیمم کمک کن. ابتدا بپرس کدام نوع پیش‌فاکتور پرتکرار است و قیمت و تخفیف را چه کسی تأیید می‌کند.',
    },
    reporting: {
      label: 'گزارش هفتگی',
      start: 'یک گزارش دوره‌ای را انتخاب کنید. با خروجی‌های ثبت‌شده قبلی، خلاصه‌ای تهیه کنید که برای هر عدد به منبع آن ارجاع دهد.',
      measure: 'روی دوره‌های یکسان، میانه زمان تا تأیید گزارش و تعداد اعداد بدون پشتوانه یا نیازمند اصلاح را مقایسه کنید.',
      approval: 'مسئول گزارش پیش از انتشار، اعداد را با منبع تطبیق می‌دهد. دسترسی به داده و مجوز انتشار طبق روال فعلی باقی می‌ماند.',
      question: 'برای تطبیق پایلوت گزارش هفتگی با تیمم کمک کن. ابتدا بپرس کدام گزارش بیشترین کار دستی را دارد و اعدادش از کجا می‌آیند.',
    },
  },
};

export const PILOT_SOURCES = [
  { path: '/method', en: 'How to run the pilot', fa: 'روش اجرای پایلوت' },
  { path: '/insights/measuring-ai-value-beyond-productivity', en: 'How to measure the result', fa: 'روش سنجش نتیجه' },
] as const;
