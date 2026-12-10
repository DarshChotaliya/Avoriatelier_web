'use client';
import Image from 'next/image';
import Link from 'next/link';
import { price } from '@/lib/format';
import type { Home } from '@/lib/types';
import { useInView } from '@/lib/hooks';
import { Reveal, Words } from '../Motion';
import { useUI } from '../UIProvider';

// The piece shown beside the model photo, which is wearing it.
const WORN = { photo: '/img/avori/a0.jpg', product: 'leaf-necklace' };

export function Statement({ data }: { data: Home['statement'] }) {
  const { find, t } = useUI();
  const [ref, seen] = useInView<HTMLElement>({ once: true });
  const piece = find(WORN.product);
  return (
    <section ref={ref} className={`find${seen ? ' seen' : ''}`}>
      <div className="find-photo"><Image src={WORN.photo} alt={piece?.worn?.alt ?? ''} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
      <div className="find-side">
        <p className="eyebrow">{data.eyebrow}</p>
        <Words text={data.text} />
        {piece && (
          <Reveal>
            <Link className="find-piece" href={`/jewellery/${piece.slug}`}>
              <span><Image src={piece.image.url} alt={piece.image.alt} fill sizes="(max-width: 900px) 70vw, 340px" /></span>
              <strong>{piece.name}</strong>
              <em>{t(price(piece.price))}</em>
            </Link>
          </Reveal>
        )}
        <Reveal delay={0.1}><Link className="link" href="/atelier">{data.linkLabel}</Link></Reveal>
      </div>
    </section>
  );
}

const SIDES = [['/img/avori/a52.jpg', 'Pearl ring worn on the hand'], ['/img/avori/a62.jpg', 'Line bracelet worn on the wrist']] as const;

export function Journal({ data }: { data: Home['journal'] }) {
  const { t } = useUI();
  const [ref, seen] = useInView<HTMLElement>({ once: true });
  const photo = ([src, alt]: readonly [string, string]) => (
    <div className="duo-photo"><Image src={src} alt={alt} fill sizes="(max-width: 900px) 50vw, 30vw" /></div>
  );
  return (
    <section ref={ref} className={`duo${seen ? ' seen' : ''}`}>
      {photo(SIDES[0])}
      <div className="duo-mid">
        <h2>{data.title}</h2>
        {data.notes.slice(0, 2).map((note, i) => (
          <Reveal key={note.slug} delay={0.1 + i * 0.15}>
            <Link className="duo-note" href={`/journal/${note.slug}`}>
              <h3>{note.title}</h3>
              <em>{note.kind}</em>
            </Link>
          </Reveal>
        ))}
        <Link className="link" href="/journal">{t('All notes')}</Link>
      </div>
      {photo(SIDES[1])}
    </section>
  );
}
