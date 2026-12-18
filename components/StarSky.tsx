import Sparkle from './Sparkle';
import s from './StarSky.module.css';

/** Тогтмол seed-тэй псевдо-санамсаргүй тоо: server, client хоёр ижил од зурна (hydration алдаагүй) */
function rng(seed: number) {
  let v = seed;
  return () => {
    v = (v * 16807) % 2147483647;
    return (v - 1) / 2147483646;
  };
}

const r = rng(20271223);

type Star = { left: string; top: string; size: number; dur: string; delay: string; bright: boolean };

function makeStar(x: number, y: number): Star {
  const roll = r();
  const size = roll > 0.96 ? 2.6 : roll > 0.85 ? 2 : roll > 0.55 ? 1.4 : 1;
  return {
    left: `${(x * 100).toFixed(2)}%`,
    top: `${(y * 100).toFixed(2)}%`,
    size,
    dur: (2 + r() * 3.5).toFixed(1),
    delay: (r() * 5).toFixed(1),
    bright: size >= 2,
  };
}

/** Тэнгэр даяар тархсан одод */
const FIELD: Star[] = Array.from({ length: 110 }, () => makeStar(r(), r()));

/** Сүүн замын дагуу шигүү жижиг одод (зүүн доодоос баруун дээш) */
const MILKY: Star[] = Array.from({ length: 70 }, () => {
  const t = r();
  const x = t;
  const y = 0.85 - t * 0.7 + (r() - 0.5) * 0.16;
  return { ...makeStar(x, Math.min(0.98, Math.max(0.02, y))), size: r() > 0.9 ? 1.6 : 1 };
});

/** Том гялалздаг дөрвөн салаат одод */
const BRIGHT = [
  { left: '10%', top: '22%', size: 18, delay: 0, dur: 3.2 },
  { left: '86%', top: '9%', size: 22, delay: 1.1, dur: 3.8 },
  { left: '90%', top: '40%', size: 12, delay: 2.2, dur: 2.8 },
  { left: '6%', top: '58%', size: 14, delay: 0.6, dur: 3.4 },
  { left: '80%', top: '74%', size: 16, delay: 1.7, dur: 3 },
  { left: '18%', top: '88%', size: 11, delay: 2.6, dur: 3.6 },
  { left: '60%', top: '4%', size: 10, delay: 0.3, dur: 2.6 },
];

/** Нэг цаа бугын дүрс (зүүн тийш давхиж буй), 40×28 хэмжээтэй */
function Reindeer({ x, y, lead = false }: { x: number; y: number; lead?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={s.gallop}>
        {/* бие */}
        <ellipse cx="21" cy="15" rx="11" ry="4.6" />
        {/* хүзүү, толгой */}
        <path d="M12 13 L8 7.5 L11 6.5 L15 12 Z" />
        <ellipse cx="6" cy="6.6" rx="3.8" ry="2.3" />
        {/* эвэр */}
        <path d="M7 4.6 L8.5 0.8 M8 2.6 L10.6 1 M5.4 4.6 L4.2 0.6 M4.8 2.6 L2.4 1.4" className={s.line} />
        {/* хөл: урд нь урагш, хойд нь хойш сунасан */}
        <path d="M13 18 L7 23 M15.5 18.5 L10.5 25 M28 18 L34 22.5 M30 17 L37 19.5" className={s.line} />
        {/* сүүл */}
        <path d="M31.5 13 L34 11.6" className={s.line} />
      </g>
      {lead && <circle cx="2.4" cy="7" r="1.5" className={s.nose} />}
    </g>
  );
}

/** Санта болон чарга: цаа бугууд зүүн тийш татаж нисэнэ */
function SantaSleigh() {
  return (
    <svg className={s.sleigh} viewBox="0 0 330 64" aria-hidden="true">
      {/* араас үлдэх гялалзсан мөр */}
      <path d="M262 46 C 285 44, 305 40, 330 30" className={s.trail} />
      <circle cx="274" cy="45" r="1.4" className={s.trailDot} style={{ animationDelay: '0s' }} />
      <circle cx="292" cy="41" r="1.1" className={s.trailDot} style={{ animationDelay: '0.3s' }} />
      <circle cx="310" cy="36" r="0.9" className={s.trailDot} style={{ animationDelay: '0.6s' }} />

      <g className={s.silhouette}>
        {/* жолоо */}
        <path d="M206 31 Q 130 22 28 20" className={s.rein} />
        <Reindeer x={0} y={8} lead />
        <Reindeer x={42} y={13} />
        <Reindeer x={86} y={8} />
        <Reindeer x={130} y={13} />

        {/* чарга */}
        <path d="M194 52 L250 52 Q 258 52 257 46 L 254 33 L 200 33 Q 194 33 194 40 Z" />
        <path d="M200 33 Q 191 30 194 24" className={s.line} />
        <path d="M188 47 Q 186 57 198 57 L 252 57 Q 258 57 260 53" className={s.line} />
        <path d="M206 52 L206 57 M240 52 L240 57" className={s.line} />

        {/* Санта */}
        <ellipse cx="224" cy="29" rx="8.5" ry="9" />
        <circle cx="221" cy="17.5" r="4.6" />
        <path d="M216.5 15.6 L225.4 14.6 L213 7.8 Z" />
        <circle cx="212.6" cy="8" r="1.7" />
        <path d="M217 27 L206 31" className={s.line} />
        {/* бэлгийн шуудай */}
        <path d="M232 33 Q 231 20 240 18 Q 249 20 248 33 Z" />
      </g>
    </svg>
  );
}

export default function StarSky() {
  return (
    <div className={s.sky} aria-hidden="true">
      <div className={`${s.nebula} ${s.a}`} />
      <div className={`${s.nebula} ${s.b}`} />
      <div className={s.milky} />

      <div className={s.moon} />

      {[...FIELD, ...MILKY].map((st, i) => (
        <span
          key={i}
          className={`${s.star} ${st.bright ? s.glow : ''}`}
          style={{
            left: st.left,
            top: st.top,
            width: st.size,
            height: st.size,
            animationDuration: `${st.dur}s`,
            animationDelay: `${st.delay}s`,
          }}
        />
      ))}

      {BRIGHT.map((b, i) => (
        <Sparkle
          key={i}
          size={b.size}
          className={s.sparkle}
          style={{ left: b.left, top: b.top, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }}
        />
      ))}

      <div className={`${s.shooting} ${s.one}`} />
      <div className={`${s.shooting} ${s.two}`} />

      <div className={s.flight}>
        <div className={s.bob}>
          <SantaSleigh />
        </div>
      </div>
    </div>
  );
}