import type { Metadata } from 'next';
import { PieceGrid } from '@/components/PieceGrid';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Jewellery',
  description: 'Rings, earrings, necklaces and bracelets in diamonds, emerald and gold.',
  alternates: { canonical: '/jewellery' },
};

export default async function JewelleryPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const { products } = await getLocalSite();
  const t = await getT();
  return (
    <section className="page pieces">
      <header className="center"><p className="eyebrow">{t('All pieces')}</p><h1>{t('Jewellery')}</h1></header>
      <PieceGrid key={type ?? 'All'} products={products} initialType={type} />
    </section>
  );
}
