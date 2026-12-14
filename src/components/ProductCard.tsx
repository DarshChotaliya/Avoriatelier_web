'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { price } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Icon } from './Icons';
import { MetalTint } from './MetalTint';
import { METALS, originalMetal } from './ProductOptions';
import { useUI } from './UIProvider';

/** `colour` is a metal chosen for the whole list; a card's own swatches override it. */
export function ProductCard({ product, index = 0, colour = '' }: { product: Product; index?: number; colour?: string }) {
  const { open, saved, toggleSaved, t } = useUI();
  const isSaved = saved.includes(product.slug);
  const original = originalMetal(product.material);
  const [picked, setPicked] = useState({ metal: '', colour });
  // Choosing a colour for the whole list sets every card again.
  if (picked.colour !== colour) setPicked({ metal: '', colour });
  const metal = picked.metal || colour || original;
  const real = metal === original ? undefined : product.metalPhotos?.[metal as 'Yellow' | 'White' | 'Rose']?.[0];
  const main = real ?? product.image;
  const href = `/jewellery/${product.slug}${metal === original ? '' : `?metal=${metal.toLowerCase()}`}`;
  return (
    <article className="card" style={{ animationDelay: `${(index % 8) * 0.11}s` }}>
      <div className={`card-media${product.worn ? ' has-worn' : ''}`}>
        <Link href={href} aria-label={product.name} tabIndex={-1}>
          <Image className="main" src={main.url} alt={main.alt} fill sizes="(max-width: 900px) 48vw, 330px" />
          {!real && metal !== original && <MetalTint src={product.image.url} metal={metal} original={original} max={700} />}
          {product.worn && <Image className="worn" src={product.worn.url} alt={product.worn.alt} fill sizes="(max-width: 900px) 48vw, 330px" />}
        </Link>
        <button className={`card-heart${isSaved ? ' is-on' : ''}`} aria-pressed={isSaved} aria-label={`Save ${product.name}`} onClick={() => toggleSaved(product.slug)}>
          <Icon name="heart" size={20} />
        </button>
        {!product.available && <em className="sold">{t('Sold')}</em>}
        <button className="card-quick" onClick={() => open({ kind: 'quick', product: product.slug })}>{t('Quick view')}</button>
      </div>
      <h3><Link href={href}>{product.name}</Link></h3>
      <p className="muted">{product.material}</p>
      <p className="card-price">{t(price(product.price))}</p>
      <div className="card-metals" role="group" aria-label={t('Metal colour')}>
        {METALS.map((m) => (
          <button key={m.name} type="button" aria-pressed={metal === m.name} aria-label={`${t(m.name)}: ${product.name}`} title={t(m.name)} style={{ '--tone': m.tone } as React.CSSProperties} onClick={() => setPicked({ metal: m.name, colour })} />
        ))}
      </div>
    </article>
  );
}
