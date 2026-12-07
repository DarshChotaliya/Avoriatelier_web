import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocalSite } from '@/lib/i18n-server';
import { getSite } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

const find = async (slug: string, local = false) => (await (local ? getLocalSite() : getSite())).home.journal.notes.find((n) => n.slug === slug);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const note = await find(slug);
  if (!note) return {};
  return { title: note.title, description: note.body.slice(0, 160), alternates: { canonical: `/journal/${slug}` }, openGraph: { images: [note.image.url] } };
}

export default async function NotePage({ params }: Params) {
  const note = await find((await params).slug, true);
  if (!note) notFound();
  return (
    <article className="page prose">
      <p className="eyebrow">{note.kind}</p>
      <h1>{note.title}</h1>
      <div className="prose-media"><Image src={note.image.url} alt={note.image.alt} fill priority sizes="(max-width: 900px) 100vw, 760px" /></div>
      {note.body.split('\n').filter(Boolean).map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
      <Link className="link" href="/">Back to the home page</Link>
    </article>
  );
}
