'use client';
import Image from 'next/image';
import Link from 'next/link';
import type { Home } from '@/lib/types';
import { useInView } from '@/lib/hooks';
import { Gem } from '../Icons';
import { Reveal, Twinkles, Words } from '../Motion';
import { useUI } from '../UIProvider';

export function Statement({ data }: { data: Home['statement'] }) {
  const [ref, inView] = useInView<HTMLElement>({ once: true });
  return (
    <section ref={ref} className="statement">
      <div className={`gem-wrap${inView ? ' in' : ''}`}>
        <Gem className="gem" />
        <Twinkles points={[{ x: '46%', y: '-18%', size: 22, delay: 0.4 }, { x: '-30%', y: '58%', size: 16, delay: 1.3 }, { x: '116%', y: '78%', size: 12, delay: 2 }]} />
      </div>
      <Reveal><p className="eyebrow">{data.eyebrow}</p></Reveal>
      <Words text={data.text} />
      <Reveal delay={0.2}><Link className="link" href="/atelier">{data.linkLabel}</Link></Reveal>
    </section>
  );
}

export function Journal({ data }: { data: Home['journal'] }) {
  const { t } = useUI();
  return (
    <section className="journal">
      <header className="center"><Words text={data.title} /></header>
      <div className="notes">
        {data.notes.slice(0, 3).map((note, i) => (
          <Reveal key={note.slug} delay={i * 0.12}>
            <Link className="note" href={`/journal/${note.slug}`}>
              <span><Image src={note.image.url} alt={note.image.alt} fill sizes="(max-width: 900px) 72vw, 420px" /></span>
              <em>{note.kind}</em>
              <strong>{note.title}</strong>
            </Link>
          </Reveal>
        ))}
      </div>
      <p className="journal-all"><Link className="link" href="/journal">{t('All notes')}</Link></p>
    </section>
  );
}
