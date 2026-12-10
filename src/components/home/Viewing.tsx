'use client';
import Image from 'next/image';
import type { Home } from '@/lib/types';
import { useInView } from '@/lib/hooks';
import { Reveal, SparkleTrail, Twinkles, Words } from '../Motion';
import { useUI } from '../UIProvider';

export function Viewing({ data }: { data: Home['viewing'] }) {
  const { open } = useUI();
  const [ref, seen] = useInView<HTMLElement>({ once: true });
  return (
    <section ref={ref} className={`viewing${seen ? ' seen' : ''}`}>
      <div className="blinds" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--n': i } as React.CSSProperties} />)}
      </div>
      <figure><div><Image src={data.image.url} alt={data.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" /></div></figure>
      <div className="viewing-text">
        <Twinkles points={[{ x: '9%', y: '16%', size: 22, delay: 0 }, { x: '88%', y: '26%', size: 12, delay: 1.1 }, { x: '80%', y: '82%', size: 18, delay: 0.6 }]} />
        <SparkleTrail />
        <p className="eyebrow">{data.eyebrow}</p>
        <Words text={data.title} />
        <Reveal><p className="lead">{data.text}</p></Reveal>
        <Reveal delay={0.1}><button className="btn light" onClick={() => open({ kind: 'booking' })}>{data.buttonLabel}</button></Reveal>
      </div>
    </section>
  );
}
