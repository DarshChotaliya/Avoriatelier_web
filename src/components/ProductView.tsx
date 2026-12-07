'use client';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { price } from '@/lib/format';
import type { Img, Product } from '@/lib/types';
import { useUI } from './UIProvider';

export function ProductView({ product, collectionName }: { product: Product; collectionName: string }) {
  const { addToBag, open, saved, toggleSaved, bag, close, t } = useUI();
  const router = useRouter();
  const photos: Img[] = [product.image, ...(product.worn ? [product.worn] : []), ...product.gallery];
  const [index, setIndex] = useState(0);
  const video = product.videoUrl && index === photos.length;
  const buyable = product.price != null && product.available;

  return (
    <div className="product">
      <div className="product-media">
        <div className="product-stage"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--zx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
            e.currentTarget.style.setProperty('--zy', `${((e.clientY - rect.top) / rect.height) * 100}%`);
          }}>
          {video
            ? <video src={product.videoUrl!} controls autoPlay muted loop playsInline />
            : <Image key={photos[index].url} src={photos[index].url} alt={photos[index].alt} fill priority sizes="(max-width: 900px) 100vw, 720px" />}
        </div>
        {(photos.length > 1 || product.videoUrl) && (
          <div className="thumbs">
            {photos.map((photo, i) => (
              <button key={photo.url} className={i === index ? 'is-on' : ''} onClick={() => setIndex(i)} aria-label={`Photo ${i + 1}`}>
                <Image src={photo.url} alt="" fill sizes="90px" />
              </button>
            ))}
            {product.videoUrl && <button className={video ? 'is-on' : ''} onClick={() => setIndex(photos.length)}>Video</button>}
          </div>
        )}
      </div>
      <div className="product-info">
        <p className="eyebrow">{collectionName}</p>
        <h1>{product.name}</h1>
        <p className="muted">{product.material}</p>
        <p className="product-price">{t(price(product.price))}</p>
        {!product.available && <p className="error">{t('This piece has been sold. We can make one for you.')}</p>}
        <p className="product-text">{product.description}</p>
        <div className="product-actions">
          {buyable && (
            <>
              <button className="btn solid" onClick={() => addToBag(product.slug)}>{bag.some((l) => l.slug === product.slug) ? t('In your bag') : t('Add to bag')}</button>
              <button className="btn" onClick={() => { addToBag(product.slug); close(); router.push('/checkout'); }}>{t('Buy now')}</button>
            </>
          )}
          <button className={buyable ? 'link' : 'btn solid'} onClick={() => open({ kind: 'booking', product: product.slug })}>
            {buyable ? t('Book a viewing of this piece') : t('Enquire about this piece')}
          </button>
          <button className="link" onClick={() => toggleSaved(product.slug)}>{saved.includes(product.slug) ? t('Saved') : t('Save the piece')}</button>
        </div>
        <h2>{t('Particulars')}</h2>
        <dl>{product.specs.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
      </div>
    </div>
  );
}
