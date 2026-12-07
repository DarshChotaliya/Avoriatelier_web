'use client';
import Image from 'next/image';
import { price } from '@/lib/format';
import { useAutoIndex, useInView, useSeen } from '@/lib/hooks';
import type { Home } from '@/lib/types';
import { useUI } from '../UIProvider';

export function Signature({ items }: { items: Home['signature'] }) {
  const { find, open, t } = useUI();
  const list = items.flatMap((item) => {
    const piece = find(item.product);
    return piece ? [{ ...item, piece }] : [];
  });
  const [ref, inView] = useInView<HTMLElement>();
  const seen = useSeen(inView);
  const [index, go] = useAutoIndex(list.length, 3400, inView);
  if (!list.length) return null;
  const view = () => open({ kind: 'quick', product: list[index].product });
  return (
    <section ref={ref} className={`signature${seen ? ' seen' : ''}`} aria-label="Signature pieces">
      <div className="sig-card">
        <p className="eyebrow">{t('Signature pieces')}</p>
        <button className="sig-view" onClick={view} aria-label={`View ${list[index].piece.name}`}>
          {list.map((item, i) => (
            <span key={item.product} className={i === index ? 'is-on' : ''}>
              <Image src={item.piece.image.url} alt={item.piece.image.alt} fill sizes="(max-width: 900px) 70vw, 440px" />
            </span>
          ))}
        </button>
        <div className="sig-texts" aria-live="polite">
          {list.map((item, i) => (
            <div key={item.product} className={i === index ? 'is-on' : ''} aria-hidden={i !== index}>
              <h3>{item.piece.name}</h3>
              <p className="muted">{item.piece.material}</p>
              <p>{t(price(item.piece.price))}</p>
            </div>
          ))}
        </div>
        <button className="link" onClick={view}>{t('View the piece')}</button>
        <div className="dots">
          {list.map((item, i) => (
            <button key={item.product} className={i === index ? 'is-on' : ''} aria-label={`Show ${item.piece.name}`} onClick={() => go(i)} />
          ))}
        </div>
      </div>
      <div className="sig-models">
        {list.map((item, i) => (
          <span key={item.product} className={i === index ? 'is-on' : ''}>
            <Image src={item.image.url} alt={item.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectPosition: item.focus }} />
          </span>
        ))}
      </div>
    </section>
  );
}
