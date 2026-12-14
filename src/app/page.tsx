import { Craft } from '@/components/home/Craft';
import { Creations } from '@/components/home/Creations';
import { Editorial } from '@/components/home/Editorial';
import { Hero } from '@/components/home/Hero';
import { VideoHero } from '@/components/home/VideoHero';
import { Journal, Statement } from '@/components/home/Intro';
import { LightStudy } from '@/components/home/LightStudy';
import { Marquee } from '@/components/home/Marquee';
import { Promenade } from '@/components/home/Promenade';
import { Services } from '@/components/home/Services';
import { Signature } from '@/components/home/Signature';
import { Viewing } from '@/components/home/Viewing';
import { Words } from '@/components/Motion';
import { PieceGrid } from '@/components/PieceGrid';
import { getLocalSite, getT } from '@/lib/i18n-server';

export default async function HomePage() {
  const [{ home, collections, products }, t] = await Promise.all([getLocalSite(), getT()]);
  return (
    <>
      <VideoHero />
      <Hero slides={home.hero} />
      <Statement data={home.statement} />
      <Marquee words={home.promises} />
      <Signature items={home.signature} />
      <Promenade collections={collections} />
      <Editorial data={home.editorial} />
      <LightStudy data={home.light} />
      <Craft data={home.craft} />
      <Creations items={home.categories} />
      <section className="pieces">
        <header className="center"><p className="eyebrow">{t('From the bench')}</p><Words text={t('Newly finished')} /></header>
        <PieceGrid products={products.filter((p) => p.featured)} limit={8} />
      </section>
      <Viewing data={home.viewing} />
      <Journal data={home.journal} />
      <Services items={home.services} />
    </>
  );
}
