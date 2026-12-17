import type { Metadata } from 'next';
import Image from 'next/image';
import { Columns, Invite, SectionTitle } from '@/components/Blocks';
import { CardGrid } from '@/components/CardGrid';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Engagement and wedding rings', description: 'Diamond engagement rings and wedding jewellery: how to choose the stone, the shape and the fit.', alternates: { canonical: '/engagement' } };

export default async function Page() {
  const [{ pages, products, photos }, t] = await Promise.all([getLocalSite(), getT()]);
  const page = pages.engagement;
  return (
    <>
      <section className="banner">
        <div><Image src={page.image.url} alt={page.image.alt} fill priority sizes="100vw" /></div>
        <header><p className="eyebrow">{t('For the one question')}</p><h1>{page.title}</h1><p>{page.intro}</p></header>
      </section>
      <SectionTitle eyebrow={t('How to choose')} title={t('Three things, in this order')} />
      <Columns items={page.sections} numbered />
      <section className="pieces">
        <SectionTitle title={t('Rings to begin with')} />
        <CardGrid products={products.filter((p) => p.category === 'Rings')} />
      </section>
      <SectionTitle eyebrow={t('Shapes')} title={t('Four shapes worth seeing')} />
      <Columns items={page.shapes} />
      <Invite image={photos.banners.engagement.url} title={t('Try them on')} text={t('A private viewing, at your pace.')} href="/contact" label={t('Arrange a viewing')} />
    </>
  );
}
