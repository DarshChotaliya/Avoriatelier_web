import type { Metadata } from 'next';
import Image from 'next/image';
import { Catalogue } from '@/components/Catalogue';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Jewellery',
  description: 'Rings, earrings, necklaces and bracelets from Avori.',
  alternates: { canonical: '/jewellery' },
};

export default async function JewelleryPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const { products, collections, photos } = await getLocalSite();
  const t = await getT();
  return (
    <div className="shop">
      <div className="shop-loader" aria-hidden="true">
        <Image src="/img/logo-white.png" alt="" width={260} height={65} priority />
      </div>
      <header className="shop-banner">
        <Image src={photos.banners.shop.url} alt="" fill priority sizes="100vw" />
        <div>
          <h1 aria-label={t(type ?? 'Jewellery')}>
            {[...t(type ?? 'Jewellery')].map((c, i) => <span key={i} aria-hidden="true" style={{ '--n': i } as React.CSSProperties}>{c}</span>)}
          </h1>
          <p>{t('Rings, earrings, necklaces and bracelets.')}</p>
        </div>
      </header>
      <Catalogue key={type ?? 'All'} products={products} collections={collections.map(({ slug, name }) => ({ slug, name }))} initialType={type} />
    </div>
  );
}
