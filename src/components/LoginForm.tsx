'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useUI } from './UIProvider';

export function LoginForm() {
  const { t } = useUI();
  const [show, setShow] = useState(false);
  const [note, setNote] = useState(false);
  // Accounts are not connected yet, so the details stay in the browser and are never sent.
  const closed = () => setNote(true);

  return (
    <div className="login-side">
      <nav className="login-crumb" aria-label="Breadcrumb"><Link href="/">{t('Home')}</Link> / <span>{t('Log in')}</span></nav>
      <form method="post" onSubmit={(e) => { e.preventDefault(); closed(); }}>
        <h1>{t('Log in')}</h1>
        <label>{t('Email')}<input type="email" required autoComplete="email" /></label>
        <label>{t('Password')}
          <span>
            <input type={show ? 'text' : 'password'} required autoComplete="current-password" />
            <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? t('Hide') : t('Show')}</button>
          </span>
        </label>
        <button type="button" className="login-forgot" onClick={closed}>{t('Forgot your password?')}</button>
        <button type="submit" className="login-go">{t('Sign in')}</button>
        <p className="login-or">{t('Or')}</p>
        <button type="button" className="login-google" onClick={closed}>{t('Continue with Google')}</button>
        {note && <p className="login-note" role="status">{t('Online accounts are not open yet. Please write to us and we will help you.')} <Link href="/contact">{t('Contact')}</Link></p>}
        <p className="login-new">{t('No account yet?')} <button type="button" onClick={closed}>{t('Sign up')}</button></p>
      </form>
    </div>
  );
}
