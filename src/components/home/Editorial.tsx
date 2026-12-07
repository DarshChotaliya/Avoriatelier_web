'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { useInView } from '@/lib/hooks';
import type { Home } from '@/lib/types';
import { Reveal, Words } from '../Motion';

export function Editorial({ data }: { data: Home['editorial'] }) {
  const [ref, seen] = useInView<HTMLElement>({ once: true });
  // Parallax: the photo and the ring card move at different speeds from the page.
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      node.style.setProperty('--shift', String((rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [ref]);
  return (
    <section ref={ref} className={`editorial${seen ? ' seen' : ''}`}>
      <figure className="editorial-main">
        <div><Image src={data.image.url} alt={data.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
      </figure>
      <div className="editorial-side">
        <div className="ring-card"><div><Image src={data.productImage.url} alt={data.productImage.alt} fill sizes="(max-width: 900px) 70vw, 420px" /></div></div>
        <p className="eyebrow">{data.eyebrow}</p>
        <Words text={data.title} />
        <Reveal><p className="lead">{data.text}</p></Reveal>
        <Reveal delay={0.1}><Link className="link" href={`/collections/${data.collection}`}>{data.linkLabel}</Link></Reveal>
      </div>
    </section>
  );
}
