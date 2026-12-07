'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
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
  const [progress, setProgress] = useState(0.35);
  const [section, seen] = useInView<HTMLElement>({ once: true });

  const update = () => {
    const node = rail.current;
    if (node) setProgress(Math.min(1, (node.scrollLeft + node.clientWidth) / node.scrollWidth));
  };
  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const step = (direction: number) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * 0.7, behavior: 'smooth' });
  const release = () => { drag.current = null; rail.current?.classList.remove('dragging'); };

  return (
    <section ref={section} className={`creations${seen ? ' seen' : ''}`}>
      <header className="center"><Words text={t('Our creations')} /><p className="lead">{t('Choose where to begin')}</p></header>
      <div
        ref={rail}
        className="rail"
        onScroll={update}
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
        onPointerLeave={release}
      >
        {items.map((item) => {
          const piece = find(item.product);
          if (!piece) return null;
          return (
            <button key={item.label} className="rail-card" onClick={() => { if (!moved.current) open({ kind: 'quick', product: piece.slug }); }}>
              <span><Image src={piece.image.url} alt={piece.image.alt} fill sizes="(max-width: 900px) 60vw, 380px" draggable={false} /></span>
              <strong>{item.label}</strong>
            </button>
          );
        })}
      </div>
      <div className="rail-ctrl">
        <button aria-label="Previous" onClick={() => step(-1)}><Icon name="prev" size={18} /></button>
        <span><i style={{ width: `${progress * 100}%` }} /></span>
        <button aria-label="Next" onClick={() => step(1)}><Icon name="next" size={18} /></button>
      </div>
    </section>
  );
}
