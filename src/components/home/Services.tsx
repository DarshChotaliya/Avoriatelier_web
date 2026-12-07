'use client';
import type { Home } from '@/lib/types';
import { Reveal } from '../Motion';
import { useUI } from '../UIProvider';

const ICONS: Record<string, string> = {
  care: 'M24 6c.9 10 7 16.500 18 18-11 1.500-17.100 8-18 18-.9-10-7-16.500-18-18C17 22.500 23.100 16 24 6Z',
  ring: 'M24 18a12 12 0 1 0 .1 0ZM18 8h12l4 5-10 8-10-8 4-5Z',
  pencil: 'm9 39 3-10L32 9l7 7-20 20-10 3ZM28 13l7 7M12 29l7 7',
};

export function Services({ items }: { items: Home['services'] }) {
  const { open, t } = useUI();
  return (
    <section className="services" id="services">
      {items.map((item, i) => (
        <Reveal key={item.title} delay={i * 0.12}>
          <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true"><path pathLength={1} d={ICONS[item.icon] ?? ICONS.care} /></svg>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <button className="link" onClick={() => open({ kind: 'booking' })}>{t('Ask us')}</button>
        </Reveal>
      ))}
    </section>
  );
}
