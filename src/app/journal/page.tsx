import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageIntro } from '@/components/Blocks';
import { Reveal } from '@/components/Motion';
import { getLocalSite, getT } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Journal', description: 'Notes from the Avori atelier: guides to diamonds, emeralds, ring sizes and care.', alternates: { canonical: '/journal' } };

export default async function Page() {
  const [{ home }, t] = await Promise.all([getLocalSite(), getT()]);
  const { journal } = home;
  return (
    <div className="page">
      <PageIntro eyebrow={t('Journal')} title={journal.title} intro={t('Short pieces on choosing, wearing and keeping fine jewellery.')} />
      <div className="notes all-notes">
        {journal.notes.map((note, i) => (
          <Reveal key={note.slug} delay={(i % 3) * 0.1}>
            <Link className="note" href={`/journal/${note.slug}`}>
              <span><Image src={note.image.url} alt={note.image.alt} fill sizes="(max-width: 900px) 100vw, 420px" /></span>
              <em>{note.kind}</em>
              <strong>{note.title}</strong>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
