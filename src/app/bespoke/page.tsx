import type { Metadata } from 'next';
import Image from 'next/image';
import { Columns, Questions, SectionTitle } from '@/components/Blocks';
import { EnquiryForm } from '@/components/EnquiryForm';
import { Reveal } from '@/components/Motion';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Bespoke jewellery',
  description: 'Commission a diamond piece of your own: talk, draw, make and hand over.',
  alternates: { canonical: '/bespoke' },
};

export default async function BespokePage() {
  const { bespoke, faq } = (await getLocalSite()).pages;
  const questions = faq.groups[1]?.items ?? [];
  const t = await getT();
  return (
    <div className="page">
      <header className="center"><p className="eyebrow">{t('Made for you')}</p><h1>{bespoke.title}</h1><p className="intro">{bespoke.intro}</p></header>
      <ol className="steps">
        {bespoke.steps.map((s, i) => (
          <li key={s.title}><Reveal delay={i * 0.1}><b>{String(i + 1).padStart(2, '0')}</b><h2>{s.title}</h2><p>{s.text}</p></Reveal></li>
        ))}
      </ol>
      <SectionTitle eyebrow="What people bring us" title="Where a commission can begin" />
      <Columns items={bespoke.ideas} />
      <div className="split">
        <div className="split-media"><Image src={bespoke.image.url} alt={bespoke.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
        <div className="split-form"><h2>{t('Start a commission')}</h2><EnquiryForm type="Bespoke" messageLabel="Tell us what you have in mind" /></div>
      </div>
      <div className="faq-groups"><section><h2>About commissions</h2><Questions items={questions} /></section></div>
    </div>
  );
}
