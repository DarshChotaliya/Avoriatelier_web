'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef } from 'react';
import { coverPoint } from '@/lib/cover';
import { useAutoIndex, useInView, useSeen } from '@/lib/hooks';
import type { Home } from '@/lib/types';
import { Star } from '../Icons';
import { Words } from '../Motion';

const FOCUS: [number, number] = [0.5, 0.47];
const GLINTS = [[0.478, 0.37], [0.522, 0.466], [0.444, 0.55], [0.556, 0.548], [0.422, 0.418], [0.665, 0.5], [0.302, 0.568], [0.375, 0.545]];

export function LightStudy({ data }: { data: Home['light'] }) {
  const [ref, inView] = useInView<HTMLElement>();
  const seen = useSeen(inView);
  const lens = useRef<HTMLDivElement>(null);
  const [index, go] = useAutoIndex(data.items.length, 3000, inView);
  const hand = useRef(0); // until this time the visitor's own pointer keeps the light

  // Moves the light and lets the stars near it flare, directly on the elements (no re-render).
  const shine = useCallback((x: number, y: number) => {
    const node = lens.current;
    if (!node) return;
    node.style.setProperty('--x', `${x}px`);
    node.style.setProperty('--y', `${y}px`);
    const reach = Math.max(90, node.clientWidth * 0.17);
    node.querySelectorAll<HTMLElement>('.fire').forEach((star) => {
      const near = Math.max(0, 1 - Math.hypot(parseFloat(star.style.left) - x, parseFloat(star.style.top) - y) / reach);
      star.style.opacity = String(near > 0.1 ? Math.min(1, near + 0.25) : 0);
      star.style.transform = `translate(-50%, -50%) scale(${0.35 + near})`;
    });
  }, []);

  const pointFor = useCallback((nx: number, ny: number) => {
    // The resize observer can still fire after the lens has left the page.
    const node = lens.current;
    if (!node) return { x: 0, y: 0 };
    return coverPoint({ w: node.clientWidth, h: node.clientHeight }, { w: data.image.width ?? 1200, h: data.image.height ?? 800 }, FOCUS)(nx, ny);
  }, [data.image]);

  const current = useRef(index);
  current.current = index;

  useEffect(() => {
    const node = lens.current;
    if (!node) return;
    const place = () => {
      node.querySelectorAll<HTMLElement>('.fire').forEach((star, i) => {
        const p = pointFor(GLINTS[i][0], GLINTS[i][1]);
        star.style.left = `${p.x}px`;
        star.style.top = `${p.y}px`;
      });
      const item = data.items[current.current];
      const p = pointFor(item.x, item.y);
      shine(p.x, p.y);
    };
    const observer = new ResizeObserver(place);
    observer.observe(node);
    return () => observer.disconnect();
  }, [data.items, pointFor, shine]);

  useEffect(() => {
    if (performance.now() < hand.current) return;
    const item = data.items[index];
    const p = pointFor(item.x, item.y);
    shine(p.x, p.y);
  }, [index, data.items, pointFor, shine]);

  return (
    <section ref={ref} className={`fire-study${seen ? ' seen' : ''}`}>
      <header>
        <p className="eyebrow">{data.eyebrow}</p>
        <Words text={data.title} />
        <p className="lead">{data.lead}</p>
      </header>
      <div
        ref={lens}
        className="lens"
        onPointerMove={(e) => {
          hand.current = performance.now() + 2500;
          const rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.classList.add('by-hand');
          shine(e.clientX - rect.left, e.clientY - rect.top);
        }}
        onPointerLeave={(e) => e.currentTarget.classList.remove('by-hand')}
      >
        <Image className="dim" src={data.image.url} alt={data.image.alt} fill sizes="(max-width: 900px) 100vw, 1100px" />
        <Image className="lit" src={data.image.url} alt="" fill sizes="(max-width: 900px) 100vw, 1100px" />
        {GLINTS.map((_, i) => <span key={i} className="fire" aria-hidden="true"><Star /></span>)}
        <span className="lens-ring" aria-hidden="true" />
      </div>
      <div className="four">
        {data.items.map((item, i) => (
          <button key={item.label} className={i === index ? 'is-on' : ''}
            onClick={() => { hand.current = 0; go(i); const p = pointFor(item.x, item.y); shine(p.x, p.y); }}>
            {item.label}
          </button>
        ))}
      </div>
      <p className="four-text" key={index}>{data.items[index].text}</p>
    </section>
  );
}
