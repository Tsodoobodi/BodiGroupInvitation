'use client';

import { useState, type FormEvent } from 'react';
import type { PublicGuest } from '@/lib/db';
import s from './Gate.module.css';
import TitleLogo from './TitleLogo';

export default function Gate({ onUnlocked }: { onUnlocked: (guest: PublicGuest) => void }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);

  function fail(message: string) {
    setError(message);
    setShake(true); // onAnimationEnd дээр буцааж false болно
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { guest?: PublicGuest; error?: string };
      if (!res.ok || !data.guest) {
        fail(data.error ?? 'Алдаа гарлаа. Дахин оролдоно уу.');
        return;
      }
      onUnlocked(data.guest);
    } catch {
      fail('Сүлжээний алдаа. Интернэтээ шалгаад дахин оролдоно уу.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="gate">
      <div className="gate-inner">
        <div className={`eyebrow ${s.fromTop}`}>BODI GROUP · ШИНЭ ЖИЛ 2027</div>

        <div className={s.logoIn}>
          <TitleLogo className="title-logo" />
        </div>

        <h1 className={`f-deco ${s.fromLeft}`} style={{ animationDelay: '0.75s' }}>
          Танд
          <br />
          урилга ирлээ
        </h1>
        <p className={`lead ${s.fromRight}`} style={{ animationDelay: '0.9s' }}>
          Урилга нээхийн тулд имэйл хаягаа оруулна уу
        </p>

        <form
          className={`gate-form ${shake ? 'shake' : ''}`}
          onSubmit={submit}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setShake(false);
          }}
          noValidate
        >
          <label htmlFor="email" className={`field-label ${s.fromLeft}`} style={{ animationDelay: '1.05s' }}>
            ИМЭЙЛ ХАЯГ
          </label>
          <div className={s.fieldWrap}>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="name@company.mn"
              className={`field ${error ? 'err' : ''} ${s.fromRight}`}
              style={{ animationDelay: '1.15s' }}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
            />
            <span className={s.underline} aria-hidden="true" />
          </div>
          {error && (
            <div className={`form-error ${s.fadeIn}`} role="alert">
              {error}
            </div>
          )}
          <button
            type="submit"
            className={`btn-primary ${s.fromBottom}`}
            style={{ animationDelay: '1.3s' }}
            disabled={loading || !email.trim()}
          >
            <span>{loading ? 'ШАЛГАЖ БАЙНА…' : 'УРИЛГА НЭЭХ'}</span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>
      </div>
    </main>
  );
}