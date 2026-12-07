import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/Motion';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Collections',
  description: 'Prima solitaires, Verdure emerald and diamond, Ondine diamond lines and Étoile everyday fine jewellery.',
  alternates: { canonical: '/collections' },
};

export default async function CollectionsPage() {
  const { collections } = await getLocalSite();
  const t = await getT();
  return (
    <div className="page">
      <header className="center"><p className="eyebrow">{t('Our collections')}</p><h1>{t('Collections')}</h1></header>
      <div className="rows">
        {collections.map((c) => (
          <Reveal key={c.slug} className="row">
            <Link href={`/collections/${c.slug}`} className="row-media"><Image src={c.image.url} alt={c.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" /></Link>
            <div className="row-text">
              <p className="eyebrow">{c.kind}</p>
              <h2>{c.name}</h2>
              <p>{c.description}</p>
              <Link className="link" href={`/collections/${c.slug}`}>{t('Discover {x}').replace('{x}', c.name)}</Link>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
