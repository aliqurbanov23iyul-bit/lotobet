import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, GripVertical, LayoutGrid, ListFilter, Save, Star } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { loadAdminCatalog, platformRequest, PlatformRequestError, type AdminCatalog, type CatalogSettings, type EditorialSection, type GameOverride } from '../../services/platform';
import { OperationsPanel } from './OperationsPanel';

const button = 'min-h-9 rounded-lg border border-[#303238] bg-[#24262A] px-3 py-1.5 text-sm hover:border-[#087BFF] disabled:opacity-40';
const input = 'min-h-9 w-full rounded-lg border border-[#303238] bg-[#17181A] px-3 py-1.5 text-sm';
const PANEL = 'rounded-2xl border border-[#303238] bg-[#1C1D20] p-4 sm:p-5';
const PAGE_SIZE = 20;

function reorder<T>(values: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= values.length || to >= values.length) return values;
  const next = [...values];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export const CatalogAdminPage: React.FC = () => {
  const { navigate, logout, user } = usePlatform();
  const [data, setData] = useState<AdminCatalog>();
  const [draft, setDraft] = useState<CatalogSettings>();
  const [browseRivo, setBrowseRivo] = useState(false);
  const [tab, setTab] = useState<'home' | 'games' | 'users' | 'site'>('home');
  const [sectionId, setSectionId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [search, setSearch] = useState('');
  const [provider, setProvider] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [csa, setCsa] = useState<{ games: number; providers: number; demos: number; walletRegistered: boolean | null } | null>();
  const [rivo, setRivo] = useState<{ games: number; providers: number; publicDemoApproved: boolean; demoGames: number } | null>();
  const dragSection = useRef<string | null>(null);
  const dragGame = useRef<number | string | null>(null);
  const [filter, setFilter] = useState<'all' | 'featured' | 'hidden' | 'unavailable'>('all');

  useEffect(() => {
    const controller = new AbortController();
    loadAdminCatalog(controller.signal, browseRivo).then(result => {
      setProvider('');
      setPage(1);
      setData(result);
      setDraft(result.settings);
      setSectionId(result.settings.sections[0]?.id ?? '');
      platformRequest<NonNullable<typeof csa>>('/api/csa/status', 'GET', undefined, controller.signal).then(setCsa).catch(() => {
        if (!controller.signal.aborted) setCsa(null);
      });
      platformRequest<NonNullable<typeof rivo>>('/api/games/catalog?scope=status&source=rivocode', 'GET', undefined, controller.signal)
        .then(setRivo).catch(() => { if (!controller.signal.aborted) setRivo(null); });
    }).catch(() => {
      if (!controller.signal.aborted) setNotice('İdarəetmə xidməti əlçatan deyil. Database bağlantısını və admin icazəsini yoxla.');
    });
    return () => controller.abort();
  }, [browseRivo]);

  const gameMap = useMemo(() => new Map(data?.catalog.games.map(game => [game.id, game])), [data]);
  const providerMap = useMemo(() => new Map(data?.catalog.providers.map(p => [p.slug, p.name])), [data]);
  const selected = draft?.sections.find(s => s.id === sectionId);
  const query = search.trim().toLocaleLowerCase('az');
  const matches = useMemo(() => (data?.catalog.games ?? []).filter(game => {
    if (provider && game.provider !== provider) return false;
    if (filter !== 'all' && !draft?.gameOverrides[game.id]?.[filter]) return false;
    return !query || (game.title + ' ' + game.provider + ' ' + game.id).toLocaleLowerCase('az').includes(query);
  }), [data, provider, query, filter, draft?.gameOverrides]);
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = matches.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const updateSection = (id: string, replace: (section: EditorialSection) => EditorialSection) => {
    setDraft(current => current && { ...current, sections: current.sections.map(s => s.id === id ? replace(s) : s) });
  };
  const moveSection = (fromId: string, toId: string) => setDraft(current => {
    if (!current) return current;
    const from = current.sections.findIndex(s => s.id === fromId);
    const to = current.sections.findIndex(s => s.id === toId);
    return { ...current, sections: reorder(current.sections, from, to) };
  });
  const moveGame = (from: number | string, to: number | string) => {
    if (!selected) return;
    updateSection(selected.id, s => ({ ...s, gameIds: reorder(s.gameIds, s.gameIds.indexOf(from), s.gameIds.indexOf(to)) }));
  };
  const pin = (id: number | string) => {
    if (!selected) return;
    updateSection(selected.id, s => ({ ...s, gameIds: [id, ...s.gameIds.filter(g => g !== id)].slice(0, 112) }));
  };
  const patchGame = (id: number | string, patch: GameOverride) => setDraft(current => current && ({
    ...current, gameOverrides: { ...current.gameOverrides, [id]: { ...current.gameOverrides[id], ...patch } },
  }));
  const save = async () => {
    if (!draft || saving) return;
    setSaving(true);
    setNotice('');
    try {
      const result = await platformRequest<{ settings: CatalogSettings }>('/api/admin/catalog', 'PUT', draft);
      if (result.settings.source !== data?.settings.source) {
        const latest = await loadAdminCatalog(new AbortController().signal);
        setData(latest);
        setDraft(latest.settings);
        return;
      }
      setDraft(result.settings);
      setData(current => current && { ...current, settings: result.settings });
      setNotice('Dəyişikliklər saxlanıldı.');
    } catch (error) {
      setNotice(error instanceof PlatformRequestError && error.status === 409
        ? 'Bu arada kataloq dəyişdirilib. Səhifəni yenilə və son versiyaya düzəliş et.'
        : 'Saxlama alınmadı. Kateqoriya adlarını, şəkil ünvanlarını və bağlantını yoxla.');
    } finally {
      setSaving(false);
    }
  };
  const addSection = (event: React.FormEvent) => {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title || !draft || draft.sections.length >= 30) return;
    const id = 'category-' + crypto.randomUUID().slice(0, 8);
    setDraft({ ...draft, sections: [...draft.sections, { id, title, gameIds: [], limit: 14, providers: [] }] });
    setSectionId(id);
    setNewTitle('');
  };

  return (
    <main className="min-h-dvh bg-[#141414] p-4 text-[#F5F6F8] sm:p-8">
      <div className="mx-auto max-w-[1240px] space-y-5">
        <header className={PANEL + ' flex flex-wrap items-center justify-between gap-3'}>
          <div className="flex items-center gap-3">
            <button type="button" className={button} onClick={() => navigate('/')} aria-label="Sayta qayıt"><ArrowLeft className="size-5" /></button>
            <div><h1 className="text-xl font-bold">LOTObet idarəetməsi</h1><p className="text-sm text-[#A0A6B2]">{user.email}</p></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} onClick={logout}>Çıxış</button>
            <button type="button" disabled={!draft || saving || tab === 'users' || tab === 'site'} onClick={save} className={button + ' inline-flex items-center gap-2 border-[#087BFF]'}>
              <Save className="size-4" /> {saving ? 'Saxlanılır…' : 'Yadda saxla'}
            </button>
          </div>
        </header>
        <nav aria-label="Admin bölmələri" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={tab === 'home'} className={button + ' inline-flex items-center gap-2 aria-pressed:border-[#087BFF]'} onClick={() => setTab('home')}>
            <LayoutGrid className="size-5" /> Ana səhifə
          </button>
          <button type="button" aria-pressed={tab === 'games'} className={button + ' inline-flex items-center gap-2 aria-pressed:border-[#087BFF]'} onClick={() => setTab('games')}>
            <ListFilter className="size-5" /> Oyun kataloqu
          </button>
          <button type="button" aria-pressed={tab === 'users'} className={button} onClick={() => setTab('users')}>İstifadəçilər və audit</button>
          <button type="button" aria-pressed={tab === 'site'} className={button} onClick={() => setTab('site')}>Sayt parametrləri</button>
        </nav>
        {(tab === 'games' || tab === 'home') && <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={browseRivo} onChange={event => {
            setDraft(undefined);
            setData(undefined);
            setBrowseRivo(event.target.checked);
          }} />
          RivoCode kataloqunu idarə et
        </label>}
        {(tab === 'users' || tab === 'site') && <OperationsPanel tab={tab} />}
        {draft && tab === 'games' && <section className={PANEL + ' space-y-2'}>
          <label className="grid gap-1 text-sm">Kataloq mənbəyi
            <select className={input} value={draft.source ?? 'bigbang'} onChange={event =>
              setDraft({ ...draft, source: event.target.value as CatalogSettings['source'] })}>
              <option value="bigbang">BigBang</option>
              <option value="csa" disabled={csa?.demos === 0}>CSA</option>
              <option value="rivocode" disabled={!rivo?.demoGames}>RivoCode</option>
            </select>
          </label>
          <p className="text-sm text-[#A0A6B2]">{rivo ? `RivoCode · ${rivo.providers} provayder · ${rivo.games} oyun` : 'RivoCode bağlantısı təsdiqlənməyib.'}</p>
        </section>}
        {csa !== undefined && (
          <section className={PANEL + ' text-sm text-[#A0A6B2]'} aria-label="CSA">
            {csa ? (
              <p><strong className="text-white">CSA</strong> · {csa.providers} provayder · {csa.games} oyun ·
                {' '}{csa.demos} demo · {csa.walletRegistered ? 'Wallet URL təsdiqlənib' : 'Wallet URL təsdiqlənməyib'}</p>
            ) : <p>CSA məlumatı hazırda əlçatan deyil.</p>}
          </section>
        )}
        {notice && <p role="status" className={PANEL}>{notice}</p>}
        {!draft && !notice && <p role="status">Kataloq yüklənir…</p>}
        <fieldset disabled={saving} className="min-w-0">
        {draft && tab === 'home' && (
          <div className="grid gap-4 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.6fr)]">
            <section className={PANEL + ' space-y-3'}>
              <h2 className="text-lg font-bold">Kateqoriya sırası</h2>
              <ul className="space-y-1">
                {draft.sections.map((section, i) => (
                  <li key={section.id} draggable onDragStart={event => {
                    dragSection.current = section.id;
                    event.dataTransfer.setData('text/plain', section.id);
                  }} onDragEnd={() => { dragSection.current = null; }} onDragOver={event => { if (dragSection.current) event.preventDefault(); }}
                    onDrop={event => {
                      event.preventDefault();
                      if (dragSection.current) moveSection(dragSection.current, section.id);
                      dragSection.current = null;
                    }} className="flex items-center gap-1 rounded-lg bg-[#17181A] p-1.5">
                    <GripVertical className="size-4 shrink-0 text-[#A0A6B2] cursor-grab" aria-hidden="true" />
                    <button type="button" aria-pressed={section.id === sectionId} className="min-w-0 flex-1 py-1 text-left text-sm truncate aria-pressed:text-[#9ACDFF]" onClick={() => setSectionId(section.id)}>{section.title}</button>
                    <button type="button" disabled={i === 0} className={button + ' px-1.5'} aria-label={section.title + ' yuxarı keçir'} onClick={() => moveSection(section.id, draft.sections[i - 1].id)}><ArrowUp className="size-4" /></button>
                    <button type="button" disabled={i === draft.sections.length - 1} className={button + ' px-1.5'} aria-label={section.title + ' aşağı keçir'} onClick={() => moveSection(section.id, draft.sections[i + 1].id)}><ArrowDown className="size-4" /></button>
                  </li>
                ))}
              </ul>
              <form onSubmit={addSection} className="flex gap-2">
                <input className={input} aria-label="Yeni kateqoriya" placeholder="Yeni kateqoriya" value={newTitle} onChange={e => setNewTitle(e.target.value)} maxLength={70} required />
                <button className={button}>Əlavə et</button>
              </form>
            </section>
            <section className={PANEL + ' space-y-4'}>
              {selected && <>
                <label className="block space-y-1 text-sm">Kateqoriyanın adı
                  <input className={input} value={selected.title} maxLength={70} onChange={e => updateSection(selected.id, s => ({ ...s, title: e.target.value }))} />
                </label>
                <label className="block space-y-1 text-sm">Ana səhifədə oyun sayı
                  <input className={input} type="number" min="1" max="28" value={selected.limit} onChange={e => updateSection(selected.id, s => ({ ...s, limit: e.target.valueAsNumber || 1 }))} />
                </label>
                <details className="rounded-xl border border-[#303238] p-3">
                  <summary className="cursor-pointer text-sm font-semibold">Kateqoriyanın provayderləri</summary>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {data?.catalog.providers.map(p => <label key={p.slug} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={selected.providers.includes(p.slug)} onChange={e => updateSection(selected.id, s => ({
                        ...s, providers: e.target.checked ? [...s.providers, p.slug] : s.providers.filter(id => id !== p.slug),
                      }))} /> {p.name}
                    </label>)}
                  </div>
                </details>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">Ön sıralardakı oyunlar</h3>
                  <button type="button" className={button} onClick={() => { setFilter('all'); setProvider(''); setPage(1); setTab('games'); }}>Kataloqdan seç</button>
                </div>
                <ul className="space-y-1">
                  {selected.gameIds.map((id, i) => {
                    const title = gameMap.get(id)?.title ?? String(id);
                    return <li key={id} draggable onDragStart={e => { dragGame.current = id; e.dataTransfer.setData('text/plain', String(id)); }}
                      onDragEnd={() => { dragGame.current = null; }} onDragOver={e => { if (dragGame.current) e.preventDefault(); }}
                      onDrop={e => { e.preventDefault(); if (dragGame.current) moveGame(dragGame.current, id); dragGame.current = null; }}
                      className="flex flex-wrap items-center gap-1 rounded-lg bg-[#17181A] p-1.5 text-sm">
                      <GripVertical className="size-4 cursor-grab text-[#A0A6B2]" aria-hidden="true" /><span className="min-w-0 flex-1">{title}</span>
                      <button type="button" className={button + ' px-1.5'} disabled={i === 0} aria-label={title + ' yuxarı keçir'} onClick={() => moveGame(id, selected.gameIds[i - 1])}><ArrowUp className="size-4" /></button>
                      <button type="button" className={button + ' px-1.5'} disabled={i === selected.gameIds.length - 1} aria-label={title + ' aşağı keçir'} onClick={() => moveGame(id, selected.gameIds[i + 1])}><ArrowDown className="size-4" /></button>
                      <button type="button" className={button} onClick={() => updateSection(selected.id, s => ({ ...s, gameIds: s.gameIds.filter(gameId => gameId !== id) }))}>Sıradan çıxar</button>
                    </li>;
                  })}
                </ul>
              </>}
            </section>
          </div>
        )}
        {draft && tab === 'games' && (
          <section className={PANEL + ' space-y-4'}>
            <details className="rounded-xl border border-[#303238] p-3">
              <summary className="cursor-pointer text-sm font-semibold">Provayderləri idarə et</summary>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {data?.catalog.providers.map(p => <label key={p.slug} className="flex gap-2 text-sm"><input type="checkbox" checked={!draft.disabledProviders.includes(p.slug)}
                  onChange={e => setDraft(current => current && { ...current, disabledProviders: e.target.checked
                    ? current.disabledProviders.filter(id => id !== p.slug) : [...current.disabledProviders, p.slug] })} />{p.name}</label>)}
              </div>
            </details>
            <div className="grid gap-2 sm:grid-cols-4">
              <input aria-label="Oyun axtar" className={input} placeholder="Oyun axtar" type="search" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
              <select aria-label="Provayder filtri" className={input} value={provider} onChange={e => { setProvider(e.target.value); setPage(1); }}>
                <option value="">Bütün provayderlər</option>{data?.catalog.providers.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}
              </select>
              <select aria-label="Oyun vəziyyəti" className={input} value={filter} onChange={e => { setFilter(e.target.value as typeof filter); setPage(1); }}>
                <option value="all">Bütün vəziyyətlər</option><option value="featured">Seçilmiş</option><option value="hidden">Gizli</option><option value="unavailable">Açılışı bağlı</option>
              </select>
              <select aria-label="Ön sıralama kateqoriyası" className={input} value={sectionId} onChange={e => setSectionId(e.target.value)}>
                {draft.sections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <p className="text-sm text-[#A0A6B2]">{matches.length} oyun</p>
            <ul className="divide-y divide-[#303238]">
              {visible.map(game => {
                const rule = draft.gameOverrides[game.id] ?? {};
                return <li key={game.id} className="grid min-w-0 gap-2 py-3 md:grid-cols-[1fr_1fr_1.4fr] md:items-center">
                  <div className="min-w-0"><p className="font-semibold break-words">{game.title}</p><p className="text-xs text-[#A0A6B2]">{providerMap.get(game.provider) ?? game.provider} · {game.id}</p></div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={button + ' flex items-center gap-1 aria-pressed:text-[#FFD280]'} aria-pressed={Boolean(rule.featured)} onClick={() => patchGame(game.id, { featured: !rule.featured })}><Star className="size-4" /> Seçilmiş</button>
                    <button type="button" className={button} disabled={!selected} onClick={() => pin(game.id)}>Önə çək</button>
                    <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={Boolean(rule.hidden)} onChange={e => patchGame(game.id, { hidden: e.target.checked })} /> Gizlət</label>
                    <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={rule.unavailable ?? Boolean(game.unavailable)} onChange={e => patchGame(game.id, { unavailable: e.target.checked })} /> Açılışı bağla</label>
                  </div>
                  <label className="block space-y-1 text-xs text-[#A0A6B2]">Şəkil ünvanı · {game.title}
                    <input className={input} type="url" placeholder="Provayderin standart şəkli" value={rule.cover ?? ''} maxLength={600}
                      onChange={e => patchGame(game.id, { cover: e.target.value })} />
                  </label>
                </li>;
              })}
            </ul>
            {pageCount > 1 && <div className="flex items-center justify-center gap-3">
              <button type="button" className={button} disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>Əvvəlki</button>
              <span>{safePage} / {pageCount}</span>
              <button type="button" className={button} disabled={safePage === pageCount} onClick={() => setPage(safePage + 1)}>Növbəti</button>
            </div>}
          </section>
        )}
        </fieldset>
      </div>
    </main>
  );
};

