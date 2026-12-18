'use client';

import { useEffect, useState } from 'react';
import s from './ScrollHint.module.css';

/**
 * Урилга нээгдээд video тоглож байх үед дэлгэцийн доод хэсэгт гарах «Доош гүйлгэнэ үү» заавар.
 * Хэрэглэгч бага зэрэг гүйлгэмэгц алга болно. Дармагц доош гүйлгэнэ.
 */
export default function ScrollHint({ delayMs = 1800 }: { delayMs?: number }) {
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), delayMs);
    const onScroll = () => {
      if (window.scrollY > 40) setHidden(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener('scroll', onScroll);
    };
  }, [delayMs]);

  if (hidden) return null;

  return (
    <button
      type="button"
      className={`${s.hint} ${ready ? s.show : ''}`}
      onClick={() => {
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
        setHidden(true);
      }}
      aria-label="Доош гүйлгэж урилгын мэдээллийг харах"
    >
      <span className={s.mouse} aria-hidden="true">
        <span className={s.wheel} />
      </span>
      <span className={s.text}>ДООШ ГҮЙЛГЭНЭ ҮҮ</span>
      <span className={s.chevrons} aria-hidden="true">
        <svg width="14" height="8" viewBox="0 0 18 10" fill="none">
          <path d="M1 1l8 7 8-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg width="14" height="8" viewBox="0 0 18 10" fill="none">
          <path d="M1 1l8 7 8-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}