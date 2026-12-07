'use client';
import { useState } from 'react';
import { postWeb } from '@/lib/api';
import { clearError, validateForm } from '@/lib/validate';
import { Reveal } from './Motion';
import { useUI } from './UIProvider';

export function Newsletter() {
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
      await postWeb('subscribe', { email: data.get('email'), website: data.get('website') });
      setState('done');
    } catch (e) {
      setError((e as Error).message);
      setState('form');
    }
  }
  return (
    <section className="letter">
      {state === 'done' ? (
        <div className="letter-done"><h2>{t('Thank you')}</h2><p>{t('You are on the list. Every letter has an unsubscribe link.')}</p></div>
      ) : (
        <Reveal className="letter-body">
          <h2>{t('The Avori letter')}</h2>
          <p className="muted">{t('New pieces, quiet previews and notes from the bench.')}</p>
          <form onSubmit={submit} onChange={clearError} noValidate>
            <label className="field"><input name="email" type="email" required maxLength={160} placeholder=" " autoComplete="email" /><span>{t('Email address')}</span></label>
            <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn" type="submit" disabled={state === 'sending'}>{t('Subscribe')}</button>
          </form>
        </Reveal>
      )}
    </section>
  );
}
