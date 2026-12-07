'use client';
import { useEffect, useRef } from 'react';
import { useInView } from '@/lib/hooks';
import { Star } from './Icons';

/** Fades and lifts its content in the first time it scrolls into view. */
export function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true });
  return <div ref={ref} className={`reveal${inView ? ' in' : ''} ${className}`} style={{ transitionDelay: `${delay}s` }}>{children}</div>;
}

/** A heading whose words rise one after another. */
export function Words({ text, as: Tag = 'h2', className = '' }: { text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string }) {
  const [ref, inView] = useInView<HTMLHeadingElement>({ once: true });
  return (
    <Tag ref={ref} className={`words${inView ? ' in' : ''} ${className}`}>
      {text.split(' ').map((word, i) => (
        <span key={`${word}-${i}`}><i style={{ transitionDelay: `${i * 0.055}s` }}>{word}</i>{' '}</span>
      ))}
    </Tag>
  );
}

/** Small stars that follow the mouse over the surrounding section (mouse only, never with reduced motion). */
export function SparkleTrail() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current;
    const host = layer?.parentElement;
    if (!layer || !host || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let last = 0;
    const onMove = (e: PointerEvent) => {
      if (e.timeStamp - last < 70 || layer.childElementCount > 24) return;
      last = e.timeStamp;
      const rect = host.getBoundingClientRect();
      const star = document.createElement('i');
      const size = 6 + Math.random() * 12;
      star.style.cssText = `left:${e.clientX - rect.left + (Math.random() * 30 - 15)}px;top:${e.clientY - rect.top + (Math.random() * 30 - 15)}px;width:${size}px;height:${size}px`;
      star.addEventListener('animationend', () => star.remove());
      layer.appendChild(star);
    };
    host.addEventListener('pointermove', onMove);
    return () => host.removeEventListener('pointermove', onMove);
  }, []);
  return <div ref={ref} className="trail" aria-hidden="true" />;
}

export function Twinkles({ points }: { points: { x: string; y: string; size: number; delay: number }[] }) {
  return (
    <>
      {points.map((p, i) => (
        <span key={i} className="twinkle" style={{ left: p.x, top: p.y, width: p.size, height: p.size, animationDelay: `${p.delay}s` }}><Star /></span>
      ))}
    </>
  );
}
