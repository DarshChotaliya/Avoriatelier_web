import type { Metadata } from 'next';
import Link from 'next/link';
import { Columns, Questions, SectionTitle } from '@/components/Blocks';
import { EnquiryForm } from '@/components/EnquiryForm';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Write to Avori about a piece, a private viewing or a bespoke commission.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const { settings, pages } = await getLocalSite();
  const questions = pages.faq.groups[0]?.items ?? [];
  const t = await getT();
  return (
    <div className="page">
      <header className="center"><p className="eyebrow">{t('Write to us')}</p><h1>{t('Contact')}</h1></header>
      <div className="split contact">
        <div className="contact-info">
          <h2>{settings.brandName}</h2>
          <p><a href={`mailto:${settings.email}`}>{settings.email}</a></p>
          {settings.phone && <p><a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a></p>}
          {settings.address && <p>{settings.address}</p>}
          {settings.hours && <p>{settings.hours}</p>}
          <p className="muted">{t('Private viewings are by appointment.')}</p>
        </div>
        <div className="split-form"><EnquiryForm type="Contact" /></div>
      </div>
      <SectionTitle eyebrow="How we can help" title="Ways to reach us" />
      <Columns items={[
        { title: 'Private viewing', text: 'See pieces and try them on, with time to decide.' },
        { title: 'Bespoke', text: 'Talk through a commission, a reset stone or a pair of bands.' },
        { title: 'After care', text: 'Cleaning, claw checks, resizing and repair.' },
      ]} />
      <div className="faq-groups">
        <section><h2>About viewings</h2><Questions items={questions} /><Link className="link" href="/faq">All questions</Link></section>
      </div>
    </div>
  );
}
