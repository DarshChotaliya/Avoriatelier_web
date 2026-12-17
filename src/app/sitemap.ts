import type { MetadataRoute } from 'next';
import { getSite, SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, collections, home, pages } = await getSite();
  const paths = [
    '', '/jewellery', '/collections', '/engagement', '/gifts', '/atelier', '/bespoke', '/contact', '/track', '/journal', '/faq',
    '/guides/diamond', '/guides/care', '/guides/ring-size',
    ...products.map((p) => `/jewellery/${p.slug}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...home.journal.notes.map((n) => `/journal/${n.slug}`),
    ...pages.policies.map((p) => `/policies/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
