import type { Metadata } from 'next';
import Image from 'next/image';
import { Columns, Invite, PageIntro, SectionTitle } from '@/components/Blocks';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Ring size guide', description: 'How to measure a ring and read its size, with a size table in millimetres.', alternates: { canonical: '/guides/ring-size' } };

export default async function Page() {
  const [{ pages, photos }, t] = await Promise.all([getLocalSite(), getT()]);
  const guide = pages.ringSize;
  return (
    <div className="page">
      <PageIntro eyebrow={t('Guide')} title={guide.title} intro={guide.intro} />
      <Columns items={guide.steps} numbered />
      <SectionTitle title={t('Size table')} />
      <div className="guide">
        <div className="guide-media"><Image src={guide.image.url} alt={guide.image.alt} fill sizes="(max-width: 900px) 100vw, 45vw" /></div>
        <table className="sizes">
          <thead><tr><th>{t('Indian size (approx.)')}</th><th>{t('Inside diameter (mm)')}</th><th>{t('Inside circumference (mm)')}</th></tr></thead>
          <tbody>{guide.chart.map((row) => <tr key={row.size}><td>{row.size}</td><td>{row.diameter}</td><td>{row.circumference}</td></tr>)}</tbody>
        </table>
      </div>
      <Invite image={photos.banners.ringSize.url} title={t('We measure with you')} text={t('Your size is confirmed at the viewing before a ring is made.')} href="/contact" label={t('Ask us')} />
    </div>
  );
}
