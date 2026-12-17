import type { Metadata } from 'next';
import { Columns, Invite, PageIntro, SectionTitle } from '@/components/Blocks';
import { CardGrid } from '@/components/CardGrid';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Jewellery gifts', description: 'Fine jewellery gifts by budget and by occasion: studs, pendants, rings and bracelets.', alternates: { canonical: '/gifts' } };

export default async function Page() {
  const [{ pages, products, photos }, t] = await Promise.all([getLocalSite(), getT()]);
  const page = pages.gifts;
  return (
    <div className="page">
      <PageIntro eyebrow={t('To give')} title={page.title} intro={page.intro} />
      {page.groups.map((group) => {
        const list = products.filter((p) => p.price != null && p.price > group.min && p.price <= group.max);
        return list.length > 0 && (
          <section className="pieces gift-group" key={group.title}>
            <SectionTitle title={group.title} />
            <p className="intro">{group.text}</p>
            <CardGrid products={list.slice(0, 4)} />
          </section>
        );
      })}
      <SectionTitle eyebrow={t('By the moment')} title={t('Ideas to start from')} />
      <Columns items={page.moments} />
      <Invite image={photos.banners.gifts.url} title={t('Not sure?')} text={t('Tell us who it is for and we will suggest a few pieces.')} href="/contact" label={t('Ask for ideas')} />
    </div>
  );
}
