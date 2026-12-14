'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { price } from '@/lib/format';
import type { Img, Product } from '@/lib/types';
import { Icon } from './Icons';
import { MetalTint } from './MetalTint';
import { type Choice, METALS, originalMetal, ProductOptions } from './ProductOptions';
import { Shine } from './Shine';
import { useUI } from './UIProvider';

export function ProductView({ product, collectionName, care }: { product: Product; collectionName: string; care: string }) {
  const { addToBag, open, saved, toggleSaved, bag, close, t } = useUI();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<'description' | 'care' | null>('description');
  const stack = useRef<HTMLDivElement>(null);
  const original = originalMetal(product.material);
  const [choice, setChoice] = useState<Choice>({ metal: original, purity: '18KT', size: '12' });
  const [note, setNote] = useState('');
  // A metal with its own photos shows them; one without gets the colour preview over the original.
  const real = choice.metal === original ? undefined : product.metalPhotos?.[choice.metal as 'Yellow' | 'White' | 'Rose'];
  const own = real?.length ? real : null;
  const photos: Img[] = own ?? [product.image, ...(product.worn ? [product.worn] : []), ...product.gallery];
  const slides = photos.length + (product.videoUrl ? 1 : 0);

  // The metal is part of the address, so a shared link opens in the same colour.
  useEffect(() => {
    const metal = new URLSearchParams(window.location.search).get('metal')?.toLowerCase();
    const found = METALS.find((m) => m.name.toLowerCase() === metal);
    if (found) setChoice((c) => ({ ...c, metal: found.name }));
  }, []);
  const choose = (next: Choice) => {
    setChoice(next);
    if (next.metal === choice.metal) return;
    const url = new URL(window.location.href);
    if (next.metal === original) url.searchParams.delete('metal');
    else url.searchParams.set('metal', next.metal.toLowerCase());
    window.history.replaceState(null, '', url);
  };
  const { settings } = useUI();

  const whatsapp = () => {
    const number = settings.phone?.replace(/\D/g, '');
    if (!number) { setNote(t('The WhatsApp number has not been added yet.')); return; }
    const text = `${product.name}, ${choice.metal}, ${choice.purity}${product.category === 'Rings' ? `, size ${choice.size}` : ''}: ${window.location.href}`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: product.name, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setNote(t('Link copied.')); }
    } catch { /* closed without sharing */ }
  };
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
  }, [slides]);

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
            <figure key={i} className={i === 0 ? 'in' : ''}>
              <Image key={photo.url} src={photo.url} alt={photo.alt} fill priority={i === 0} sizes="(max-width: 900px) 100vw, 50vw" />
              {/* Not on the model photo, where skin and clothes would change colour too. */}
              {!own && photo !== product.worn && <MetalTint src={photo.url} metal={choice.metal} original={original} />}
              {photo !== product.worn && <Shine key={`shine-${photo.url}`} src={photo.url} />}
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
          <p className="opt-line">{product.material.replace(/^(White|Rose|Yellow) finish/, `${choice.metal} finish`)}{collectionName ? ` · ${collectionName}` : ''}</p>
          <p className="opt-price">{t(price(product.price))}</p>
          <ProductOptions product={product} choice={choice} onChange={choose} />
          {!product.available && <p className="error">{t('This piece has been sold. We can make one for you.')}</p>}
          <div className="opt-actions">
            <button className="pdp-add" onClick={() => (buyable ? addToBag(product.slug) : open({ kind: 'booking', product: product.slug }))}>
              {!buyable ? t('Enquire') : inBag ? t('In your bag') : t('Add to cart')}
            </button>
            <button className="opt-whatsapp" onClick={whatsapp}>WhatsApp</button>
            <button className="pdp-save" aria-pressed={isSaved} aria-label={t('Save the piece')} onClick={() => toggleSaved(product.slug)}><Icon name="heart" size={20} /></button>
            <button className="pdp-save" aria-label={t('Share')} onClick={share}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" /></svg>
            </button>
          </div>
          {note && <p className="opt-note" role="status">{note}</p>}
          {buyable && (
            <>
              <button className="btn" onClick={() => { addToBag(product.slug); close(); router.push('/checkout'); }}>{t('Buy now')}</button>
              <button className="link" onClick={() => open({ kind: 'booking', product: product.slug })}>{t('Book a viewing of this piece')}</button>
            </>
          )}
          <dl className="pdp-boxes">
            {product.specs.map((spec) => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}
          </dl>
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
