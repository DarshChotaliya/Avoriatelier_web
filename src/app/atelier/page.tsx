import type { Metadata } from 'next';
import Image from 'next/image';
import { Columns, Invite, SectionTitle } from '@/components/Blocks';
import { Craft } from '@/components/home/Craft';
import { Reveal } from '@/components/Motion';
import { getLocalSite } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'The atelier',
  description: 'How Avori pieces are made: stones chosen by eye, set and finished by hand.',
  alternates: { canonical: '/atelier' },
};

export default async function AtelierPage() {
  const { pages, home, photos } = await getLocalSite();
  const { atelier } = pages;
  return (
    <div className="page">
      <header className="center"><p className="eyebrow">Avori</p><h1>{atelier.title}</h1><p className="intro">{atelier.intro}</p></header>
      <div className="rows">
        {atelier.sections.map((s) => (
          <Reveal key={s.title} className="row">
            <div className="row-media"><Image src={s.image.url} alt={s.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
            <div className="row-text"><h2>{s.title}</h2><p>{s.text}</p></div>
          </Reveal>
        ))}
      </div>
      <Craft data={home.craft} />
      <SectionTitle eyebrow="What we hold to" title="Three plain promises to ourselves" />
      <Columns items={atelier.values} />
      <Invite image={photos.banners.atelier.url} title="Come and see the bench" text="Viewings are by appointment." href="/contact" label="Arrange a visit" />
    </div>
  );
}
