import { useCallback, useEffect, useRef, useState } from 'react';
import { platformRequest } from '../../services/platform';

type Kind = 'deposit' | 'withdrawal';
type Order = { id: string; kind: Kind; cents: number; status: keyof typeof statuses; username?: string; created_at: string };
type Overview = { account?: { available: number; reserved: number }; limits: { minimum: number; maximum: number }; orders: Order[] };
const statuses = { pending: 'Gözləmədə', approved: 'Təsdiqlənib', rejected: 'Rədd edilib' };
const money = (cents: number) => (Number(cents) / 100).toFixed(2) + ' ₼';
const border = 'rounded-lg border border-current/20 px-3 py-2';
const primary = 'rounded-lg bg-[#087BFF] px-4 py-2 font-semibold text-white disabled:opacity-50';
const paymentPath = '/api/wallet/session?scope=payments';

function toCents(value: string) {
  if (!/^\d{1,6}([.,]\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.replace(',', '.').split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function SandboxPayments({ kind, admin = false }: { kind?: Kind; admin?: boolean }) {
  const [data, setData] = useState<Overview>();
  const [amount, setAmount] = useState('');
  const [limits, setLimits] = useState({ minimum: '', maximum: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const attempt = useRef<{ id: string; cents: number } | null>(null);
  const load = useCallback(async (signal?: AbortSignal) => {
    const result = admin ? await platformRequest<Overview>('/api/admin/catalog?scope=payments', 'GET', undefined, signal)
      : await platformRequest<Overview>(paymentPath, 'POST', { action: 'history' }, signal);
    setData(result);
    setLimits({ minimum: (result.limits.minimum / 100).toFixed(2), maximum: (result.limits.maximum / 100).toFixed(2) });
  }, [admin]);
  useEffect(() => {
    const control = new AbortController();
    load(control.signal).catch(() => { if (!control.signal.aborted) setError('Sandbox ödəniş xidməti əlçatan deyil.'); });
    return () => control.abort();
  }, [load]);

  async function submit(payload: object) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await platformRequest(admin ? '/api/admin/catalog' : paymentPath, admin ? 'PUT' : 'POST', payload);
      attempt.current = null;
      setAmount('');
      await load();
    } catch {
      setError('Sorğu tamamlanmadı. Limit, balans və əməliyyat statusunu yoxla.');
    } finally { setBusy(false); }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">{admin ? 'Sandbox ödəniş idarəetməsi' : kind === 'deposit' ? 'Sandbox depoziti' : 'Sandbox çıxarışı'}</h2>
      <p className="text-sm">Virtual sınaq cüzdanı · Real ödəniş aparılmır</p>
      {data?.account && <p>İstifadəyə açıq {money(data.account.available)} · Rezerv {money(data.account.reserved)}</p>}
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
      {data && admin && <form className="grid gap-3 sm:grid-cols-3" onSubmit={e => {
        e.preventDefault();
        const minimum = toCents(limits.minimum), maximum = toCents(limits.maximum);
        if (!minimum || !maximum || minimum > maximum) { setError('Limitləri yoxla.'); return; }
        void submit({ action: 'sandbox_payment_limits', minimum, maximum });
      }}>
        <label className="grid gap-1">Minimum AZN<input className={border} inputMode="decimal" value={limits.minimum}
          onChange={e => setLimits({ ...limits, minimum: e.target.value })} /></label>
        <label className="grid gap-1">Maksimum AZN<input className={border} inputMode="decimal" value={limits.maximum}
          onChange={e => setLimits({ ...limits, maximum: e.target.value })} /></label>
        <button className={primary} disabled={busy}>Limitləri saxla</button>
      </form>}
      {data && kind && <form className="grid gap-3" onSubmit={e => {
        e.preventDefault();
        const cents = toCents(amount);
        if (!cents || cents < data.limits.minimum || cents > data.limits.maximum) { setError('Məbləği göstərilən limitlər daxilində yaz.'); return; }
        if (attempt.current?.cents !== cents) attempt.current = { id: crypto.randomUUID(), cents };
        void submit({ action: 'request', kind, ...attempt.current });
      }}>
        <label className="grid gap-1">Məbləğ ({money(data.limits.minimum)} – {money(data.limits.maximum)})
          <input className={border} inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} required />
        </label>
        <button className={primary} disabled={busy}>Virtual sorğu yarat</button>
      </form>}
      <h3 className="font-semibold">Sandbox tarixçəsi</h3>
      {!data?.orders.length && <p className="text-sm">Əməliyyat yoxdur.</p>}
      <ul className="space-y-2">
        {data?.orders.map(order => <li key={order.id} className={border + ' flex flex-wrap items-center justify-between gap-2'}>
          <span>{order.username && order.username + ' · '}{order.kind === 'deposit' ? 'Depozit' : 'Çıxarış'} · {money(order.cents)}</span>
          <span>{statuses[order.status]}</span>
          {admin && order.status === 'pending' && <div className="flex gap-2">
            <button disabled={busy} className={primary} onClick={() => void submit({ action: 'sandbox_payment_status', id: order.id, cents: order.cents, status: 'approved' })}>Təsdiqlə</button>
            <button disabled={busy} className={border} onClick={() => void submit({ action: 'sandbox_payment_status', id: order.id, cents: order.cents, status: 'rejected' })}>Rədd et</button>
          </div>}
        </li>)}
      </ul>
    </section>
  );
}
