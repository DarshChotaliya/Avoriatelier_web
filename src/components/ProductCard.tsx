'use client';
import Image from 'next/image';
import Link from 'next/link';
import { price } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Icon } from './Icons';
import { useUI } from './UIProvider';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { open, saved, toggleSaved, t } = useUI();
  const isSaved = saved.includes(product.slug);
  return (
    <article className="card" style={{ animationDelay: `${(index % 8) * 0.11}s` }}>
      <div className={`card-media${product.worn ? ' has-worn' : ''}`}>
        <Link href={`/jewellery/${product.slug}`} aria-label={product.name} tabIndex={-1}>
          <Image className="main" src={product.image.url} alt={product.image.alt} fill sizes="(max-width: 900px) 48vw, 330px" />
          {product.worn && <Image className="worn" src={product.worn.url} alt={product.worn.alt} fill sizes="(max-width: 900px) 48vw, 330px" />}
        </Link>
        <button className={`card-heart${isSaved ? ' is-on' : ''}`} aria-pressed={isSaved} aria-label={`Save ${product.name}`} onClick={() => toggleSaved(product.slug)}>
          <Icon name="heart" size={20} />
        </button>
        {!product.available && <em className="sold">{t('Sold')}</em>}
        <button className="card-quick" onClick={() => open({ kind: 'quick', product: product.slug })}>{t('Quick view')}</button>
      </div>
      <h3><Link href={`/jewellery/${product.slug}`}>{product.name}</Link></h3>
      <p className="muted">{product.material}</p>
      <p className="card-price">{t(price(product.price))}</p>
    </article>
  );
}
