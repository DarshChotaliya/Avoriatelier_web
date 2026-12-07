'use client';
import { useState } from 'react';
import { postWeb } from '@/lib/api';
import { clearError, validateForm } from '@/lib/validate';
import { Gem } from './Icons';
import { useUI } from './UIProvider';

export function EnquiryForm({ type, product, messageLabel = 'Your message' }: { type: 'Contact' | 'Bespoke'; product?: string; messageLabel?: string }) {
  const { t } = useUI();
  const [state, setState] = useState<'form' | 'sending' | 'done'>('form');
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm(event.currentTarget, t)) return;
    const data = new FormData(event.currentTarget);
    setState('sending');
    setError('');
    try {
      await postWeb('enquiries', {
        type, product, name: data.get('name'), phone: data.get('phone'), email: data.get('email'), message: data.get('message'),
        website: data.get('website'), marketingConsent: data.get('consent') === 'on',
      });
      setState('done');
    } catch (e) {
      setError((e as Error).message);
      setState('form');
    }
  }

  if (state === 'done') {
    return <div className="done"><Gem className="gem draw" /><h3>{t('Thank you')}</h3><p>{t('We have your message and will reply soon.')}</p></div>;
  }

  return (
    <form className="form" onSubmit={submit} onChange={clearError} noValidate>
      <label className="field"><input name="name" required maxLength={120} placeholder=" " autoComplete="name" /><span>{t('Your name')}</span></label>
      <label className="field"><input name="phone" required type="tel" maxLength={20} placeholder=" " autoComplete="tel" /><span>{t('Mobile number')}</span></label>
      <label className="field"><input name="email" type="email" maxLength={160} placeholder=" " autoComplete="email" /><span>{t('Email (optional)')}</span></label>
      <label className="field"><textarea name="message" required maxLength={1000} rows={4} placeholder=" " /><span>{t(messageLabel)}</span></label>
      <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="check"><input type="checkbox" name="consent" /> {t('Send me news of new pieces by email')}</label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn solid" type="submit" disabled={state === 'sending'}>{state === 'sending' ? t('Sending…') : t('Send')}</button>
    </form>
  );
}
