import Sparkle from './Sparkle';
import s from './TitleLogo.module.css';

/**
 * Мөнгөлөг «Bodi Night» гарчиг.
 * Үсгүүдийн дээгүүр гэрлийн туяа гулсаж, хэдэн од гялалзана (2 сек завсарлагатай).
 * Туяа нь логоны хэлбэрээр mask хийгдсэн тул зөвхөн үсгэн дээр л гэрэлтэнэ.
 */
const GLINTS = [
  { left: '52%', top: '6%', size: 16, delay: '0.15s' }, // дээд тэмдэг
  { left: '24%', top: '30%', size: 13, delay: '0.35s' }, // «B»
  { left: '71%', top: '24%', size: 11, delay: '0.55s' }, // «i»-ийн цэг
  { left: '36%', top: '60%', size: 12, delay: '0.7s' }, // «N»
  { left: '83%', top: '78%', size: 14, delay: '0.9s' }, // доод муруй
];

export default function TitleLogo({
  className = '',
  src = '/bodi-night-title.webp',
}: {
  className?: string;
  src?: string;
}) {
  return (
    <div className={`${s.wrap} ${className}`}>
      <img className={s.img} src={src} alt="Bodi Night" width={619} height={626} />
      <div
        className={s.shine}
        aria-hidden="true"
        style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }}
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
    </div>
  );
}