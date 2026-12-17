import Image from 'next/image';
import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Settings } from '@/lib/types';
import { Reveal } from './Motion';
import { Newsletter } from './Newsletter';

export async function Footer({ settings }: { settings: Settings }) {
  const t = await getT();
  return (
    <footer className="foot">
      <Newsletter />
      <div className="foot-cols">
        <nav aria-label={t('Jewellery')}>
          <h3>{t('Jewellery')}</h3>
          <Link href="/jewellery">{t('All pieces')}</Link><Link href="/jewellery?type=Rings">{t('Rings')}</Link><Link href="/jewellery?type=Earrings">{t('Earrings')}</Link><Link href="/jewellery?type=Necklaces">{t('Necklaces')}</Link><Link href="/jewellery?type=Bracelets">{t('Bracelets')}</Link>
        </nav>
        <nav aria-label={t('Discover')}>
          <h3>{t('Discover')}</h3>
          <Link href="/collections">{t('Collections')}</Link><Link href="/engagement">{t('Engagement')}</Link><Link href="/gifts">{t('Gifts')}</Link><Link href="/atelier">{t('The atelier')}</Link><Link href="/journal">{t('Journal')}</Link>
        </nav>
        <nav aria-label={t('Help')}>
          <h3>{t('Help')}</h3>
          <Link href="/contact">{t('Contact')}</Link><Link href="/track">{t('Track order')}</Link><Link href="/bespoke">{t('Bespoke')}</Link><Link href="/faq">{t('Questions')}</Link><Link href="/guides/diamond">{t('Diamond guide')}</Link><Link href="/guides/ring-size">{t('Ring size')}</Link><Link href="/guides/care">{t('Care guide')}</Link>
        </nav>
        <nav aria-label={t('Policies')}>
          <h3>{t('Policies')}</h3>
          <Link href="/policies/shipping">{t('Shipping')}</Link><Link href="/policies/returns">{t('Returns')}</Link><Link href="/policies/privacy">{t('Privacy')}</Link><Link href="/policies/terms">{t('Terms')}</Link><Link href="/login">{t('Log in')}</Link>
          {settings.instagram && <a href={settings.instagram} rel="noopener" target="_blank">Instagram</a>}
        </nav>
      </div>
      <Reveal>
        <Image src="/img/avori/wordmark-hd.png" alt={`${settings.brandName}: ${settings.tagline}`} width={2785} height={686} className="foot-word" sizes="100vw" />
      </Reveal>
      <div className="foot-base">
        <span>{settings.house}</span>
        <a href={`mailto:${settings.email}`}>{settings.email}</a>
        {settings.previewNote && <span>{settings.previewNote}</span>}
      </div>
    </footer>
  );
}
