'use client';
import Image from 'next/image';
import Link from 'next/link';
// Language choice (off for now; remove the comment marks to turn it on):
// import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { price } from '@/lib/format';
// import { LANG_COOKIE, LANGUAGES, type Lang } from '@/lib/i18n';
import { BookingForm } from './BookingForm';
import { Icon } from './Icons';
import { SparkleTrail } from './Motion';
import { useUI, type Panel } from './UIProvider';

function Drawer({ kind, side, label, children }: { kind: Panel['kind']; side: 'left' | 'right' | 'top'; label: string; children: React.ReactNode }) {
  const { panel, close, t } = useUI();
  const isOpen = panel?.kind === kind;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (isOpen) ref.current?.querySelector<HTMLElement>(kind === 'search' ? 'input' : '.close')?.focus({ preventScroll: true }); }, [isOpen, kind]);
  return (
    <aside ref={ref} className={`drawer ${side} ${kind}${isOpen ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label={t(label)} inert={!isOpen}>
      <button className="close" onClick={close}><Icon name="close" size={18} /><span>{t('Close')}</span></button>
      {children}
    </aside>
  );
}

type Banner = { title: string; href: string; image: string; focus?: string; dark?: boolean };
type MenuItem = { key: string; label: string; href: string; all: string; banners: Banner[] };

// Words in dark ink on pale photos, in white on deeper ones.
const PALE = new Set(['/img/model-earring.jpg', '/img/model-necklace.jpg', '/img/emerald-pedestal.jpg', '/img/solitaire-light.jpg', '/img/stone.jpg']);

function useMenuItems(): MenuItem[] {
  const { collections, photos } = useUI();
  const banner = (title: string, href: string, image: string, focus?: string): Banner => ({ title, href, image, focus, dark: PALE.has(image) });
  return [
    { key: 'jewellery', label: 'Jewellery', href: '/jewellery', all: 'All jewellery', banners: [
      banner('Rings', '/jewellery?type=Rings', photos.menu.rings.url, photos.menu.rings.focus),
      banner('Earrings', '/jewellery?type=Earrings', photos.menu.earrings.url, photos.menu.earrings.focus),
      banner('Necklaces', '/jewellery?type=Necklaces', photos.menu.necklaces.url, photos.menu.necklaces.focus),
      banner('Bracelets', '/jewellery?type=Bracelets', photos.menu.bracelets.url, photos.menu.bracelets.focus),
    ] },
    { key: 'collections', label: 'Collections', href: '/collections', all: 'All collections',
      banners: collections.map((c) => banner(c.name, `/collections/${c.slug}`, c.image.url, '50% 55%')) },
    { key: 'engagement', label: 'Engagement & wedding', href: '/engagement', all: 'All engagement', banners: [
      banner('Engagement rings', '/engagement', photos.menu.engagementRings.url, photos.menu.engagementRings.focus),
      banner('Choosing a diamond', '/guides/diamond', photos.menu.choosingDiamond.url, photos.menu.choosingDiamond.focus),
      banner('Find your ring size', '/guides/ring-size', photos.menu.findRingSize.url, photos.menu.findRingSize.focus),
    ] },
    { key: 'gifts', label: 'Gifts', href: '/gifts', all: 'All gift ideas', banners: [
      banner('For a birthday', '/gifts', photos.menu.birthday.url, photos.menu.birthday.focus),
      banner('For an anniversary', '/gifts', photos.menu.anniversary.url, photos.menu.anniversary.focus),
      banner('For every day', '/collections/etoile', photos.menu.everyDay.url, photos.menu.everyDay.focus),
    ] },
    { key: 'bespoke', label: 'Bespoke', href: '/bespoke', all: 'About bespoke', banners: [
      banner('A piece of your own', '/bespoke', photos.menu.ownPiece.url, photos.menu.ownPiece.focus),
      banner('Book a private viewing', '/contact', photos.menu.bookViewing.url, photos.menu.bookViewing.focus),
    ] },
    { key: 'atelier', label: 'The atelier', href: '/atelier', all: 'About the atelier', banners: [
      banner('How a piece is made', '/atelier', photos.menu.howMade.url, photos.menu.howMade.focus),
      banner('Journal', '/journal', photos.menu.journal.url, photos.menu.journal.focus),
      banner('Care guide', '/guides/care', photos.menu.careGuide.url, photos.menu.careGuide.focus),
    ] },
  ];
}

const MORE = [
  { label: 'About Avori', href: '/atelier' },
  { label: 'Diamond guide', href: '/guides/diamond' },
  { label: 'Care guide', href: '/guides/care' },
  { label: 'Questions', href: '/faq' },
  { label: 'Contact us', href: '/contact' },
];

function Menu() {
  const { panel, close, open, settings, t } = useUI(); // with the language choice: also `lang`
  const items = useMenuItems();
  const [active, setActive] = useState(items[0].key);
  // On phones the pictures cover the list, so they are shown only after a tap on the arrow.
  const [shown, setShown] = useState(false);
  useEffect(() => { if (panel?.kind !== 'menu') { setActive('jewellery'); setShown(false); } }, [panel]);
  const current = items.find((i) => i.key === active) ?? items[0];
  // const language = LANGUAGES.find((l) => l.code === lang)!;

  return (
    <Drawer kind="menu" side="left" label="Menu">
      <div className="menu-left">
        <div className="menu-scroll">
          <nav className="menu-main">
            {items.map((item, i) => (
              <div className={`menu-item${item.key === active ? ' is-on' : ''}`} key={item.key} style={{ transitionDelay: `${0.1 + i * 0.05}s` }}
                onMouseEnter={() => setActive(item.key)}>
                <Link href={item.href} onClick={close} onFocus={() => setActive(item.key)}>{t(item.label)}</Link>
                <button aria-label={`${t('Show')} ${t(item.label)}`} onClick={() => { setActive(item.key); setShown(true); }}><Icon name="next" size={16} /></button>
              </div>
            ))}
          </nav>
          <nav className="menu-more">
            {MORE.map((m) => <Link key={m.label} href={m.href} onClick={close}>{t(m.label)}</Link>)}
          </nav>
          {/* Language choice (off for now; remove the comment marks to turn it on):
          <button className="menu-locale" onClick={() => open({ kind: 'locale' })}>{t('India')} ₹ · {language.label}<Icon name="next" size={14} /></button>
          */}
          <button className="btn solid" onClick={() => open({ kind: 'booking' })}>{t('Book a private viewing')}</button>
          <p className="menu-minor">
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            {settings.phone && <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a>}
          </p>
        </div>
        <SparkleTrail />
      </div>
      <div className={`menu-right${shown ? ' is-shown' : ''}`}>
        <button className="back" onClick={() => setShown(false)}><Icon name="prev" size={16} />{t('Back')}</button>
        <Link className="menu-all" href={current.href} onClick={close}>{t(current.all)}</Link>
        <div className="menu-banners" key={current.key}>
          {current.banners.map((b, i) => (
            <Link key={`${b.title}-${b.image}`} className={`menu-banner${b.dark ? ' dark' : ''}`} href={b.href} onClick={close} style={{ animationDelay: `${i * 0.09}s` }}>
              <Image src={b.image} alt="" fill sizes="(max-width: 900px) 90vw, 560px" style={{ objectPosition: b.focus }} />
              <strong>{t(b.title)}</strong>
            </Link>
          ))}
        </div>
      </div>
    </Drawer>
  );
}

/* Language choice (off for now; remove the comment marks to turn it on):
function Locale() {
  const { lang, close, settings, t } = useUI();
  const router = useRouter();
  const choose = (code: Lang) => {
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    close();
    router.refresh();
  };
  return (
    <Drawer kind="locale" side="top" label="Location and language">
      <div className="locale-body">
        <h2>{t('Location and language preferences')}</h2>
        <div>
          <p className="locale-country">{t('India')} <span>₹</span></p>
          <div className="locale-languages">
            {LANGUAGES.map((l) => (
              <button key={l.code} lang={l.code} className={l.code === lang ? 'is-on' : ''} aria-pressed={l.code === lang} onClick={() => choose(l.code)}>{l.label}</button>
            ))}
          </div>
          <p className="muted">{t('Prices are in Indian rupees. For delivery outside India, please write to us.')}</p>
          <a className="link" href={`mailto:${settings.email}`}>{settings.email}</a>
        </div>
      </div>
    </Drawer>
  );
}
*/

function Search() {
  const { products, panel, close, t } = useUI();
  const [query, setQuery] = useState('');
  useEffect(() => { if (panel?.kind !== 'search') setQuery(''); }, [panel]);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = (words.length
    ? products.filter((p) => words.every((w) => `${p.name} ${p.category} ${p.material} ${p.collection}`.toLowerCase().includes(w)))
    : products.filter((p) => p.featured)).slice(0, 4);
  return (
    <Drawer kind="search" side="top" label="Search">
      <div className="search-top">
        <Icon name="search" size={26} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search rings, emerald, Ondine…')} aria-label={t('Search pieces')} />
      </div>
      <div className="chips">
        {['Rings', 'Emerald', 'Solitaire', 'Bracelet', 'Earrings'].map((c) => <button key={c} onClick={() => setQuery(c)}>{t(c)}</button>)}
      </div>
      <div className="results">
        {results.map((p) => (
          <Link key={p.slug} href={`/jewellery/${p.slug}`} onClick={close}>
            <span><Image src={p.image.url} alt={p.image.alt} fill sizes="(max-width: 900px) 45vw, 300px" /></span>
            <strong>{p.name}</strong><em>{t(price(p.price))}</em>
          </Link>
        ))}
        {!results.length && <p className="muted">{t('Nothing matches. Try “ring” or “emerald”.')}</p>}
      </div>
    </Drawer>
  );
}

function PieceList({ slugs, onRemove }: { slugs: string[]; onRemove: (slug: string) => void }) {
  const { find, close, t } = useUI();
  return (
    <>
      {slugs.map((slug) => {
        const p = find(slug);
        return p && (
          <div className="line" key={slug}>
            <Link href={`/jewellery/${p.slug}`} onClick={close}><Image src={p.image.url} alt={p.image.alt} width={88} height={88} /></Link>
            <div><strong>{p.name}</strong><em>{t(price(p.price))}</em></div>
            <button aria-label={`${t('Remove')} ${p.name}`} onClick={() => onRemove(p.slug)}><Icon name="close" size={16} /></button>
          </div>
        );
      })}
    </>
  );
}

function Bag() {
  const { bag, find, removeFromBag, close, t } = useUI();
  const total = bag.reduce((sum, l) => sum + (find(l.slug)?.price ?? 0) * l.qty, 0);
  return (
    <Drawer kind="bag" side="right" label="Shopping bag">
      <h3>{t('Your bag')}</h3>
      {!bag.length && <p className="muted">{t('Your bag is empty.')}</p>}
      <PieceList slugs={bag.map((l) => l.slug)} onRemove={removeFromBag} />
      {bag.length > 0 && (
        <>
          <p className="total"><span>{t('Total')}</span><strong>{price(total)}</strong></p>
          <Link className="btn solid" href="/checkout" onClick={close}>{t('Checkout')}</Link>
        </>
      )}
    </Drawer>
  );
}

function Saved() {
  const { saved, toggleSaved, t } = useUI();
  return (
    <Drawer kind="saved" side="right" label="Saved pieces">
      <h3>{t('Saved pieces')}</h3>
      {!saved.length && <p className="muted">{t('Tap the heart on a piece to keep it here.')}</p>}
      <PieceList slugs={saved} onRemove={toggleSaved} />
    </Drawer>
  );
}

function Quick() {
  const { panel, find, addToBag, open, close, toggleSaved, saved, t } = useUI();
  const [slug, setSlug] = useState('');
  useEffect(() => { if (panel?.kind === 'quick') setSlug(panel.product); }, [panel]);
  const p = find(slug);
  return (
    <Drawer kind="quick" side="right" label="Piece details">
      {p && (
        <>
          <figure><Image key={p.slug} src={p.image.url} alt={p.image.alt} fill sizes="480px" /></figure>
          <p className="eyebrow">{p.collection}</p>
          <h3>{p.name}</h3>
          <p className="price">{t(price(p.price))}</p>
          <dl>{p.specs.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
          {p.price != null && p.available
            ? <button className="btn solid" onClick={() => addToBag(p.slug)}>{t('Add to bag')}</button>
            : <button className="btn solid" onClick={() => open({ kind: 'booking', product: p.slug })}>{t('Enquire about this piece')}</button>}
          <button className="btn" onClick={() => toggleSaved(p.slug)}>{saved.includes(p.slug) ? t('Saved') : t('Save')}</button>
          <Link className="link" href={`/jewellery/${p.slug}`} onClick={close}>{t('See all details')}</Link>
        </>
      )}
    </Drawer>
  );
}

function Booking() {
  const { panel, find, close, t } = useUI();
  const [form, setForm] = useState<{ key: number; product?: string }>({ key: 0 });
  // A fresh form each time the drawer is opened.
  useEffect(() => { if (panel?.kind === 'booking') setForm((f) => ({ key: f.key + 1, product: panel.product })); }, [panel]);
  return (
    <Drawer kind="booking" side="right" label="Book a viewing">
      <h3>{t('Book a private viewing')}</h3>
      <BookingForm key={form.key} product={form.product} productName={form.product ? find(form.product)?.name : undefined} onDone={close} />
    </Drawer>
  );
}

export function Drawers() {
  const { panel, close, toast, t } = useUI();
  return (
    <>
      <div className={`veil${panel ? ' is-open' : ''}`} onClick={close} />
      <Menu />
      {/* Language choice (off for now; remove the comment marks to turn it on):
      <Locale />
      */}
      <Search />
      <Bag />
      <Saved />
      <Quick />
      <Booking />
      <div className={`toast${toast ? ' is-open' : ''}`} role="status">{toast && t(toast)}</div>
    </>
  );
}
