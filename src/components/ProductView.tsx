'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { price } from '@/lib/format';
import type { Img, Product } from '@/lib/types';
import { Icon } from './Icons';
import { useUI } from './UIProvider';

export function ProductView({ product, collectionName, care }: { product: Product; collectionName: string; care: string }) {
  const { addToBag, open, saved, toggleSaved, bag, close, t } = useUI();
  const router = useRouter();
  const photos: Img[] = [product.image, ...(product.worn ? [product.worn] : []), ...product.gallery];
  const slides = photos.length + (product.videoUrl ? 1 : 0);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<'description' | 'care' | null>('description');
  const stack = useRef<HTMLDivElement>(null);
  const buyable = product.price != null && product.available;
  const inBag = bag.some((l) => l.slug === product.slug);
  const isSaved = saved.includes(product.slug);

  // Each photo appears as it reaches the middle of the screen, and the dots follow it.
  useEffect(() => {
    const items = [...(stack.current?.children ?? [])];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        setIndex(items.indexOf(entry.target));
      }
    }, { threshold: 0.55 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const go = (i: number) => stack.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });

  return (
    <div className="pdp">
      <div className="pdp-media">
        {slides > 1 && (
          <div className="pdp-dots">
            {Array.from({ length: slides }, (_, i) => (
              <button key={i} className={i === index ? 'is-on' : ''} onClick={() => go(i)} aria-label={`Photo ${i + 1}`} />
            ))}
          </div>
        )}
        <div className="pdp-stack" ref={stack}>
          {photos.map((photo, i) => (
            <figure key={photo.url} className={i === 0 ? 'in' : ''}>
              <Image src={photo.url} alt={photo.alt} fill priority={i === 0} sizes="(max-width: 900px) 100vw, 50vw" />
            </figure>
          ))}
          {product.videoUrl && <figure><video src={product.videoUrl} controls muted loop playsInline /></figure>}
        </div>
      </div>
      <div className="pdp-side">
        <span className="pdp-line" aria-hidden="true" style={{ height: `${100 / slides}%`, translate: `0 ${index * 100}%` }} />
        <div className="pdp-info">
          <Link className="pdp-kind" href={`/jewellery?type=${product.category}`}>{t(product.category)}</Link>
          <h1>{product.name}</h1>
          {collectionName && <p className="pdp-from">{collectionName}</p>}
          <dl className="pdp-boxes">
            {product.specs.map((spec) => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}
          </dl>
          {product.category === 'Rings' && <p className="pdp-size">{t('Not sure of your size?')} <Link href="/guides/ring-size">{t('Ring size guide')}</Link></p>}
          {!product.available && <p className="error">{t('This piece has been sold. We can make one for you.')}</p>}
          <div className="pdp-buy">
            <button className="pdp-save" aria-pressed={isSaved} aria-label={t('Save the piece')} onClick={() => toggleSaved(product.slug)}>
              <Icon name="heart" size={20} />
            </button>
            <button className="pdp-add" onClick={() => (buyable ? addToBag(product.slug) : open({ kind: 'booking', product: product.slug }))}>
              <span>{!buyable ? t('Enquire') : inBag ? t('In your bag') : t('Add to bag')}</span>
              <span>{t(price(product.price))}</span>
            </button>
          </div>
          {buyable && (
            <>
              <button className="btn" onClick={() => { addToBag(product.slug); close(); router.push('/checkout'); }}>{t('Buy now')}</button>
              <button className="link" onClick={() => open({ kind: 'booking', product: product.slug })}>{t('Book a viewing of this piece')}</button>
            </>
          )}
          <div className="pdp-tabs">
            <button aria-pressed={tab === 'description'} onClick={() => setTab('description')}>{t('Description')}</button>
            <button aria-pressed={tab === 'care'} onClick={() => setTab('care')}>{t('Care instructions')}</button>
          </div>
          <p className="pdp-text">{tab === 'care' ? care : product.description}</p>
        </div>
      </div>
    </div>
  );
}
