import type { Metadata } from 'next';
import { ExecutiveDialogue } from '@/components/exec/ExecutiveDialogue';
import { socialMeta } from '@/lib/social';

export const metadata: Metadata = {
  title: 'Executive Dialogue — Majid Asghari Tabrizi',
  description: 'An unlisted, AI-powered executive dialogue grounded in verified public material.',
  // Unlisted by design (noindex); the card still renders correctly if the link is shared.
  ...socialMeta({ title: 'Executive Dialogue — Majid Asghari Tabrizi', description: 'An unlisted, AI-powered executive dialogue grounded in verified public material.', path: '/meet-majid' }),
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noarchive: true } },
};

export default function MeetMajidPage() {
  return <ExecutiveDialogue />;
}
