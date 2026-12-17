import type { Metadata, Viewport } from 'next';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import './globals.css';
import './shop.css';
import { Drawers } from '@/components/Drawers';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { UIProvider } from '@/components/UIProvider';
import { getLang, getLocalSite } from '@/lib/i18n-server';
import { getSite, SITE_URL } from '@/lib/site';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#04433A' };

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSite();
  const title = `${settings.brandName} · Fine diamond jewellery, ${settings.tagline}`;
  const description = 'Fine diamond jewellery made by hand: solitaires, emerald and diamond pieces, diamond lines and bespoke commissions.';
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${settings.brandName}` },
    description,
    openGraph: { siteName: settings.brandName, type: 'website', title, description, images: ['/img/avori/a0.jpg'] },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ settings, products, collections, photos }, lang] = await Promise.all([getLocalSite(), getLang()]);
  const business = {
    '@context': 'https://schema.org',
    '@type': 'JewelryStore',
    name: settings.brandName,
    slogan: settings.tagline,
    url: SITE_URL,
    logo: `${SITE_URL}/img/logo-green.png`,
    image: `${SITE_URL}/img/avori/a0.jpg`,
    email: settings.email,
    ...(settings.phone && { telephone: settings.phone }),
    ...(settings.address && { address: settings.address }),
  };
  return (
    <html lang={lang}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, '\\u003c') }} />
        <noscript><style>{'.r-curtain{display:none!important}.reveal,.words i,.card,.rail-card,.sig-card>*,.craft-steps li,.stack-card,.lens,.ring-card,.hero-kicker,.hero-wordmark,.hero-actions,.hero-bar{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important;scale:1!important}.sig-models,.craft-media,.editorial-main>div,.viewing figure>div{clip-path:none!important}'}</style></noscript>
        <UIProvider lang={lang} products={products} collections={collections} settings={settings} photos={photos}>
          {settings.announcement && <p className="announce">{settings.announcement}</p>}
          <Header />
          <main>{children}</main>
          <Footer settings={settings} />
          <Drawers />
        </UIProvider>
      </body>
    </html>
  );
}
