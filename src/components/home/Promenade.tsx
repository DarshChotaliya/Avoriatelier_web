'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useAutoIndex, useInView, useSeen } from '@/lib/hooks';
import type { Collection } from '@/lib/types';
import { Twinkles, Words } from '../Motion';
import { useUI } from '../UIProvider';

// How each card lies in the pile: rotation, x and y offset (percent), from the top card downwards.
const POSE = [[0, 0, 0], [-6, 12, -3], [7, -11, 3], [-3, 4, 6]];

export function Promenade({ collections }: { collections: Collection[] }) {
  const { t } = useUI();
  const [ref, inView] = useInView<HTMLElement>();
  const seen = useSeen(inView);
  const [index, go] = useAutoIndex(collections.length, 3200, inView);
  if (!collections.length) return null;
  const active = collections[index];
  return (
    <section ref={ref} className={`promenade${seen ? ' seen' : ''}`} id="collections">
      <Twinkles points={[
        { x: '7%', y: '12%', size: 26, delay: 0 }, { x: '18%', y: '24%', size: 14, delay: 0.9 }, { x: '44%', y: '78%', size: 20, delay: 1.7 },
        { x: '92%', y: '18%', size: 30, delay: 0.4 }, { x: '56%', y: '8%', size: 12, delay: 1.3 }, { x: '86%', y: '84%', size: 16, delay: 2.1 },
      ]} />
      <div className="prom-text">
        <p className="eyebrow">{t('Our collections')}</p>
        <Words text={t('The collection promenade')} />
        <div className="prom-active">
          {collections.map((c, i) => (
            <div key={c.slug} className={i === index ? 'is-on' : ''} aria-hidden={i !== index}>
              <h3>{c.name}</h3><p className="kind">{c.kind}</p><p>{c.line}</p>
            </div>
          ))}
        </div>
        <div className="prom-names">
          {collections.map((c, i) => <button key={c.slug} className={i === index ? 'is-on' : ''} onClick={() => go(i)}>{c.name}</button>)}
        </div>
        <Link className="link" href={`/collections/${active.slug}`}>{t('Discover {x}').replace('{x}', active.name)}</Link>
      </div>
      <div className="stack">
        {collections.map((c, i) => {
          const position = (i - index + collections.length) % collections.length;
          const [turn, x, y] = POSE[Math.min(position, POSE.length - 1)];
          return (
            <button key={c.slug} className="stack-card" aria-label={`Show the collection after ${c.name}`} tabIndex={position === 0 ? 0 : -1}
              style={{ transform: `translate(${x}%, ${y}%) rotate(${turn}deg)`, zIndex: collections.length - position }}
              onClick={() => go(index + 1)}>
              <span><Image src={c.image.url} alt={c.image.alt} fill sizes="(max-width: 900px) 60vw, 400px" /></span>
              <strong>{c.name}</strong>
            </button>
          );
        })}
      </div>
    </section>
  );
}
