import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CircleDot, Gem, Rocket, Route } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { platformRequest, PlatformRequestError } from '../../services/platform';

type Round = {
  id: string; revision: number; phase: 'ready' | 'active' | 'done'; step: number; picks: number[];
  factor: number; start?: number; outcome?: number[] | number | null; payout?: number; seed?: string;
  commit: string; clientSeed?: string;
};
type OriginalResponse = { round?: Round; history?: Round[]; cents: number };

const games = {
  crash: { title: 'Crash', icon: Rocket },
  plinko: { title: 'Plinko', icon: CircleDot },
  mines: { title: 'Mines', icon: Gem },
  dino: { title: 'Dino', icon: Route },
};
const money = (cents: number) => (cents / 100).toFixed(2) + ' ₼';
const button = 'rounded-xl bg-[#087BFF] px-4 py-2 font-semibold text-white disabled:opacity-40';
const secondary = 'rounded-xl border border-[#3B3D46] px-4 py-2 disabled:opacity-40';

function PlinkoBoard({ path }: { path: number[] }) {
  const ball = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ball.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const points = path.reduce((positions, side) => [...positions, positions[positions.length - 1] + (side ? 1 : -1)], [0]);
    const animation = ball.current.animate(points.map((x, index) => ({
      left: (50 + x * 5) + '%', top: (4 + index * 11) + '%',
    })), { duration: 1700, easing: 'ease-in-out', fill: 'forwards' });
    return () => animation.cancel();
  }, [path]);
  const last = path.reduce((x, side) => x + (side ? 1 : -1), 0);
  return <div className="relative mx-auto min-h-52 max-w-sm rounded-xl bg-[#101B2B]" role="img" aria-label="Topun təsdiqlənmiş Plinko yolu">
    {Array.from({ length: 8 }, (_, row) => <div key={row} className="absolute inset-x-0 flex justify-center gap-[8%]" style={{ top: (11 + row * 10) + '%' }}>
      {Array.from({ length: row + 2 }, (_, cell) => <span key={cell} className="size-2 shrink-0 rounded-full bg-[#527595]" />)}
    </div>)}
    <div ref={ball} className="absolute size-4 -translate-x-1/2 rounded-full bg-[#FFD17A]" style={{ left: (50 + last * 5) + '%', top: '92%' }} />
  </div>;
}

export function OriginalsPage({ kind }: { kind: string }) {
  const { authReady, isAuthenticated, setAuthMode, navigate } = usePlatform();
  const [round, setRound] = useState<Round>();
  const [history, setHistory] = useState<Round[]>([]);
  const [balance, setBalance] = useState<number>();
  const [stake, setStake] = useState('1.00');
  const [auto, setAuto] = useState('');
  const [seed, setSeed] = useState<string>(() => crypto.randomUUID());
  const [proof, setProof] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const { title, icon: Icon } = games[kind as keyof typeof games];

  const send = useCallback(async (action: string, previous?: Round, args = {}) => {
    if (pending.current) return;
    pending.current = true;
    if (action !== 'tick') { setBusy(true); setError(''); }
    try {
      const result = await platformRequest<OriginalResponse>('/api/games/launch?mode=originals', 'POST', {
        action, kind, ...(previous && { id: previous.id, revision: previous.revision }), ...args,
      });
      setBalance(result.cents);
      if (result.round) setRound(result.round);
      if (result.history) setHistory(result.history);
    } catch (e) {
      if (action === 'tick') return;
      setError(e instanceof PlatformRequestError && e.status === 403 ? 'Hesabın oyun icazəsi yoxdur.'
        : 'Əməliyyat alınmadı. Demo balansını yoxla və raundu yenilə.');
    } finally {
      pending.current = false;
      if (action !== 'tick') setBusy(false);
    }
  }, [kind]);

  useEffect(() => { if (isAuthenticated) void send('prepare'); }, [isAuthenticated, send]);
  useEffect(() => {
    if (kind !== 'crash' || round?.phase !== 'active') return;
    const timer = window.setInterval(() => void send('tick', round), 1200);
    return () => window.clearInterval(timer);
  }, [kind, round, send]);

  async function verify(item: Round) {
    if (!item.seed) return;
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(item.seed));
    const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
    setProof(current => ({ ...current, [item.id]: digest === item.commit }));
  }

  return (
    <section className="space-y-5 rounded-2xl border border-[#303238] bg-[#1C1D20] p-4 sm:p-7">
      <button onClick={() => navigate('/games/section/originals')} className="flex items-center gap-2 text-sm">
        <ArrowLeft className="size-4" /> Originals bölməsinə qayıt
      </button>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-3 text-2xl font-bold"><Icon className="size-7 text-[#5CA8FF]" /> {title}</h1>
        {balance !== undefined && <p aria-live="polite">Demo balansı <strong>{money(balance)}</strong></p>}
      </header>
      <p className="text-sm text-[#B4BAC6]">LOTObet Originals · Yalnız virtual demo</p>
      {authReady && !isAuthenticated && <button className={button} onClick={() => setAuthMode('login')}>Daxil ol</button>}
      {error && <p role="alert" className="text-sm text-[#FFBBAA]">{error}</p>}
      {round?.phase === 'ready' && <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        if (!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(stake.trim())) { setError('Məbləği 1.00–100.00 ₼ aralığında daxil et.'); return; }
        const [whole, part = ''] = stake.trim().replace(',', '.').split('.');
        void send('bet', round, { stake: Number(whole) * 100 + Number(part.padEnd(2, '0')), clientSeed: seed,
          ...(auto && { auto: Number(auto) }) });
      }}>
        <label className="grid gap-1">Virtual mərc
          <input value={stake} onChange={e => setStake(e.target.value)} inputMode="decimal" className={secondary} />
        </label>
        <label className="grid gap-1">Müştəri toxumu
          <input value={seed} onChange={e => setSeed(e.target.value)} maxLength={64} className={secondary} />
        </label>
        {kind === 'crash' && <label className="grid gap-1">Avtomatik çıxış pilləsi (1–12)
          <input type="number" min={1} max={12} value={auto} onChange={e => setAuto(e.target.value)} className={secondary} />
        </label>}
        <button className={button} disabled={busy}>Raunda başla</button>
      </form>}
      {round?.phase === 'active' && <div className="space-y-4">
        <p className="text-3xl font-bold tabular-nums">{(Math.max(100, round.factor) / 100).toFixed(2)}×</p>
        {kind !== 'crash' && <div className="grid max-w-sm grid-cols-4 gap-2">
          {Array.from({ length: kind === 'mines' ? 16 : 4 }, (_, index) =>
            <button key={index} type="button" className={secondary} disabled={busy || (kind === 'mines' && round.picks.includes(index))}
              onClick={() => void send('pick', round, { pick: index })}>
              {kind === 'mines' && round.picks.includes(index) ? '◆' : index + 1}
            </button>)}
        </div>}
        <button className={button} disabled={busy || !round.step} onClick={() => void send('cash', round)}>Virtual uduşu götür</button>
      </div>}
      {round?.phase === 'done' && <div className="space-y-3">
        {kind === 'plinko' && Array.isArray(round.outcome) && <PlinkoBoard path={round.outcome} />}
        <p role="status">Virtual uduş {money(round.payout ?? 0)}</p>
        <button className={button} disabled={busy} onClick={() => void send('prepare')}>Yeni raund</button>
      </div>}
      {round && <details className="space-y-2 break-all text-sm text-[#B4BAC6]">
        <summary>Raundun yoxlama məlumatları</summary>
        <p>Raund kodu {round.id}</p><p>SHA-256 öhdəliyi {round.commit}</p>
        {round.seed && <><p>Server toxumu {round.seed}</p><button className={secondary} onClick={() => void verify(round)}>Öhdəliyi yoxla</button>
          {proof[round.id] !== undefined && <p role="status">{proof[round.id] ? 'Toxum öhdəliyə uyğundur.' : 'Toxum öhdəliyə uyğun gəlmir.'}</p>}</>}
        {round.clientSeed && <p>Müştəri toxumu {round.clientSeed}</p>}
      </details>}
      {isAuthenticated && <button className={secondary} disabled={busy} onClick={() => void send(error ? 'prepare' : 'history')}>
        {error ? 'Raundu yenilə' : 'Demo tarixçəsi'}
      </button>}
      {history.map(item => <details key={item.id} className="break-all text-sm text-[#B4BAC6]">
        <summary>{item.id.slice(0, 8)} · {money(item.payout ?? 0)}</summary>
        <p>{item.id}</p><p>{item.commit}</p><p>{item.seed}</p><p>{item.clientSeed}</p>
        <button className={secondary} onClick={() => void verify(item)}>Öhdəliyi yoxla</button>
        {proof[item.id] !== undefined && <p role="status">{proof[item.id] ? 'Toxum öhdəliyə uyğundur.' : 'Toxum öhdəliyə uyğun gəlmir.'}</p>}
      </details>)}
    </section>
  );
}
