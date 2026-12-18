'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Guest } from '@/lib/db';

type Filter = 'all' | 'yes' | 'no' | 'none' | 'unopened';

function fmt(ts: string | null) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('mn-MN', {
    timeZone: 'Asia/Ulaanbaatar',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Excel-ээс хуулсан мөрүүдийг уншина: "Нэр, имэйл, ширээ" (tab / , / ; тусгаарлагчтай) */
function parseBulk(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const cols = line.split(/\t|;|,/).map((c) => c.trim());
      const emailIdx = cols.findIndex((c) => c.includes('@'));
      const email = emailIdx >= 0 ? cols[emailIdx] : '';
      const rest = cols.filter((_, i) => i !== emailIdx);
      return { name: rest[0] ?? '', email, table: rest[1] ?? '' };
    })
    .filter((r) => !/^(нэр|name)$/i.test(r.name)); // толгой мөрийг алгасна
}

export default function Dashboard({ initialGuests }: { initialGuests: Guest[] }) {
  const router = useRouter();
  const [guests, setGuests] = useState(initialGuests);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [bulk, setBulk] = useState('');
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Богино мэдэгдэл 2.5 секундын дараа алга болно
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const yes = guests.filter((g) => g.rsvp === 'yes').length;
    const no = guests.filter((g) => g.rsvp === 'no').length;
    const opened = guests.filter((g) => g.opened_at).length;
    return { total: guests.length, yes, no, none: guests.length - yes - no, opened };
  }, [guests]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return guests.filter((g) => {
      if (filter === 'yes' && g.rsvp !== 'yes') return false;
      if (filter === 'no' && g.rsvp !== 'no') return false;
      if (filter === 'none' && g.rsvp !== null) return false;
      if (filter === 'unopened' && g.opened_at) return false;
      if (!needle) return true;
      return g.full_name.toLowerCase().includes(needle) || g.email.includes(needle);
    });
  }, [guests, filter, q]);

  async function call(method: string, url: string, body?: unknown) {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.status === 401) {
        router.refresh();
        return null;
      }
      const data = (await res.json()) as { guests?: Guest[]; saved?: number; errors?: string[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Алдаа гарлаа');
      if (data.guests) setGuests(data.guests);
      return data;
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : 'Алдаа гарлаа', err: true });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function addBulk() {
    const rows = parseBulk(bulk);
    if (!rows.length) {
      setMsg({ text: 'Мөр олдсонгүй. Жишээ: О.Баярпүрэв, bayarpurev@bodigroup.mn, 7', err: true });
      return;
    }
    const data = await call('POST', '/api/admin/guests', { rows });
    if (data) {
      const errs = data.errors?.length ? ` · Алгассан: ${data.errors.join('; ')}` : '';
      setMsg({ text: `${data.saved ?? 0} зочин хадгалагдлаа${errs}`, err: Boolean(data.errors?.length) });
      if (!data.errors?.length) setBulk('');
    }
  }

  async function remove(g: Guest) {
    if (!window.confirm(`${g.full_name} (${g.email})-г жагсаалтаас устгах уу?`)) return;
    await call('DELETE', `/api/admin/guests?id=${g.id}`);
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  }

  const chips: [Filter, string][] = [
    ['all', `Бүгд (${stats.total})`],
    ['yes', `Ирнэ (${stats.yes})`],
    ['no', `Ирэхгүй (${stats.no})`],
    ['none', `Хариугүй (${stats.none})`],
    ['unopened', `Нээгээгүй (${stats.total - stats.opened})`],
  ];

  return (
    <main className="admin">
      <div className="admin-top">
        <div>
          <div className="eyebrow" style={{ textAlign: 'left' }}>
            BODI NIGHT 2027
          </div>
          <h1 className="f-deco">Зочдын бүртгэл</h1>
        </div>
        <div className="toolbar">
          <button type="button" className="btn" onClick={() => call('GET', '/api/admin/guests')} disabled={busy}>
            ↻ Шинэчлэх
          </button>
          <a className="btn solid" href="/api/admin/export">
            Excel (CSV) татах
          </a>
          <button type="button" className="btn" onClick={logout}>
            Гарах
          </button>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="k">НИЙТ УРИЛГА</div>
          <div className="v f-deco">{stats.total}</div>
        </div>
        <div className="stat">
          <div className="k">ИРНЭ</div>
          <div className="v f-deco" style={{ color: '#7FB2FF' }}>
            {stats.yes}
          </div>
        </div>
        <div className="stat">
          <div className="k">ИРЭХГҮЙ</div>
          <div className="v f-deco" style={{ color: '#FFB4A8' }}>
            {stats.no}
          </div>
        </div>
        <div className="stat">
          <div className="k">ХАРИУ ӨГӨӨГҮЙ</div>
          <div className="v f-deco">{stats.none}</div>
        </div>
        <div className="stat">
          <div className="k">УРИЛГАА НЭЭСЭН</div>
          <div className="v f-deco">
            {stats.opened}
            <span className="small"> / {stats.total}</span>
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="toolbar" style={{ justifyContent: 'space-between' }}>
          <div className="toolbar">
            {chips.map(([key, text]) => (
              <button
                key={key}
                type="button"
                className={`chip ${filter === key ? 'on' : ''}`}
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
              >
                {text}
              </button>
            ))}
          </div>
          <input
            className="input"
            placeholder="Нэр эсвэл имэйлээр хайх"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Хайх"
          />
        </div>

        <div className="table-wrap">
          <table className="guests">
            <thead>
              <tr>
                <th>НЭР</th>
                <th>ИМЭЙЛ</th>
                <th>ШИРЭЭ</th>
                <th>НЭЭСЭН</th>
                <th>ХАРИУ</th>
                <th>ХАРИУЛСАН</th>
                <th aria-label="Үйлдэл" />
              </tr>
            </thead>
            <tbody>
              {visible.map((g) => (
                <tr key={g.id}>
                  <td>{g.full_name}</td>
                  <td className="small">{g.email}</td>
                  <td>
                    <input
                      key={`${g.id}-${g.table_no ?? ''}`}
                      className="input table-input"
                      defaultValue={g.table_no ?? ''}
                      aria-label={`${g.full_name} ширээ`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') e.currentTarget.blur(); // Enter дарахад хадгална
                      }}
                      onBlur={async (e) => {
                        const v = e.target.value.trim();
                        if (v === (g.table_no ?? '')) return;
                        const data = await call('PATCH', '/api/admin/guests', { id: g.id, table: v });
                        if (data) {
                          setToast(v ? `✓ ${g.full_name}: ширээ ${v} хадгалагдлаа` : `✓ ${g.full_name}: ширээ хасагдлаа`);
                        }
                      }}
                    />
                  </td>
                  <td className="small">{fmt(g.opened_at)}</td>
                  <td>
                    <select
                      className="input"
                      value={g.rsvp ?? ''}
                      aria-label={`${g.full_name} хариу`}
                      onChange={(e) => call('PATCH', '/api/admin/guests', { id: g.id, rsvp: e.target.value || null })}
                    >
                      <option value="">Хариугүй</option>
                      <option value="yes">Ирнэ</option>
                      <option value="no">Ирэхгүй</option>
                    </select>{' '}
                    <span className={`badge ${g.rsvp ?? 'none'}`}>
                      {g.rsvp === 'yes' ? '✓' : g.rsvp === 'no' ? '✕' : '…'}
                    </span>
                  </td>
                  <td className="small">{fmt(g.rsvp_at)}</td>
                  <td>
                    <button type="button" className="btn" onClick={() => remove(g)} disabled={busy}>
                      Устгах
                    </button>
                  </td>
                </tr>
              ))}
              {!visible.length && (
                <tr>
                  <td colSpan={7} className="small" style={{ padding: 24, textAlign: 'center' }}>
                    Зочин алга
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="kicker" style={{ justifyContent: 'flex-start' }}>
          ЗОЧИН НЭМЭХ
        </div>
        <p className="small" style={{ lineHeight: 1.6 }}>
          Excel-ээс «Нэр | Имэйл | Ширээ» баганыг хуулж шууд буулгана уу. Мөр бүрт нэг хүн. Ширээ заавал биш.
          Имэйл давхардвал нэр, ширээг нь шинэчилнэ.
        </p>
        <textarea
          className="input"
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          placeholder={'О.Баярпүрэв\tbayarpurev@bodigroup.mn\t7\nБ.Сарангэрэл, sarangerel@bodigroup.mn, 3'}
          aria-label="Зочдын жагсаалт"
        />
        <div className="toolbar" style={{ marginTop: 12 }}>
          <button type="button" className="btn solid" onClick={addBulk} disabled={busy || !bulk.trim()}>
            Жагсаалтад нэмэх
          </button>
          <span className="small">{parseBulk(bulk).length} мөр уншигдлаа</span>
        </div>
        {msg && <div className={`msg ${msg.err ? 'err' : ''}`}>{msg.text}</div>}
      </section>

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 24,
            transform: 'translateX(-50%)',
            zIndex: 50,
            padding: '12px 18px',
            borderRadius: 10,
            background: '#EEF4FF',
            color: '#04102E',
            fontSize: 14,
            fontWeight: 500,
            boxShadow: '0 10px 30px rgba(0,0,0,.35), 0 0 24px rgba(127,178,255,.4)',
          }}
        >
          {toast}
        </div>
      )}
    </main>
  );
}