'use client';
import Image from 'next/image';
import { useAutoIndex, useInView, useSeen } from '@/lib/hooks';
import type { Home } from '@/lib/types';
import { Words } from '../Motion';

const ROMAN = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.'];
const pad = (n: number) => String(n).padStart(2, '0');

export function Craft({ data }: { data: Home['craft'] }) {
  const [ref, inView] = useInView<HTMLElement>();
  const seen = useSeen(inView);
  const [index, go] = useAutoIndex(data.steps.length, 3600, inView);
  return (
    <section ref={ref} className={`craft${seen ? ' seen' : ''}`} id="craft" aria-label={data.title}>
      <div className="craft-media">
        {data.steps.map((step, i) => (
          <span key={step.title} className={i === index ? 'is-on' : ''}>
            <Image src={step.image.url} alt={step.image.alt} fill sizes="(max-width: 900px) 100vw, 50vw" />
          </span>
        ))}
        <div className="craft-count">
          <b>{pad(index + 1)}</b>
          <span><i style={{ width: `${((index + 1) / data.steps.length) * 100}%` }} /></span>
          <em>{pad(data.steps.length)}</em>
        </div>
      </div>
      <div className="craft-steps">
        <p className="eyebrow">{data.eyebrow}</p>
        <Words text={data.title} />
        <ol>
          {data.steps.map((step, i) => (
            <li key={step.title} className={i === index ? 'is-on' : ''}>
              <button onClick={() => go(i)} aria-expanded={i === index}><i>{ROMAN[i]}</i>{step.title}</button>
              <div><p>{step.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
