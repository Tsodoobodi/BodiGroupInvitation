'use client';

import { useEffect, useState } from 'react';
import Sparkle from './Sparkle';

/** Картын эргэн тойронд гарах одод (карт голдоо ирэх мөчид) */
const POPS = [
  { dx: -170, dy: -200, s: 20, d: 0 },
  { dx: 150, dy: -210, s: 16, d: 0.1 },
  { dx: -178, dy: 120, s: 14, d: 0.15 },
  { dx: 160, dy: 150, s: 22, d: 0.05 },
  { dx: 0, dy: -245, s: 14, d: 0.2 },
  { dx: -20, dy: 230, s: 12, d: 0.25 },
  { dx: 185, dy: -30, s: 12, d: 0.12 },
  { dx: -190, dy: -20, s: 16, d: 0.18 },
];

function Corner({ style, rotate }: { style: React.CSSProperties; rotate: number }) {
  return (
    <svg aria-hidden="true" className="corner" viewBox="0 0 34 34" style={{ ...style, transform: `rotate(${rotate}deg)` }}>
      <path d="M2 32 V2 H32 M8 32 V8 H32 M2 14 H8 M14 2 V8" stroke="#BFD4FF" strokeWidth="1" fill="none" opacity=".8" />
      <circle cx="8" cy="8" r="2" fill="#EAF2FF" />
    </svg>
  );
}

/** Урт нэр картаас хальж 2 мөр болохоос сэргийлнэ */
function nameSize(name: string) {
  const n = name.length;
  if (n <= 11) return 34;
  if (n <= 14) return 30;
  if (n <= 17) return 26;
  return 22;
}

/** 390×844 хэмжээтэй stage-ийг дэлгэцэнд багтаан scale хийнэ */
function useStageScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 390, window.innerHeight / 844, 1.4));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return scale;
}

export default function Envelope({ name }: { name: string }) {
  const scale = useStageScale();

  return (
    <div className="scene" aria-live="polite">
      <div className="stage" style={{ transform: `scale(${scale})` }}>
        <div className="abs burst" />
        <div className="abs ring" />
        {POPS.map((p, i) => (
          <Sparkle
            key={i}
            size={p.s}
            color="#FFFFFF"
            className="abs pop"
            style={{ left: 195 + p.dx, top: 422 + p.dy, animationDelay: `${3.4 + p.d}s` }}
          />
        ))}

        {/* Дугтуйны ар тал */}
        <div className="abs env-back" />

        {/* Шилэн урилгын карт — дугтуйн дотроос гарна */}
        <div className="abs card-clip">
          <div className="card-wrap">
            <div className="glass-halo" />
            <div className="glass">
              <div className="sweep" />
              <div className="body" />
              <div className="shine" />
              <div className="sheen" />
            </div>
            <Corner style={{ left: 10, top: 10 }} rotate={0} />
            <Corner style={{ right: 10, top: 10 }} rotate={90} />
            <Corner style={{ right: 10, bottom: 10 }} rotate={180} />
            <Corner style={{ left: 10, bottom: 10 }} rotate={270} />
            <div className="card-content">
              <img className="card-title" src="/bodi-night-title.webp" alt="Bodi Night" width={619} height={626} />
              <div className="divider">
                <span className="l" />
                <Sparkle size={12} style={{ filter: 'drop-shadow(0 0 4px #7FB2FF)' }} />
                <span className="r" />
              </div>
              <div className="dear">ЭРХЭМ ХҮНДЭТ</div>
              <div className="name f-serif" style={{ fontSize: nameSize(name) }}>
                {name}
              </div>
              <div className="tanaa">танаа</div>
              <p className="f-serif">Bodi Night 2027 шинэ жилийн баярт хүрэлцэн ирэхийг урьж байна</p>
              <div className="foot">BODI GROUP · 2027</div>
            </div>
          </div>
        </div>

        {/* Дугтуйны урд тал */}
        <div className="abs env-front">
          <svg aria-hidden="true" width="310" height="210" viewBox="0 0 310 210">
            <defs>
              <linearGradient id="sideL" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#0A2466" />
                <stop offset="1" stopColor="#0E2F86" />
              </linearGradient>
              <linearGradient id="sideR" x1="1" y1="0" x2="0" y2="0">
                <stop offset="0" stopColor="#0A2466" />
                <stop offset="1" stopColor="#0E2F86" />
              </linearGradient>
              <linearGradient id="bot" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#0C2A7A" />
                <stop offset="1" stopColor="#1A45B0" />
              </linearGradient>
            </defs>
            <path d="M0 0 L150 112 L0 210 Z" fill="url(#sideL)" />
            <path d="M310 0 L160 112 L310 210 Z" fill="url(#sideR)" />
            <path d="M0 210 L155 96 L310 210 Z" fill="url(#bot)" stroke="#BFD4FF" strokeOpacity=".35" />
            <path d="M0 0 L150 112 M310 0 L160 112" stroke="#BFD4FF" strokeOpacity=".25" />
            <rect x=".5" y=".5" width="309" height="209" rx="6" fill="none" stroke="#DCE8FF" strokeOpacity=".6" />
          </svg>
          <div className="label f-deco">BODI NIGHT · 2027</div>
        </div>

        {/* Таг — нээгдэхдээ арагшаа эргэж алга болно */}
        <div className="abs flap-wrap">
          <div className="flap">
            <div className="face">
              <svg aria-hidden="true" width="310" height="128" viewBox="0 0 310 128">
                <defs>
                  <linearGradient id="flp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#0B2A78" />
                    <stop offset="1" stopColor="#123A9A" />
                  </linearGradient>
                </defs>
                <path d="M0 0 L155 126 L310 0 Z" fill="url(#flp)" stroke="#DCE8FF" strokeOpacity=".8" />
                <path d="M14 4 L155 118 L296 4" stroke="#EAF2FF" strokeOpacity=".18" fill="none" />
              </svg>
            </div>
            <div className="face inner">
              <svg aria-hidden="true" width="310" height="128" viewBox="0 0 310 128">
                <defs>
                  <linearGradient id="lin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1B3F9C" />
                    <stop offset="1" stopColor="#0A2466" />
                  </linearGradient>
                </defs>
                <path d="M0 0 L155 126 L310 0 Z" fill="url(#lin)" stroke="#BFD4FF" strokeOpacity=".6" />
                <g stroke="#7FB2FF" strokeOpacity=".45" fill="none">
                  <path d="M155 120 L60 0 M155 120 L100 0 M155 120 L155 0 M155 120 L210 0 M155 120 L250 0" />
                  <path d="M120 92 Q155 70 190 92 M95 72 Q155 40 215 72 M70 52 Q155 12 240 52" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Лого-лац */}
        <div className="abs seal">
          <div>
            <img src="/emblem.webp" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}