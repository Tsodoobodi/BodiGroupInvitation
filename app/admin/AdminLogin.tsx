'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    setLoading(false);
    if (!res || !res.ok) {
      const data = res ? ((await res.json().catch(() => ({}))) as { error?: string }) : {};
      setError(data.error ?? 'Нэвтэрч чадсангүй');
      return;
    }
    router.refresh();
  }

  return (
    <main className="gate">
      <div className="gate-inner">
        <div className="eyebrow">BODI NIGHT · ADMIN</div>
        <h1 className="f-deco">Зочдын бүртгэл</h1>
        <form className="gate-form" onSubmit={submit}>
          <label htmlFor="pw" className="field-label">
            НУУЦ ҮГ
          </label>
          <input
            id="pw"
            type="password"
            className={`field ${error ? 'err' : ''}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
          />
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button type="submit" className="btn-primary" disabled={loading || !password}>
            {loading ? 'ШАЛГАЖ БАЙНА…' : 'НЭВТРЭХ'}
          </button>
        </form>
      </div>
    </main>
  );
}
