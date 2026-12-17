import type { Metadata } from 'next';
import { TrackForm } from '@/components/TrackForm';
import { getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'See where your Avori order is with your order number and mobile number.',
  alternates: { canonical: '/track' },
};

export default async function TrackPage() {
  const t = await getT();
  return (
    <div className="page">
      <header className="center"><p className="eyebrow">{t('Your order')}</p><h1>{t('Track order')}</h1></header>
      <TrackForm />
    </div>
  );
}
