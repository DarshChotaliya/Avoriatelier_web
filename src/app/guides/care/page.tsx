import type { Metadata } from 'next';
import { GuideView } from '@/components/GuideView';
import { getLocalSite } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Jewellery care guide', description: 'How to wear, clean, store and check diamond, emerald, gold and platinum jewellery.', alternates: { canonical: '/guides/care' } };

export default async function Page() {
  return <GuideView guide={(await getLocalSite()).pages.careGuide} />;
}
