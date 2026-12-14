'use client';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useInView } from '@/lib/hooks';
import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { METALS, PURITIES } from './ProductOptions';
import { useUI } from './UIProvider';

const TYPES = ['All', 'Rings', 'Earrings', 'Necklaces', 'Bracelets'];
const SORTS = [['featured', 'Featured'], ['low', 'Price: low to high'], ['high', 'Price: high to low']] as const;
const RANGES = [
  { label: 'Any price', min: 0, max: Infinity },
  { label: 'Under ₹1,00,000', min: 0, max: 99999 },
  { label: '₹1,00,000 to ₹3,00,000', min: 100000, max: 300000 },
  { label: 'Above ₹3,00,000', min: 300001, max: Infinity },
];

/** Lets the tiles glide to their new places when the layout or order changes. */
function glide(change: () => void) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) change();
  else document.startViewTransition(() => flushSync(change));
}

/** Each tile rises on its own as it is scrolled to; tiles in one row follow each other. */
function Tile({ product, order, colour }: { product: Product; order: number; colour: string }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true });
  return (
    <div ref={ref} className={`tile${inView ? ' in' : ''}`} style={{ '--col': order, viewTransitionName: `tile-${product.slug}` } as React.CSSProperties}>
      <ProductCard product={product} colour={colour} />
    </div>
  );
}

/** One name in the filter bar and the list that opens under it. */
function Menu({ name, value, open, onToggle, children }: { name: string; value?: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className={`fb-item${open ? ' is-open' : ''}`}>
      <button type="button" className={value ? 'is-set' : ''} aria-expanded={open} onClick={onToggle}>
        {name}{value && <small>{value}</small>}<i aria-hidden="true" />
      </button>
      {open && <div className="fb-menu">{children}</div>}
    </div>
  );
}

/** The jewellery list: filter bar, column switch, sort, a filter drawer and the tiles. */
export function Catalogue({ products, collections, initialType = 'All' }: { products: Product[]; collections: { slug: string; name: string }[]; initialType?: string }) {
  const { t, open } = useUI();
  const [menu, setMenu] = useState('');
  const [colour, setColour] = useState('');
  const [purity, setPurity] = useState('');
  const [collection, setCollection] = useState('');

  useEffect(() => {
    if (!menu) return;
    const away = (e: Event) => { if (!(e.target as Element).closest?.('.fb-item')) setMenu(''); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(''); };
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('pointerdown', away); window.removeEventListener('keydown', key); };
  }, [menu]);
  const toggle = (name: string) => () => setMenu(menu === name ? '' : name);
  const pick = (change: () => void) => () => { glide(change); setMenu(''); };
  const [type, setType] = useState(TYPES.includes(initialType) ? initialType : 'All');
  const [range, setRange] = useState(0);
  const [sort, setSort] = useState('featured');
  const [wide, setWide] = useState(false);
  const [filtering, setFiltering] = useState(false);

  useEffect(() => {
    if (!filtering) return;
    document.documentElement.classList.add('locked');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFiltering(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [filtering]);

  const { min, max } = RANGES[range];
  const list = products.filter((p) => (type === 'All' || p.category === type) && (!collection || p.collection === collection) && (range === 0 || (p.price != null && p.price >= min && p.price <= max)));
  if (sort !== 'featured') {
    // Pieces without a price stay last in both orders.
    const rank = (p: Product) => p.price ?? (sort === 'low' ? Number.MAX_SAFE_INTEGER : -1);
    list.sort((a, b) => (sort === 'low' ? rank(a) - rank(b) : rank(b) - rank(a)));
  }
  const used = (type !== 'All' ? 1 : 0) + (range !== 0 ? 1 : 0) + (collection ? 1 : 0);
  const clear = () => { setType('All'); setRange(0); setCollection(''); setColour(''); setPurity(''); };

  return (
    <div className={`catalogue${wide ? ' is-wide' : ''}`}>
      <div className="tools">
        <div className="fb">
          <span>{t('Filter by')}</span>
          <Menu name={t('Price')} value={range ? t(RANGES[range].label) : ''} open={menu === 'price'} onToggle={toggle('price')}>
            {RANGES.map((r, i) => <button key={r.label} aria-pressed={i === range} onClick={pick(() => setRange(i))}>{t(r.label)}</button>)}
            {products.every((p) => p.price == null) && <p>{t('Prices are on request for now.')}</p>}
          </Menu>
          <Menu name={t('Colour')} value={colour && t(colour)} open={menu === 'colour'} onToggle={toggle('colour')}>
            <button aria-pressed={!colour} onClick={pick(() => setColour(''))}>{t('As photographed')}</button>
            {METALS.map((m) => <button key={m.name} aria-pressed={colour === m.name} onClick={pick(() => setColour(m.name))}><b style={{ background: m.tone }} />{t(m.name)}</button>)}
          </Menu>
          <Menu name={t('Purity')} value={purity} open={menu === 'purity'} onToggle={toggle('purity')}>
            {['', ...PURITIES].map((p) => <button key={p} aria-pressed={purity === p} onClick={pick(() => setPurity(p))}>{p || t('Any purity')}</button>)}
            <p>{t('Sample choices: every piece is shown in both.')}</p>
          </Menu>
          <Menu name={t('Gender')} open={menu === 'gender'} onToggle={toggle('gender')}>
            <p>{t('Not added to the pieces yet.')}</p>
          </Menu>
          <Menu name={t('Diamond carat')} open={menu === 'carat'} onToggle={toggle('carat')}>
            <p>{t('Carat weights have not been added to the pieces yet.')}</p>
          </Menu>
          <Menu name={t('Collection')} value={collections.find((c) => c.slug === collection)?.name} open={menu === 'collection'} onToggle={toggle('collection')}>
            <button aria-pressed={!collection} onClick={pick(() => setCollection(''))}>{t('All collections')}</button>
            {collections.map((c) => <button key={c.slug} aria-pressed={collection === c.slug} onClick={pick(() => setCollection(c.slug))}>{c.name}</button>)}
          </Menu>
        </div>
        <div className="tools-view" role="group" aria-label="Layout">
          <button className={wide ? '' : 'is-on'} aria-pressed={!wide} aria-label="Small tiles" onClick={() => glide(() => setWide(false))}><i /><i /><i /><i /></button>
          <button className={wide ? 'is-on' : ''} aria-pressed={wide} aria-label="Large tiles" onClick={() => glide(() => setWide(true))}><i /><i /></button>
        </div>
        <label className="tools-sort">
          <span className="sr-only">{t('Sort')}</span>
          <select value={sort} onChange={(e) => { const value = e.target.value; glide(() => setSort(value)); }}>
            {SORTS.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        </label>
        <button className="tools-filter" aria-expanded={filtering} onClick={() => setFiltering(true)}>
          {t('More filters')}<span>{used || '+'}</span>
        </button>
      </div>

      <div className={`sieve${filtering ? ' is-open' : ''}`} inert={!filtering}>
        <button className="sieve-shade" aria-label={t('Close')} onClick={() => setFiltering(false)} />
        <aside role="dialog" aria-modal="true" aria-label={t('Filter pieces')}>
          <div className="sieve-head"><h2>{t('Filter')}</h2><button onClick={() => setFiltering(false)}>{t('Close')}</button></div>
          <h3>{t('Kind')}</h3>
          <ul>{TYPES.map((v) => <li key={v}><button aria-pressed={v === type} onClick={() => setType(v)}><i />{t(v)}</button></li>)}</ul>
          <h3>{t('Price')}</h3>
          <ul>{RANGES.map((r, i) => <li key={r.label}><button aria-pressed={i === range} onClick={() => setRange(i)}><i />{t(r.label)}</button></li>)}</ul>
          <div className="sieve-foot">
            <button onClick={clear}>{t('Clear')}</button>
            <button onClick={() => setFiltering(false)}>{t('Show')} ({list.length})</button>
          </div>
        </aside>
      </div>

      {/* A true line only: gifts and offers go here once the business gives them. */}
      <p className="shop-note">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.5S9.500 2 12 7c2.500-5 5-4 5-2.500S15 7 12 7" /></svg>
        <button onClick={() => open({ kind: 'booking' })}>{t('Book a private viewing and see any piece before you buy')}</button>
      </p>

      <div className="grid in">
        {list.map((p, i) => <Tile key={p.slug} product={p} order={i % (wide ? 2 : 4)} colour={colour} />)}
      </div>
      {!list.length && <p className="grid-note">{t('New pieces of this kind are on the way.')}</p>}
    </div>
  );
}
