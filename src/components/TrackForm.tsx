'use client';
import Link from 'next/link';
import { useState } from 'react';
import { postWeb } from '@/lib/api';
import { clearError, validateForm } from '@/lib/validate';
import { price } from '@/lib/format';
import { useUI } from './UIProvider';

type Tracking = {
  orderNo: string;
  status: 'AwaitingPayment' | 'Paid' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
  total: number;
  createdAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  courier: string | null;
  awb: string | null;
  trackingUrl: string | null;
  pieces: string[];
};

const STEPS = ['Ordered', 'Paid', 'Packed', 'Shipped', 'Delivered'] as const;
/** How many of the steps are finished for each status. */
const REACHED = { AwaitingPayment: 1, Paid: 2, Packed: 3, Shipped: 4, Delivered: 5, Cancelled: 0 } as const;

const day = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export function TrackForm() {
  const { t, settings } = useUI();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Tracking | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm(event.currentTarget, t)) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    setOrder(null);
    try {
      setOrder(await postWeb<Tracking>('orders/track', { orderNo: data.get('orderNo'), phone: data.get('phone') }));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  const dates = order ? [order.createdAt, order.paidAt, null, order.shippedAt, order.deliveredAt] : [];

  return (
    <div className="track">
      <form className="form" onSubmit={submit} onChange={clearError} noValidate>
        <label className="field"><input name="orderNo" required maxLength={20} placeholder=" " autoComplete="off" /><span>{t('Order number')}</span></label>
        <label className="field"><input name="phone" required type="tel" pattern="[0-9+ ]{10,15}" placeholder=" " autoComplete="tel" /><span>{t('Mobile number')}</span></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn solid" type="submit" disabled={busy}>{busy ? t('Please wait…') : t('Track order')}</button>
      </form>

      <div aria-live="polite">
        {order && (
          <section className="track-result">
            <h2>{order.orderNo}</h2>
            <p>{order.pieces.join(', ')} · {price(order.total)}</p>
            {order.status === 'Cancelled' ? (
              <p>{t('This order was cancelled.')} <Link href="/contact">{t('Contact')}</Link></p>
            ) : (
              <ol className="track-steps">
                {STEPS.map((step, i) => (
                  <li key={step} className={i < REACHED[order.status] ? 'on' : undefined}>
                    <strong>{t(step)}</strong>
                    <span>{day(dates[i])}</span>
                  </li>
                ))}
              </ol>
            )}
            {order.awb && (
              <p>
                {order.courier}: {order.awb}
                {order.trackingUrl && <> · <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer">{t('Follow the parcel')}</a></>}
              </p>
            )}
          </section>
        )}
      </div>
      <p className="muted">{t('Questions about an order?')} <a href={`mailto:${settings.email}`}>{settings.email}</a></p>
    </div>
  );
}
