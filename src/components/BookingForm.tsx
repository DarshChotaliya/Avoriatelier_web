'use client';
import { useEffect, useState } from 'react';
import { postWeb } from '@/lib/api';
import { clearError, validateForm } from '@/lib/validate';
import { Gem } from './Icons';
import { useUI } from './UIProvider';

const TIMES = ['11:00', '13:00', '15:00', '17:00'];

/** The next six working days (the atelier is taken to be closed on Sunday). */
function nextDays() {
  const days: { value: string; weekday: string; label: string }[] = [];
  const date = new Date();
  while (days.length < 6) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() === 0) continue;
    days.push({
      value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      weekday: date.toLocaleDateString('en-GB', { weekday: 'short' }),
      label: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    });
  }
  return days;
}

export function BookingForm({ product, productName, onDone }: { product?: string; productName?: string; onDone?: () => void }) {
  const { t } = useUI();
  const [days, setDays] = useState<ReturnType<typeof nextDays>>([]);
  const [day, setDay] = useState('');
  const [time, setTime] = useState(TIMES[1]);
  const [state, setState] = useState<'form' | 'sending' | 'done'>('form');
  const [error, setError] = useState('');

  // Dates depend on the visitor's clock, so they are worked out in the browser only.
  useEffect(() => {
    const list = nextDays();
    setDays(list);
    setDay(list[0].value);
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm(event.currentTarget, t)) return;
    const data = new FormData(event.currentTarget);
    setState('sending');
    setError('');
    try {
      await postWeb('enquiries', {
        type: 'Viewing', name: data.get('name'), phone: data.get('phone'), email: data.get('email'), message: data.get('message'),
        website: data.get('website'), product, preferredDate: day, preferredTime: time, marketingConsent: data.get('consent') === 'on',
      });
      setState('done');
    } catch (e) {
      setError((e as Error).message);
      setState('form');
    }
  }

  if (state === 'done') {
    return (
      <div className="done">
        <Gem className="gem draw" />
        <h3>{t('Thank you')}</h3>
        <p>{t('We have your request and will confirm the time with you.')}</p>
        {onDone && <button className="btn" onClick={onDone}>{t('Return to the page')}</button>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="form" onChange={clearError} noValidate>
      {productName && <p className="muted">About: {productName}</p>}
      <fieldset>
        <legend>{t('Day')}</legend>
        <div className="picks days">
          {days.map((d) => (
            <button type="button" key={d.value} className={day === d.value ? 'is-on' : ''} aria-pressed={day === d.value} onClick={() => setDay(d.value)}>
              {d.weekday}<br />{d.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('Time')}</legend>
        <div className="picks times">
          {TIMES.map((t) => (
            <button type="button" key={t} className={time === t ? 'is-on' : ''} aria-pressed={time === t} onClick={() => setTime(t)}>{t}</button>
          ))}
        </div>
      </fieldset>
      <label className="field"><input name="name" required maxLength={120} placeholder=" " autoComplete="name" /><span>{t('Your name')}</span></label>
      <label className="field"><input name="phone" required maxLength={20} type="tel" placeholder=" " autoComplete="tel" /><span>{t('Mobile number')}</span></label>
      <label className="field"><input name="email" maxLength={160} type="email" placeholder=" " autoComplete="email" /><span>{t('Email (optional)')}</span></label>
      <label className="field"><input name="message" maxLength={1000} placeholder=" " /><span>{t('Anything we should know (optional)')}</span></label>
      <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="check"><input type="checkbox" name="consent" /> {t('Send me news of new pieces by email')}</label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn solid" type="submit" disabled={state === 'sending'}>{state === 'sending' ? t('Sending…') : t('Request the viewing')}</button>
    </form>
  );
}
