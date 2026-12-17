'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { postWeb } from '@/lib/api';
import { clearError, validateForm } from '@/lib/validate';
import { price } from '@/lib/format';
import { Gem } from './Icons';
import { useUI } from './UIProvider';

type OrderResult = {
  publicId: string;
  orderNo: string;
  total: number;
  payment: null | { keyId: string; gatewayOrderId: string; amountPaise: number; currency: string };
};

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('The payment window could not be loaded. Please try again.'));
    document.body.appendChild(script);
  });
}

export function Checkout() {
  const { bag, find, removeFromBag, clearBag, settings, t } = useUI();
  const [state, setState] = useState<'form' | 'sending' | 'paid' | 'placed'>('form');
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [error, setError] = useState('');
  const lines = bag.map((l) => ({ ...l, piece: find(l.slug)! }));
  const total = lines.reduce((sum, l) => sum + (l.piece.price ?? 0) * l.qty, 0);

  async function pay(result: OrderResult, customer: { name: string; email: string; contact: string }) {
    await loadRazorpay();
    new window.Razorpay!({
      key: result.payment!.keyId,
      order_id: result.payment!.gatewayOrderId,
      amount: result.payment!.amountPaise,
      currency: result.payment!.currency,
      name: settings.brandName,
      description: `Order ${result.orderNo}`,
      prefill: customer,
      theme: { color: '#04433A' },
      modal: { ondismiss: () => setState('form') },
      handler: async (response: RazorpayResponse) => {
        try {
          await postWeb('payments/verify', {
            publicId: result.publicId, gatewayOrderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id, signature: response.razorpay_signature,
          });
          clearBag();
          setState('paid');
        } catch (e) {
          setError(`${(e as Error).message} If money left your account, write to ${settings.email} with order ${result.orderNo}.`);
          setState('form');
        }
      },
    }).open();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm(event.currentTarget, t)) return;
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? '');
    setState('sending');
    setError('');
    try {
      const result = await postWeb<OrderResult>('orders', {
        items: bag.map((l) => ({ slug: l.slug, qty: l.qty })),
        name: text('name'), phone: text('phone'), email: text('email'), address: text('address'),
        city: text('city'), state: text('state'), pincode: text('pincode'), website: text('website'),
        marketingConsent: data.get('consent') === 'on',
      });
      setOrder(result);
      if (result.payment) {
        await pay(result, { name: text('name'), email: text('email'), contact: text('phone') });
      } else {
        clearBag();
        setState('placed');
      }
    } catch (e) {
      setError((e as Error).message);
      setState('form');
    }
  }

  if (order && (state === 'paid' || state === 'placed')) {
    return (
      <div className="done wide-done">
        <Gem className="gem draw" />
        <h1>{state === 'paid' ? 'Payment received' : 'Order received'}</h1>
        <p>Your order number is <strong>{order.orderNo}</strong>, {price(order.total)}.</p>
        {state === 'placed' && <p>Online payment is not connected yet. We will contact you to complete the payment.</p>}
        <p><Link className="link" href="/track">Track your order</Link> with this number and your mobile number.</p>
        <Link className="btn" href="/jewellery">Continue looking</Link>
      </div>
    );
  }

  if (!lines.length) {
    return <div className="done wide-done"><h1>Your bag is empty</h1><Link className="btn" href="/jewellery">See the jewellery</Link></div>;
  }

  return (
    <div className="checkout">
      <form className="form" onSubmit={submit} onChange={clearError} noValidate>
        <h1>{t('Checkout')}</h1>
        <label className="field"><input name="name" required maxLength={120} placeholder=" " autoComplete="name" /><span>{t('Full name')}</span></label>
        <div className="two">
          <label className="field"><input name="phone" required type="tel" pattern="[0-9+ ]{10,15}" placeholder=" " autoComplete="tel" /><span>{t('Mobile number')}</span></label>
          <label className="field"><input name="email" required type="email" maxLength={160} placeholder=" " autoComplete="email" /><span>{t('Email')}</span></label>
        </div>
        <label className="field"><input name="address" required maxLength={300} placeholder=" " autoComplete="street-address" /><span>{t('Address')}</span></label>
        <div className="three">
          <label className="field"><input name="city" required maxLength={80} placeholder=" " autoComplete="address-level2" /><span>{t('City')}</span></label>
          <label className="field"><input name="state" required maxLength={80} placeholder=" " autoComplete="address-level1" /><span>{t('State')}</span></label>
          <label className="field"><input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" placeholder=" " autoComplete="postal-code" /><span>{t('Pincode')}</span></label>
        </div>
        <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label className="check"><input type="checkbox" required /> I agree to the <Link href="/policies/terms" target="_blank">terms</Link> and <Link href="/policies/returns" target="_blank">returns policy</Link></label>
        <label className="check"><input type="checkbox" name="consent" /> Send me news of new pieces by email</label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn solid" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Please wait…' : `Pay ${price(total)}`}</button>
      </form>
      <aside className="summary">
        <h2>{t('Your order')}</h2>
        {lines.map((l) => (
          <div className="line" key={l.slug}>
            <Image src={l.piece.image.url} alt={l.piece.image.alt} width={88} height={88} />
            <div><strong>{l.piece.name}</strong><em>{price(l.piece.price)}</em></div>
            <button type="button" onClick={() => removeFromBag(l.slug)}>{t('Remove')}</button>
          </div>
        ))}
        <p className="total"><span>{t('Total')}</span><strong>{price(total)}</strong></p>
        <p className="muted">The final amount is confirmed by the server when you pay.</p>
      </aside>
    </div>
  );
}
