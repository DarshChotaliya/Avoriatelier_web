'use client';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useInView } from '@/lib/hooks';
import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';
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
function Tile({ product, order }: { product: Product; order: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true });
  return (
    <div ref={ref} className={`tile${inView ? ' in' : ''}`} style={{ '--col': order, viewTransitionName: `tile-${product.slug}` } as React.CSSProperties}>
      <ProductCard product={product} />
    </div>
  );
}

/** The jewellery list: column switch, sort, a filter drawer and the tiles. */
export function Catalogue({ products, initialType = 'All' }: { products: Product[]; initialType?: string }) {
  const { t } = useUI();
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
  const list = products.filter((p) => (type === 'All' || p.category === type) && (range === 0 || (p.price != null && p.price >= min && p.price <= max)));
  if (sort !== 'featured') {
    // Pieces without a price stay last in both orders.
    const rank = (p: Product) => p.price ?? (sort === 'low' ? Number.MAX_SAFE_INTEGER : -1);
    list.sort((a, b) => (sort === 'low' ? rank(a) - rank(b) : rank(b) - rank(a)));
  }
  const used = (type !== 'All' ? 1 : 0) + (range !== 0 ? 1 : 0);

  return (
    <div className={`catalogue${wide ? ' is-wide' : ''}`}>
      <div className="tools">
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
          {t('Filter pieces')}<span>{used || '+'}</span>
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
            <button onClick={() => { setType('All'); setRange(0); }}>{t('Clear')}</button>
            <button onClick={() => setFiltering(false)}>{t('Show')} ({list.length})</button>
          </div>
        </aside>
      </div>

      <div className="grid in">
        {list.map((p, i) => <Tile key={p.slug} product={p} order={i % (wide ? 2 : 4)} />)}
      </div>
      {!list.length && <p className="grid-note">{t('New pieces of this kind are on the way.')}</p>}
    </div>
  );
}
