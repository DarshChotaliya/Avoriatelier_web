'use client';
import Link from 'next/link';
import { useState } from 'react';
import { price } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useUI } from './UIProvider';

// SAMPLE choices for the design preview. The metals and purities each piece is really made in
// must come from the business (and from the CMS) before this goes on the live site.
export const METALS = [
  { name: 'Yellow', tone: '#d8b25a' },
  { name: 'White', tone: '#c9ccce' },
  { name: 'Rose', tone: '#d99a80' },
] as const;
export const originalMetal = (material: string) => (material.startsWith('Rose') ? 'Rose' : 'White');
export const PURITIES = ['9KT', '18KT'] as const;
// Same figures as the ring size guide.
const SIZES: [string, number][] = [["6",14.6],["8",15.3],["10",15.9],["12",16.6],["14",17.2],["16",17.8],["18",18.5],["20",19.1],["22",19.7],["24",20.4]];
const UNITS = ['mm', 'cm', 'in'] as const;
const show = (mm: number, unit: (typeof UNITS)[number]) => (unit === 'mm' ? `${mm} mm` : unit === 'cm' ? `${(mm / 10).toFixed(2)} cm` : `${(mm / 25.4).toFixed(2)} in`);

export type Choice = { metal: string; purity: string; size: string };

export function ProductOptions({ product, choice, onChange }: { product: Product; choice: Choice; onChange: (next: Choice) => void }) {
  const { t } = useUI();
  const [unit, setUnit] = useState<(typeof UNITS)[number]>('mm');
  const [pin, setPin] = useState('');
  const [asking, setAsking] = useState(false);
  const [told, setTold] = useState(false);
  const mm = SIZES.find(([size]) => size === choice.size)?.[1] ?? 0;

  return (
    <>
      <div className="opt-delivery">
        <p>{told ? <>{t('Delivery to')} <b>{pin}</b>: {t('we will confirm the date')}</> : t('Delivery date confirmed with your order')}</p>
        {asking ? (
          <form onSubmit={(e) => { e.preventDefault(); if (/^[1-9][0-9]{5}$/.test(pin)) { setTold(true); setAsking(false); } }}>
            <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" aria-label={t('Pincode')} placeholder={t('Pincode')} autoFocus />
            <button type="submit">{t('Check')}</button>
          </form>
        ) : (
          <button type="button" onClick={() => { setAsking(true); setTold(false); }}>{t('Enter pincode')}</button>
        )}
      </div>

      <div className="opt-metal" role="group" aria-label={t('Metal colour')}>
        <span>{t('Metal colour')}</span>
        {METALS.map((m) => (
          <button key={m.name} type="button" aria-pressed={choice.metal === m.name} aria-label={t(m.name)} title={t(m.name)} style={{ '--tone': m.tone } as React.CSSProperties} onClick={() => onChange({ ...choice, metal: m.name })} />
        ))}
        <em>{t(choice.metal)}</em>
      </div>

      <div className="opt-block">
        <p className="opt-head"><span>{t('Metal purity')}</span><em>{t('Made to order')}</em></p>
        <div className="opt-purity" role="group" aria-label={t('Metal purity')}>
          {PURITIES.map((p) => (
            <button key={p} type="button" aria-pressed={choice.purity === p} onClick={() => onChange({ ...choice, purity: p })}>
              <b>{p}</b><span>{t(price(product.price))}</span>
            </button>
          ))}
        </div>
      </div>

      {product.category === 'Rings' && (
        <div className="opt-size">
          <label>{t('Size')}
            <select value={choice.size} onChange={(e) => onChange({ ...choice, size: e.target.value })}>
              {SIZES.map(([size]) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <span>({show(mm, unit)})</span>
          <div role="group" aria-label={t('Unit')}>
            {UNITS.map((u) => <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}>{u}</button>)}
          </div>
          <Link href="/guides/ring-size">{t('Size guide')}</Link>
        </div>
      )}
      <p className="opt-sample">{t('Sample choices for this preview. Metals, purities and sizes are to be confirmed. The metal colour on the photo is a digital preview.')}</p>
    </>
  );
}
