'use client';

import { useEffect, useRef, useState } from 'react';
import Sparkle from './Sparkle';
import s from './DressCouple.module.css';

/** Dress code хэсгийн дээрх хосын зураг: доош гүйлгэж хүрэхэд тайзны гэрэлд зөөлөн тодорч гарна */
const GLINTS = [
  { left: '22%', top: '38%', size: 14, delay: '0s' },
  { left: '30%', top: '62%', size: 10, delay: '0.8s' },
  { left: '17%', top: '80%', size: 12, delay: '1.6s' },
  { left: '74%', top: '14%', size: 10, delay: '1.2s' },
];

export default function DressCouple() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`${s.wrap} ${shown ? s.shown : ''}`}>
      <div className={s.spot} aria-hidden="true" />
      <img
        className={s.img}
        src="/dress-couple.webp"
        alt="Classic Elegance: гоёлын даашинзтай эмэгтэй, tuxedo өмссөн эрэгтэй"
        width={600}
        height={937}
        loading="lazy"
        decoding="async"
      />
      {GLINTS.map((g, i) => (
        <Sparkle
          key={i}
          size={g.size}
          color="#FFFFFF"
          className={s.glint}
          style={{ left: g.left, top: g.top, animationDelay: g.delay }}
        />
      ))}
      <div className={s.floor} aria-hidden="true" />
    </div>
  );
}