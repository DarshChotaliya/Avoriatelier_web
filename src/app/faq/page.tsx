import type { Metadata } from 'next';
import { Invite, PageIntro, Questions } from '@/components/Blocks';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Questions', description: 'Private viewings, bespoke commissions, payment, delivery and care.', alternates: { canonical: '/faq' } };

export default async function Page() {
  const [{ pages, photos }, t] = await Promise.all([getLocalSite(), getT()]);
  const { faq } = pages;
  const data = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.groups.flatMap((g) => g.items).filter((i) => !i.a.includes('[')).map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      <PageIntro eyebrow={t('Help')} title={faq.title} intro={faq.intro} />
      <div className="faq-groups">
        {faq.groups.map((g) => <section key={g.title}><h2>{g.title}</h2><Questions items={g.items} /></section>)}
      </div>
      <Invite image={photos.banners.questions.url} title={t('Something else?')} text={t('Write to us and a person will answer.')} href="/contact" label={t('Contact us')} />
    </div>
  );
}
