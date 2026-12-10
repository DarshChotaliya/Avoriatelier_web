'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Home } from '@/lib/types';
import { useInView } from '@/lib/hooks';
import { Icon } from '../Icons';
import { Words } from '../Motion';
import { useUI } from '../UIProvider';

export function Creations({ items }: { items: Home['categories'] }) {
  const { find, open, t } = useUI();
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const moved = useRef(false);
  const [section, seen] = useInView<HTMLElement>({ once: true });

  const step = (direction: number) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * 0.7, behavior: 'smooth' });
  // The strip moves on by one photo every few seconds, and waits while the visitor is using it.
  const busy = useRef(false);
  useEffect(() => {
    if (!seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      const node = rail.current;
      const card = node?.firstElementChild as HTMLElement | null;
      if (!node || !card || busy.current || document.hidden) return;
      if (node.scrollLeft + node.clientWidth >= node.scrollWidth - 4) node.scrollTo({ left: 0, behavior: 'smooth' });
      else node.scrollBy({ left: card.offsetWidth, behavior: 'smooth' });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [seen]);
  const release = () => { drag.current = null; rail.current?.classList.remove('dragging'); };

  return (
    <section ref={section} className={`creations${seen ? ' seen' : ''}`}>
      <header className="creations-head">
        <div><Words text={t('Our creations')} /><p className="lead">{t('Choose where to begin')}</p></div>
        <div className="creations-arrows">
          <button type="button" aria-label="Previous" onClick={() => step(-1)}><Icon name="prev" size={18} /></button>
          <button type="button" aria-label="Next" onClick={() => step(1)}><Icon name="next" size={18} /></button>
        </div>
      </header>
      <div
        ref={rail}
        className="rail"
        onPointerEnter={() => { busy.current = true; }}
        onTouchStart={() => { busy.current = true; }}
        onTouchEnd={() => { busy.current = false; }}
        onFocus={() => { busy.current = true; }}
        onBlur={() => { busy.current = false; }}
        onPointerDown={(e) => {
          moved.current = false;
          if (e.pointerType === 'mouse') drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 5) { moved.current = true; e.currentTarget.classList.add('dragging'); }
          e.currentTarget.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={release}
        onPointerLeave={() => { busy.current = false; release(); }}
      >
        {items.map((item, i) => {
          const piece = find(item.product);
          if (!piece) return null;
          return (
            <button key={item.label} style={{ '--n': i % 4 } as React.CSSProperties} className="rail-card" onClick={() => { if (!moved.current) open({ kind: 'quick', product: piece.slug }); }}>
              <span><Image src={(piece.worn ?? piece.image).url} alt={(piece.worn ?? piece.image).alt} fill sizes="(max-width: 900px) 70vw, 25vw" draggable={false} /></span>
              <strong>{item.label}<small>{piece.name}</small></strong>
            </button>
          );
        })}
      </div>
    </section>
  );
}
