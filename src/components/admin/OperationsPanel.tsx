import { useEffect, useState } from 'react';
import { INITIAL_BANNERS } from '../../config/banners';
import { platformRequest, type SitePreferences } from '../../services/platform';
import type { BannerItem } from '../../types';

const layout = 'rounded-2xl border border-[#303238] bg-[#1C1D20] p-4 space-y-4';
const field = 'rounded-lg border border-[#303238] bg-[#17181A] p-2';
const button = 'rounded-lg border border-[#385A7D] bg-[#18314E] px-4 py-2 hover:bg-[#204165] disabled:opacity-50';
const pageSize = 20;
const labels: Record<string, string> = {
  adjust_virtual: 'Virtual balans dəyişikliyi', block_user: 'Hesaba giriş dəyişikliyi',
  site_settings: 'Sayt parametrləri', catalog_settings: 'Kataloq parametrləri',
  admin_login: 'Admin girişi', admin_provisioned: 'Admin hesabı yaradıldı',
  admin_initial_password_changed: 'İlkin şifrə dəyişdirildi',
};
interface User { id: string; username: string; email: string | null; balance_cents: number; blocked: boolean; role: string }
interface RecordItem { id: number; target_id: string | null; action: string; created_at: string; data: { delta_cents?: number; blocked?: boolean; reason?: string } }
interface Overview { users: User[]; audit: RecordItem[]; site: Partial<SitePreferences> }
const money = (cents: number) => (cents / 100).toFixed(2) + ' ₼';

export function OperationsPanel({ tab }: { tab: 'users' | 'site' }) {
  const [data, setData] = useState<Overview>();
  const [search, setSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const [reload, setReload] = useState(0);
  const [userId, setUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [site, setSite] = useState<SitePreferences>();
  const selected = data?.users.find(item => item.id === userId);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ scope: 'management', search, offset: String(offset) });
    platformRequest<Overview>('/api/admin/catalog?' + query, 'GET', undefined, controller.signal).then(result => {
      setData(result);
      setSite({ brandName: 'LOTOBET', bonusesEnabled: true, wheelEnabled: true, banners: INITIAL_BANNERS, ...result.site });
    }).catch(() => { if (!controller.signal.aborted) setMessage('İdarəetmə məlumatları yüklənmədi.'); });
    return () => controller.abort();
  }, [search, offset, reload]);

  async function write(payload: object) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await platformRequest('/api/admin/catalog', 'PUT', { ...payload, request: crypto.randomUUID() });
      setMessage('Dəyişiklik saxlanıldı.');
      setReload(reload + 1);
      setAmount('');
    } catch {
      setMessage('Əməliyyat alınmadı. Daxil etdiyin məlumatları və balansı yoxla.');
    } finally { setBusy(false); }
  }

  function changeBanner(id: string, patch: Partial<BannerItem>) {
    setSite(current => current && { ...current, banners: current.banners.map(item => item.id === id ? { ...item, ...patch } : item) });
  }

  return <>
    {message && <p role="status" className={layout}>{message}</p>}
    {tab === 'users' ? <>
      <section className={layout}>
        <h2 className="text-lg font-bold">İstifadəçilər və virtual balanslar</h2>
        <form className="flex flex-wrap gap-2" onSubmit={event => {
          event.preventDefault();
          setSearch(String(new FormData(event.currentTarget).get('search') ?? ''));
          setOffset(0);
        }}>
          <input className={field} name="search" maxLength={128} aria-label="İstifadəçi adı, e-poçt və ya ID" />
          <button className={button}>Axtar</button>
        </form>
        {data && <ul className="space-y-1">
          {data.users.slice(0, pageSize).map(item => <li key={item.id}>
            <button type="button" className={field + ' flex w-full flex-wrap items-center justify-between gap-2 text-left'}
              aria-pressed={item.id === userId} onClick={() => setUserId(item.id)}>
              <span>{item.username} <span className="text-[#A0A6B2]">{item.email}</span></span>
              <span>{money(item.balance_cents)}{item.blocked ? ' · Bloklanıb' : ''}</span>
            </button>
          </li>)}
          {!data.users.length && <li>İstifadəçi tapılmadı.</li>}
        </ul>}
        <div className="flex gap-2">
          <button type="button" className={button} disabled={offset === 0} onClick={() => setOffset(offset - pageSize)}>Əvvəlki</button>
          <button type="button" className={button} disabled={(data?.users.length ?? 0) <= pageSize}
            onClick={() => setOffset(offset + pageSize)}>Növbəti</button>
        </div>
        {selected?.role === 'player' && <div className="space-y-3 border-t border-[#303238] pt-3">
          <p>{selected.username} · {money(selected.balance_cents)}</p>
          <form className="flex flex-wrap gap-2" onSubmit={event => {
            event.preventDefault();
            if (!/^-?\d{1,5}(?:[.,]\d{1,2})?$/.test(amount)) { setMessage('AZN məbləğini düzgün daxil et.'); return; }
            const [whole, fraction = ''] = amount.replace('-', '').replace(',', '.').split('.');
            const cents = (Number(whole) * 100 + Number(fraction.padEnd(2, '0'))) * (amount.startsWith('-') ? -1 : 1);
            void write({ action: 'adjust_virtual', target: selected.id, change: cents, reason });
          }}>
            <input className={field} inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)}
              aria-label="Virtual AZN dəyişikliyi" placeholder="17.00" required />
            <input className={field} value={reason} onChange={event => setReason(event.target.value)}
              aria-label="Balans düzəlişinin səbəbi" placeholder="Düzəlişin səbəbi" minLength={3} maxLength={240} required />
            <button className={button} disabled={busy}>Virtual balansı dəyiş</button>
            <button type="button" className={button} disabled={busy}
              onClick={() => write({ action: 'block_user', target: selected.id, enabled: !selected.blocked })}>
              {selected.blocked ? 'Bloku aç' : 'Hesabı blokla'}
            </button>
          </form>
          <p className="text-sm text-[#A0A6B2]">Balansı azaltmaq üçün mənfi məbləğ daxil et.</p>
        </div>}
      </section>
      <section className={layout}>
        <h2 className="text-lg font-bold">Əməliyyat və audit tarixçəsi</h2>
        <ul className="space-y-2 text-sm">
          {data?.audit.map(item => <li key={item.id} className="flex flex-wrap gap-x-3 gap-y-1">
            <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString('az-AZ')}</time>
            <span>{labels[item.action] ?? item.action}</span>
            {item.target_id && <span>{item.target_id.slice(0, 8).toUpperCase()}</span>}
            {item.data.delta_cents !== undefined && <span>{money(item.data.delta_cents)}</span>}
            {item.data.reason && <span>{item.data.reason}</span>}
            {item.data.blocked !== undefined && <span>{item.data.blocked ? 'Bloklandı' : 'Blok açıldı'}</span>}
          </li>)}
          {data?.audit.length === 0 && <li>Hələ əməliyyat yoxdur.</li>}
        </ul>
      </section>
    </> : site && <form className={layout} onSubmit={event => { event.preventDefault(); void write({ action: 'site_settings', settings: site }); }}>
      <h2 className="text-lg font-bold">Sayt parametrləri</h2>
      <label className="grid gap-1">Sayt adı<input className={field} value={site.brandName} required maxLength={28}
        onChange={event => setSite({ ...site, brandName: event.target.value })} /></label>
      <label className="flex gap-2"><input type="checkbox" checked={site.bonusesEnabled}
        onChange={event => setSite({ ...site, bonusesEnabled: event.target.checked })} />Bonuslar aktivdir</label>
      <label className="flex gap-2"><input type="checkbox" checked={site.wheelEnabled}
        onChange={event => setSite({ ...site, wheelEnabled: event.target.checked })} />Şans çarxı aktivdir</label>
      <p className="text-sm text-[#A0A6B2]">Çarx üçün minimum virtual balans yükləməsi 17.00 ₼.</p>
      <h3 className="font-semibold">Bannerlər</h3>
      {site.banners.map(item => <fieldset key={item.id} className="grid gap-2 rounded-lg border border-[#303238] p-3 sm:grid-cols-2">
        <legend className="px-1">{item.title || item.id}</legend>
        {([['title', 'Başlıq'], ['description', 'Təsvir'], ['desktopImage', 'Desktop şəkli'], ['mobileImage', 'Mobil şəkil'],
          ['buttonText', 'Düymə mətni'], ['targetRoute', 'Keçid']] as const).map(([name, label]) => (
          <label key={name} className="grid min-w-0 gap-1">{label}<input className={field} required value={item[name]}
            onChange={event => changeBanner(item.id, { [name]: event.target.value })} /></label>
        ))}
        <label className="grid gap-1">Sıra<input className={field} type="number" min="0" max="100" value={item.order}
          onChange={event => changeBanner(item.id, { order: Number(event.target.value) })} /></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={item.active}
          onChange={event => changeBanner(item.id, { active: event.target.checked })} />Göstər</label>
      </fieldset>)}
      <button className={button} disabled={busy}>Parametrləri saxla</button>
    </form>}
  </>;
}
