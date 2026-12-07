import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocalSite } from '@/lib/i18n-server';
import { getSite } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

const find = async (slug: string, local = false) => (await (local ? getLocalSite() : getSite())).pages.policies.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const policy = await find(slug);
  return policy ? { title: policy.title, alternates: { canonical: `/policies/${slug}` } } : {};
}

export default async function PolicyPage({ params }: Params) {
  const policy = await find((await params).slug, true);
  if (!policy) notFound();
  const draft = policy.body.some((p) => p.includes('[to be confirmed'));
  return (
    <article className="page prose">
      <h1>{policy.title}</h1>
      {draft && <p className="error">Draft: the points marked “to be confirmed” must be agreed before launch.</p>}
      {policy.body.map((p) => <p key={p}>{p}</p>)}
    </article>
  );
}
