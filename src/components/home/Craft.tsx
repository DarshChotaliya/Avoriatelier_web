'use client';
import Image from 'next/image';
import type { Home } from '@/lib/types';
import { useInView } from '@/lib/hooks';
import { Words } from '../Motion';

const pad = (n: number) => String(n).padStart(2, '0');

function Step({ step, n }: { step: Home['craft']['steps'][number]; n: number }) {
  const [ref, seen] = useInView<HTMLLIElement>({ once: true });
  return (
    <li ref={ref} className={`make-step${seen ? ' seen' : ''}`} style={{ '--n': n } as React.CSSProperties}>
      <div className="make-photo"><Image src={step.image.url} alt={step.image.alt} fill sizes="(max-width: 900px) 100vw, 36vw" /></div>
      <div className="make-text">
        <b aria-hidden="true">{pad(n + 1)}</b>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
      </div>
    </li>
  );
}

/** How a piece is made: the page holds still while the steps pass sideways as it is scrolled. */
export function Craft({ data }: { data: Home['craft'] }) {
  return (
    <section className="make" id="craft" aria-label={data.title} style={{ '--steps': data.steps.length } as React.CSSProperties}>
      <div className="make-pin">
        <ol className="make-track">
          <li className="make-intro">
            <p className="eyebrow">{data.eyebrow}</p>
            <Words text={data.title} />
            <i aria-hidden="true" />
          </li>
          {data.steps.map((step, i) => <Step key={step.title} step={step} n={i} />)}
        </ol>
        <div className="make-line" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
