import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Columns, Invite, SectionTitle } from '@/components/Blocks';
import { PieceGrid } from '@/components/PieceGrid';
import { getLocalSite } from '@/lib/i18n-server';
import { getSite } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const collection = (await getSite()).collections.find((c) => c.slug === slug);
  if (!collection) return {};
  return {
    title: `${collection.name}: ${collection.kind}`,
    description: collection.description.slice(0, 160),
    alternates: { canonical: `/collections/${slug}` },
    openGraph: { images: [collection.image.url] },
  };
}

export default async function CollectionPage({ params }: Params) {
  const { slug } = await params;
  const { collections, products, pages, photos } = await getLocalSite();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();
  const note = pages.collectionNotes.find((n) => n.collection === slug);
  const others = collections.filter((c) => c.slug !== slug);
  return (
    <>
      <section className="banner">
        <div><Image src={collection.image.url} alt={collection.image.alt} fill priority sizes="100vw" /></div>
        <header><p className="eyebrow">{collection.kind}</p><h1>{collection.name}</h1><p>{collection.line}</p></header>
      </section>
      <section className="pieces">
        <p className="intro">{collection.description}</p>
        <PieceGrid key={slug} products={products.filter((p) => p.collection === slug)} />
      </section>
      {note && (
        <>
          <SectionTitle eyebrow="The idea" title={`About ${collection.name}`} />
          <p className="intro story">{note.story}</p>
          <Columns items={note.points} />
        </>
      )}
      <SectionTitle eyebrow="Also" title="Other collections" />
      <div className="others">
        {others.map((c) => (
          <Link key={c.slug} href={`/collections/${c.slug}`}>
            <span><Image src={c.image.url} alt={c.image.alt} fill sizes="(max-width: 900px) 70vw, 400px" /></span>
            <strong>{c.name}</strong><em>{c.kind}</em>
          </Link>
        ))}
      </div>
      <Invite image={photos.banners.collection.url} title="See it in person" text="Ask for the pieces you like and we will have them ready." href="/contact" label="Arrange a viewing" />
    </>
  );
}
