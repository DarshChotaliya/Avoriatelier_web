import Image from 'next/image';
import Link from 'next/link';
import type { Titled } from '@/lib/types';
import { Reveal } from './Motion';

/** Columns of short texts that rise one after another. */
export function Columns({ items, numbered = false }: { items: Titled[]; numbered?: boolean }) {
  return (
    <ol className={`columns cols-${Math.min(items.length, 4)}`}>
      {items.map((item, i) => (
        <li key={item.title}>
          <Reveal delay={(i % 4) * 0.1}>
            {numbered && <b>{String(i + 1).padStart(2, '0')}</b>}
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function SectionTitle({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return <header className="center section-title">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></header>;
}

export function PageIntro({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return <header className="center"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="intro">{intro}</p></header>;
}

export function Questions({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>
      ))}
    </div>
  );
}

/** A closing band that leads to a viewing or the contact page. */
export function Invite({ image, title, text, href, label }: { image: string; title: string; text: string; href: string; label: string }) {
  return (
    <section className="invite">
      <Image src={image} alt="" fill sizes="100vw" />
      <Reveal><h2>{title}</h2><p>{text}</p><Link className="btn light" href={href}>{label}</Link></Reveal>
    </section>
  );
}
