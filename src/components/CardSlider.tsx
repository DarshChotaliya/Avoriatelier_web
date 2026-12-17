'use client';
import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from '@/lib/hooks';
import type { Product } from '@/lib/types';
import { Icon } from './Icons';
import { ProductCard } from './ProductCard';
import { useUI } from './UIProvider';

/** One row of product cards that slides by itself. A touch, a wheel turn, an arrow or the keyboard pauses it for a few seconds. */
export function CardSlider({ products }: { products: Product[] }) {
  const { t } = useUI();
  const [ref, inView] = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const pause = () => { pausedUntil.current = Date.now() + 6000; };

  const slide = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const behavior = reduced ? 'auto' : 'smooth';
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const atStart = el.scrollLeft <= 4;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    // At either end the row goes round to the other end.
    if (direction === 1 && atEnd) el.scrollTo({ left: 0, behavior });
    else if (direction === -1 && atStart) el.scrollTo({ left: el.scrollWidth, behavior });
    else el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior });
  };

  useEffect(() => {
    if (!inView || reduced || products.length < 2) return;
    const timer = setInterval(() => { if (Date.now() >= pausedUntil.current) slide(1); }, 3000);
    return () => clearInterval(timer);
    // slide only reads refs and the reduced-motion flag
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, products.length]);

  return (
    <div ref={ref} className={`slider${inView ? ' in' : ''}`} role="region" aria-roledescription="carousel" aria-label={t('Newly finished')}
      onPointerDown={pause} onWheel={pause} onKeyDown={pause}>
      <div ref={track} className="slider-track">
        {products.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
      </div>
      <button type="button" className="slider-btn prev" aria-label={t('Previous')} onClick={() => { pause(); slide(-1); }}><Icon name="prev" size={22} /></button>
      <button type="button" className="slider-btn next" aria-label={t('Next')} onClick={() => { pause(); slide(1); }}><Icon name="next" size={22} /></button>
    </div>
  );
}
