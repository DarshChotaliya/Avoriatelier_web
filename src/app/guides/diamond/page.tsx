import type { Metadata } from 'next';
import { GuideView } from '@/components/GuideView';
import { getLocalSite } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Diamond guide: cut, colour, clarity and carat', description: 'The four Cs, natural and laboratory grown diamonds and grading reports, in plain words.', alternates: { canonical: '/guides/diamond' } };

export default async function Page() {
  return <GuideView guide={(await getLocalSite()).pages.diamondGuide} />;
}
