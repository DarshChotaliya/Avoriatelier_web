'use client';
import { useInView } from '@/lib/hooks';
import { Star } from '../Icons';

export function Marquee({ words }: { words: string[] }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const half = [...words, ...words, ...words];
  return (
    <div ref={ref} className={`marquee${inView ? ' is-running' : ''}`} aria-label={words.join(', ')}>
      <div aria-hidden="true">
        {[...half, ...half].map((word, i) => (
          <span key={i}>{word}<Star /></span>
        ))}
      </div>
    </div>
  );
}
