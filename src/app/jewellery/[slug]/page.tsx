import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Columns, Questions, SectionTitle } from '@/components/Blocks';
import { CardGrid } from '@/components/CardGrid';
import { ProductView } from '@/components/ProductView';
import { getLocalSite, getT } from '@/lib/i18n-server';
import { getSite, SITE_URL } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

async function load(slug: string, local = false) {
  const site = local ? await getLocalSite() : await getSite();
  const product = site.products.find((p) => p.slug === slug);
  return { site, product };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await load(slug);
  if (!product) return {};
  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.description.slice(0, 160);
  return { title, description, alternates: { canonical: `/jewellery/${product.slug}` }, openGraph: { title, description, images: [product.image.url] } };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const { site, product } = await load(slug, true);
  const translate = await getT();
  if (!product) notFound();
  const collection = site.collections.find((c) => c.slug === product.collection);
  const related = site.products.filter((p) => p.slug !== product.slug && (p.collection === product.collection || p.category === product.category)).slice(0, 4);
  const absolute = (url: string) => (url.startsWith('http') ? url : `${SITE_URL}${url}`);
  const data = [
    {
      '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.description,
      image: absolute(product.image.url), category: product.category, brand: { '@type': 'Brand', name: site.settings.brandName },
      ...(product.price != null && {
        offers: {
          '@type': 'Offer', price: product.price, priceCurrency: 'INR', url: `${SITE_URL}/jewellery/${product.slug}`,
          availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        },
      }),
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Jewellery', item: `${SITE_URL}/jewellery` },
        { '@type': 'ListItem', position: 2, name: product.name, item: `${SITE_URL}/jewellery/${product.slug}` },
      ],
    },
  ];
  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/jewellery">Jewellery</Link><span>/</span><span>{product.name}</span></nav>
      <ProductView key={product.slug} product={product} collectionName={collection?.name ?? ''} />
      <div className="product-more">
        <Questions items={[
          { q: 'Care for this piece', a: site.pages.careGuide.sections.slice(0, 2).map((s) => s.text).join(' ') },
          { q: 'Shipping and returns', a: site.pages.policies.filter((p) => p.slug === 'shipping' || p.slug === 'returns').flatMap((p) => p.body).join(' ') },
          { q: 'See it before you buy', a: 'Book a private viewing and ask for this piece. There is no obligation to buy.' },
          ...(product.category === 'Rings' ? [{ q: 'Finding your ring size', a: `${site.pages.ringSize.intro} The full table is in the ring size guide.` }] : []),
        ]} />
        {collection && (
          <div className="product-story">
            <p className="eyebrow">{collection.kind}</p>
            <h2>From {collection.name}</h2>
            <p>{site.pages.collectionNotes.find((n) => n.collection === collection.slug)?.story ?? collection.description}</p>
            <Link className="link" href={`/collections/${collection.slug}`}>Explore {collection.name}</Link>
          </div>
        )}
      </div>
      <SectionTitle eyebrow="Our care" title="With every piece" />
      <Columns items={site.home.services.map((s) => ({ title: s.title, text: s.text }))} />
      {related.length > 0 && (
        <section className="pieces related">
          <header className="center"><h2>{translate('You may also like')}</h2></header>
          <CardGrid products={related} />
        </section>
      )}
    </div>
  );
}
