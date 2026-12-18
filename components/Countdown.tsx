'use client';

import { useEffect, useState } from 'react';

function parts(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(t / 86400),
    h: Math.floor((t % 86400) / 3600),
    m: Math.floor((t % 3600) / 60),
    s: t % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function Countdown({ target }: { target: string }) {
  // Эхний render-т '--' харуулна: server, client цаг зөрөхөөс сэргийлнэ
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = now === null ? null : parts(new Date(target).getTime() - now);
  const cells: [string, string][] = [
    [p ? pad(p.d) : '--', 'ӨДӨР'],
    [p ? pad(p.h) : '--', 'ЦАГ'],
    [p ? pad(p.m) : '--', 'МИНУТ'],
    [p ? pad(p.s) : '--', 'СЕК'],
  ];

  return (
    <div className="countdown" role="timer" aria-label="Үдэшлэг эхлэх хүртэлх хугацаа">
      {cells.map(([n, u]) => (
        <div key={u}>
          <div className="n f-deco">{n}</div>
          <div className="u">{u}</div>
        </div>
      ))}
    </div>
  );
}
