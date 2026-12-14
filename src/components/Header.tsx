'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { useUI } from './UIProvider';

export function Header() {
  const { open, bagCount, saved, settings, t } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  // The home page and collection pages open on a large dark photo; there the header starts see-through.
  const isHome = pathname === '/';
  const clear = !scrolled && (isHome || pathname === '/jewellery' || /^\/collections\/[^/]+$/.test(pathname));

  useEffect(() => {
    // On the home page the header stays see-through for as long as the film and its big logo are on screen.
    const onScroll = () => setScrolled(window.scrollY > (isHome ? window.innerHeight * 0.58 : 40));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  return (
    <header className={`head${clear ? ' is-clear' : ''}${clear && isHome ? ' is-home-clear' : ''}`}>
      <div className="head-side">
        <button className="head-btn" onClick={() => open({ kind: 'menu' })} aria-label={t('Open menu')}>
          <Icon name="menu" /><span className="wide">{t('Menu')}</span>
        </button>
        <button className="head-btn" onClick={() => open({ kind: 'search' })} aria-label={t('Search')}>
          <Icon name="search" /><span className="wide">{t('Search')}</span>
        </button>
      </div>
      <Link href="/" className="brand" aria-label={`${settings.brandName} home`}>
        <Image className="on-light" src="/img/logo-green.png" alt={settings.brandName} width={700} height={175} priority />
        <Image className="on-photo" src="/img/logo-white.png" alt="" width={700} height={175} priority />
      </Link>
      <div className="head-side head-end">
        {/* Language choice (off for now; remove the comment marks to turn it on):
        <button className="head-locale wide" onClick={() => open({ kind: 'locale' })} aria-label={t('Location and language')}>IN · ₹</button>
        */}
        <button className="head-link wide" onClick={() => open({ kind: 'booking' })}>{t('Book a viewing')}</button>
        <button className="head-btn narrow" onClick={() => open({ kind: 'booking' })} aria-label={t('Book a viewing')}><Icon name="calendar" /></button>
        <button className="head-btn wide" onClick={() => open({ kind: 'saved' })} aria-label={t('Saved pieces')}>
          <Icon name="heart" />{saved.length > 0 && <b>{saved.length}</b>}
        </button>
        <button className="head-btn" onClick={() => open({ kind: 'bag' })} aria-label={t('Shopping bag')}>
          <Icon name="bag" />{bagCount > 0 && <b>{bagCount}</b>}
        </button>
      </div>
    </header>
  );
}
