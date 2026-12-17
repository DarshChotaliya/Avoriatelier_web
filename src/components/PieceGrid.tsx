'use client';
import { useState } from 'react';
import type { Product } from '@/lib/types';
import { CardGrid } from './CardGrid';
import { CardSlider } from './CardSlider';
import { useUI } from './UIProvider';

const TYPES = ['All', 'Rings', 'Earrings', 'Necklaces', 'Bracelets'];

export function PieceGrid({ products, initialType = 'All', limit, slide }: { products: Product[]; initialType?: string; limit?: number; slide?: boolean }) {
  const { t: tr } = useUI();
  const [type, setType] = useState(TYPES.includes(initialType) ? initialType : 'All');
  const list = products.filter((p) => type === 'All' || p.category === type).slice(0, limit);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter pieces">
        {TYPES.map((t) => <button key={t} className={t === type ? 'is-on' : ''} aria-pressed={t === type} onClick={() => setType(t)}>{tr(t)}</button>)}
      </div>
      {slide ? <CardSlider key={type} products={list} /> : <CardGrid key={type} products={list} />}
      {!list.length && <p className="grid-note">{tr('New pieces of this kind are on the way.')}</p>}
    </>
  );
}
