import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  FileText,
  Gamepad2,
  Gift,
  Headphones,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Megaphone,
  Monitor,
  Plug,
  Search,
  Settings,
  Smartphone,
  Users,
  Wallet,
} from 'lucide-react';
import { BannerItem } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { formatVirtualAmount, searchAdminUsers } from '../../utils/platformLogic';
import { CustomToggle } from '../ui/CustomControls';

type AdminSection =
  | 'dashboard'
  | 'users'
  | 'balances'
  | 'transactions'
  | 'games'
  | 'categories'
  | 'providers'
  | 'bonuses'
  | 'promotions'
  | 'banners'
  | 'support'
  | 'notifications'
  | 'system'
  | 'audit';

export const AdminPanelPage: React.FC = () => {
  const {
    user,
    navigate,
    games,
    toggleGameEnabled,
    banners,
    upsertBanner,
    toggleBannerActive,
    adminUsers,
    updateAdminUserBalance,
    transactions,
    bonuses,
    promotions,
    tickets,
    notifications,
    auditLogs,
    brandConfig,
    updateBrandConfig,
    showToast,
  } = usePlatform();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [userSearch, setUserSearch] = useState('');
  const [editingBalanceId, setEditingBalanceId] = useState<string | null>(null);
  const [balanceInput, setBalanceInput] = useState('');

  // Banner editor & preview state
  const [editingBanner, setEditingBanner] = useState<BannerItem>(
    banners[0] || {
      id: 'bn-new',
      slot: 'hero',
      title: '',
      description: '',
      desktopImage: '',
      mobileImage: '',
      buttonText: '',
      targetRoute: '/games',
      order: 1,
      active: true,
    }
  );
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  const filteredUsers = useMemo(
    () => searchAdminUsers(adminUsers, userSearch),
    [adminUsers, userSearch]
  );

  // Server-side authorization reminder: Frontend gate is paired with clear unauthorized check
  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#1C1D20] border border-[#303238] p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-[#F5F6F8]">İcazəsiz giriş</h1>
          <p className="text-sm text-[#A0A6B2]">
            Bu bölməyə daxil olmaq üçün administrator rolu tələb olunur.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-10 px-5 rounded-xl bg-[#087BFF] text-white text-sm font-semibold"
          >
            Ana səhifəyə qayıt
          </button>
        </div>
      </div>
    );
  }

  const menuItems: Array<{ id: AdminSection; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'İstifadəçilər', icon: <Users className="w-4 h-4" /> },
    { id: 'balances', label: 'Demo balanslar', icon: <Wallet className="w-4 h-4" /> },
    { id: 'transactions', label: 'Demo əməliyyat tarixçəsi', icon: <History className="w-4 h-4" /> },
    { id: 'games', label: 'Oyun kataloqu', icon: <Gamepad2 className="w-4 h-4" /> },
    { id: 'categories', label: 'Kateqoriyalar', icon: <Layers className="w-4 h-4" /> },
    { id: 'providers', label: 'Provayder konfiqurasiyası', icon: <Plug className="w-4 h-4" /> },
    { id: 'bonuses', label: 'Bonuslar', icon: <Gift className="w-4 h-4" /> },
    { id: 'promotions', label: 'Aksiyalar', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'banners', label: 'Bannerlər', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'support', label: 'Dəstək müraciətləri', icon: <Headphones className="w-4 h-4" /> },
    { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="w-4 h-4" /> },
    { id: 'system', label: 'Sistem parametrləri', icon: <Settings className="w-4 h-4" /> },
    { id: 'audit', label: 'Audit logs', icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#F5F6F8] flex flex-col lg:flex-row">
      {/* Distinct Administrative Sidebar */}
      <aside className="w-full lg:w-[260px] bg-[#161920] border-b lg:border-b-0 lg:border-r border-[#262B36] flex flex-col shrink-0">
        <div className="p-4 border-b border-[#262B36] flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-white tracking-tight">Admin Konsolu</div>
            <div className="text-[11px] text-[#747B87]">Demo İdarəetmə Paneli</div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-9 px-3 rounded-lg bg-[#232833] hover:bg-[#2C3240] text-xs font-medium text-[#F5F6F8] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Sayta keç</span>
          </button>
        </div>

        <nav className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto no-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                section === item.id
                  ? 'bg-[#087BFF] text-white'
                  : 'text-[#A0A6B2] hover:bg-[#1F242E] hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full space-y-6">
        <div className="rounded-xl bg-[#161920] border border-[#262B36] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A0A6B2]">
          <span>
            Qeyd: Bu paneldəki bütün maliyyə göstəriciləri yalnız virtual test məlumatlarıdır.
            Real pul əməliyyatları inteqrasiya edilməyib.
          </span>
          <span className="font-mono text-[#F5F6F8]">Operator ID: {user.publicId}</span>
        </div>

        {section === 'dashboard' && (
          <div className="space-y-6">
            <h1 className="text-xl font-bold">Ümumi İcmal (Demo)</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'İstifadəçilər', value: adminUsers.length },
                { label: 'Kataloq Şablonları', value: games.length },
                { label: 'Aktiv Bannerlər', value: banners.filter((b) => b.active).length },
                { label: 'Əməliyyatlar', value: transactions.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-[#161920] border border-[#262B36] p-4"
                >
                  <div className="text-xs text-[#A0A6B2]">{stat.label}</div>
                  <div className="text-2xl font-bold text-white tabular-nums mt-1">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(section === 'users' || section === 'balances') && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-xl font-bold">
                {section === 'users' ? 'İstifadəçilər' : 'Virtual balansın idarə edilməsi'}
              </h1>
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-[#747B87] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="ID, istifadəçi adı və ya e-mail axtar..."
                  aria-label="İstifadəçi axtarışı"
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#161920] border border-[#262B36] text-xs text-white focus:outline-none focus:border-[#087BFF]"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#161920] border border-[#262B36] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#262B36] text-[#A0A6B2]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">8 rəqəmli ID</th>
                    <th className="py-3 px-4 font-semibold">İstifadəçi adı</th>
                    <th className="py-3 px-4 font-semibold">E-mail</th>
                    <th className="py-3 px-4 font-semibold">Qeydiyyat tarixi</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Virtual balans</th>
                    {section === 'balances' && (
                      <th className="py-3 px-4 font-semibold text-right">Əməliyyat</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262B36]">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#747B87]">
                        Axtarışa uyğun istifadəçi tapılmadı.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.publicId} className="hover:bg-[#1C2029]">
                        <td className="py-3 px-4 font-mono tabular-nums text-[#F5F6F8]">
                          {u.publicId}
                        </td>
                        <td className="py-3 px-4 font-medium text-white">{u.username}</td>
                        <td className="py-3 px-4 text-[#A0A6B2]">{u.email}</td>
                        <td className="py-3 px-4 tabular-nums text-[#A0A6B2]">{u.registeredAt}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`font-medium ${
                              u.status === 'Aktiv'
                                ? 'text-[#00B84F]'
                                : u.status === 'Məhdudlaşdırılıb'
                                ? 'text-[#EF4444]'
                                : 'text-[#F59E0B]'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums">
                          {editingBalanceId === u.publicId ? (
                            <input
                              type="number"
                              value={balanceInput}
                              onChange={(e) => setBalanceInput(e.target.value)}
                              className="w-28 h-8 px-2 rounded bg-[#0F1115] border border-[#087BFF] text-right text-xs"
                            />
                          ) : (
                            formatVirtualAmount(u.virtualBalance)
                          )}
                        </td>
                        {section === 'balances' && (
                          <td className="py-3 px-4 text-right">
                            {editingBalanceId === u.publicId ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const num = Number(balanceInput);
                                  if (!Number.isNaN(num) && num >= 0) {
                                    updateAdminUserBalance(u.publicId, num);
                                  }
                                  setEditingBalanceId(null);
                                }}
                                className="px-2.5 py-1 rounded bg-[#00B84F] text-white text-[11px] font-semibold"
                              >
                                Yadda saxla
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBalanceId(u.publicId);
                                  setBalanceInput(String(u.virtualBalance));
                                }}
                                className="px-2.5 py-1 rounded bg-[#232833] hover:bg-[#087BFF] text-white text-[11px] font-medium"
                              >
                                Düzəliş et
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {section === 'transactions' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Demo əməliyyat tarixçəsi</h1>
            <div className="rounded-xl bg-[#161920] border border-[#262B36] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#262B36] text-[#A0A6B2]">
                  <tr>
                    <th className="py-3 px-4">Ref</th>
                    <th className="py-3 px-4">Başlıq</th>
                    <th className="py-3 px-4">Tarix</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Məbləğ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262B36]">
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="py-3 px-4 font-mono">{t.referenceCode}</td>
                      <td className="py-3 px-4">{t.title}</td>
                      <td className="py-3 px-4 tabular-nums text-[#A0A6B2]">
                        {t.date} {t.time}
                      </td>
                      <td className="py-3 px-4">{t.status}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">
                        {formatVirtualAmount(t.amount, t.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {section === 'games' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Oyun kataloqu (GameRegistry)</h1>
            <div className="rounded-xl bg-[#161920] border border-[#262B36] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#262B36] text-[#A0A6B2]">
                  <tr>
                    <th className="py-3 px-4">ID / Slug</th>
                    <th className="py-3 px-4">Ad</th>
                    <th className="py-3 px-4">Kateqoriya</th>
                    <th className="py-3 px-4">Modul / Provayder</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262B36]">
                  {games.map((g) => (
                    <tr key={g.id}>
                      <td className="py-3 px-4 font-mono text-[#A0A6B2]">{g.slug}</td>
                      <td className="py-3 px-4 font-semibold">{g.title}</td>
                      <td className="py-3 px-4 capitalize">{g.category}</td>
                      <td className="py-3 px-4 text-[#A0A6B2]">{g.provider}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => toggleGameEnabled(g.id)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-semibold ${
                            g.enabled
                              ? 'bg-[#00B84F]/15 text-[#00B84F]'
                              : 'bg-[#EF4444]/15 text-[#EF4444]'
                          }`}
                        >
                          {g.enabled ? 'Aktivdir' : 'Deaktiv'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {section === 'categories' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Kateqoriyalar</h1>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['slots', 'classic', 'mini'].map((cat) => (
                <div key={cat} className="rounded-xl bg-[#161920] border border-[#262B36] p-4">
                  <div className="text-sm font-bold capitalize">{cat}</div>
                  <div className="text-xs text-[#A0A6B2] mt-1 tabular-nums">
                    Oyun sayı: {games.filter((g) => g.category === cat).length}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'providers' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Provayder konfiqurasiyası (Codex)</h1>
            <div className="rounded-xl bg-[#161920] border border-[#262B36] p-5 space-y-2 text-xs text-[#A0A6B2]">
              <p>
                Hal-hazırda xarici kommersiya provayderləri qoşulmayıb. Bütün yuvalar gələcəkdə
                GitHub oyun repoları inteqrasiyası üçün standart adapter kimi saxlanılır.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[#F5F6F8] pt-2">
                {Array.from(new Set(games.map((g) => g.provider))).map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {section === 'bonuses' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Bonuslar siyahısı</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bonuses.map((b) => (
                <div key={b.id} className="rounded-xl bg-[#161920] border border-[#262B36] p-4">
                  <div className="flex justify-between text-sm font-bold">
                    <span>{b.title}</span>
                    <span className="text-[#087BFF]">{b.rewardLabel}</span>
                  </div>
                  <p className="text-xs text-[#A0A6B2] mt-1">{b.description}</p>
                  <div className="text-[11px] text-[#747B87] mt-2">
                    Status: {b.status} · Bitmə tarixi: {b.validUntil}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'promotions' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Aksiyalar</h1>
            <div className="space-y-3">
              {promotions.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#161920] border border-[#262B36] p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-bold">{p.title}</div>
                    <div className="text-xs text-[#A0A6B2]">{p.shortDescription}</div>
                  </div>
                  <span className="text-xs text-[#00B84F] shrink-0">
                    {p.startDate} — {p.endDate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'banners' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-xl font-bold">Banner İdarəetməsi</h1>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#161920] border border-[#262B36]">
                {banners.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setEditingBanner(b)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                      editingBanner.id === b.id
                        ? 'bg-[#087BFF] text-white'
                        : 'text-[#A0A6B2] hover:text-white'
                    }`}
                  >
                    {b.slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Editor Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  upsertBanner(editingBanner);
                }}
                className="xl:col-span-6 rounded-xl bg-[#161920] border border-[#262B36] p-5 space-y-3.5 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[#A0A6B2] block mb-1">Başlıq</label>
                    <input
                      type="text"
                      value={editingBanner.title}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, title: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[#A0A6B2] block mb-1">Düymə mətni</label>
                    <input
                      type="text"
                      value={editingBanner.buttonText}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, buttonText: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[#A0A6B2] block mb-1">Açıqlama</label>
                  <textarea
                    rows={2}
                    value={editingBanner.description}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, description: e.target.value })
                    }
                    className="w-full p-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[#A0A6B2] block mb-1">Desktop şəkli (URL)</label>
                    <input
                      type="text"
                      value={editingBanner.desktopImage}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, desktopImage: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[#A0A6B2] block mb-1">Mobil şəkli (URL)</label>
                    <input
                      type="text"
                      value={editingBanner.mobileImage}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, mobileImage: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="text-[#A0A6B2] block mb-1">Keçid ünvanı</label>
                    <input
                      type="text"
                      value={editingBanner.targetRoute}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, targetRoute: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[#A0A6B2] block mb-1">Sıralama</label>
                    <input
                      type="number"
                      value={editingBanner.order}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, order: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white tabular-nums"
                    />
                  </div>
                  <div className="pt-1">
                    <CustomToggle
                      checked={editingBanner.active}
                      onChange={(checked) => {
                        setEditingBanner({ ...editingBanner, active: checked });
                        toggleBannerActive(editingBanner.id);
                      }}
                      label="Aktivdir"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#087BFF] hover:bg-[#006BE6] text-white font-semibold"
                >
                  Banneri yadda saxla
                </button>
              </form>

              {/* Live Banner Preview */}
              <div className="xl:col-span-6 rounded-xl bg-[#161920] border border-[#262B36] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#A0A6B2]">Banner Preview</span>
                  <div className="flex items-center gap-1 bg-[#0F1115] p-1 rounded-lg border border-[#262B36]">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('desktop')}
                      className={`px-2.5 py-1 rounded text-xs inline-flex items-center gap-1 ${
                        previewMode === 'desktop' ? 'bg-[#087BFF] text-white' : 'text-[#A0A6B2]'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('mobile')}
                      className={`px-2.5 py-1 rounded text-xs inline-flex items-center gap-1 ${
                        previewMode === 'mobile' ? 'bg-[#087BFF] text-white' : 'text-[#A0A6B2]'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobil</span>
                    </button>
                  </div>
                </div>

                <div
                  className={`relative rounded-xl overflow-hidden bg-[#141414] border border-[#303238] mx-auto ${
                    previewMode === 'desktop' ? 'w-full aspect-[2.4/1]' : 'w-[280px] aspect-[16/10]'
                  }`}
                >
                  <img
                    src={
                      previewMode === 'desktop'
                        ? editingBanner.desktopImage
                        : editingBanner.mobileImage
                    }
                    alt={editingBanner.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent p-4 flex flex-col justify-end">
                    <div className="text-sm font-bold text-white">{editingBanner.title}</div>
                    <div className="text-[11px] text-[#A0A6B2] line-clamp-1 mt-0.5">
                      {editingBanner.description}
                    </div>
                    <span className="mt-2 inline-block w-fit px-3 py-1 rounded-lg bg-[#087BFF] text-white text-[11px] font-semibold">
                      {editingBanner.buttonText}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {section === 'support' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Dəstək müraciətləri</h1>
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl bg-[#161920] border border-[#262B36] p-4">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>
                      {t.id} · ID {t.userId8} · {t.category}
                    </span>
                    <span className="text-[#087BFF]">{t.status}</span>
                  </div>
                  <div className="text-xs text-[#A0A6B2] mt-2">
                    Son mesaj: {t.messages[t.messages.length - 1]?.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'notifications' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Bildiriş jurnalı</h1>
            <div className="rounded-xl bg-[#161920] border border-[#262B36] divide-y divide-[#262B36]">
              {notifications.map((n) => (
                <div key={n.id} className="p-4 flex justify-between text-xs">
                  <div>
                    <div className="font-semibold text-white">{n.title}</div>
                    <div className="text-[#A0A6B2] mt-0.5">{n.message}</div>
                  </div>
                  <span className="text-[#747B87]">{n.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'system' && (
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-xl font-bold">Sistem parametrləri və Feature Flags</h1>
            <div className="rounded-xl bg-[#161920] border border-[#262B36] p-5 space-y-4 text-xs">
              <div>
                <label className="text-[#A0A6B2] block mb-1">Brend adı</label>
                <input
                  type="text"
                  value={brandConfig.brandName}
                  onChange={(e) => updateBrandConfig({ brandName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#0F1115] border border-[#262B36] text-white"
                />
              </div>

              <div className="pt-2 border-t border-[#262B36]">
                <CustomToggle
                  checked={brandConfig.featureFlags.sportsSection}
                  onChange={(checked) => {
                    updateBrandConfig({
                      featureFlags: {
                        ...brandConfig.featureFlags,
                        sportsSection: checked,
                      },
                    });
                    showToast('Feature flag yeniləndi', 'info');
                  }}
                  label="İdman bölməsi (Gələcək feature flag)"
                />
              </div>
            </div>
          </div>
        )}

        {section === 'audit' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Audit logs</h1>
            <div className="rounded-xl bg-[#161920] border border-[#262B36] divide-y divide-[#262B36]">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-white">{log.action}</div>
                    <div className="text-[#A0A6B2] mt-0.5">
                      {log.actor} · Hədəf: {log.target}
                    </div>
                  </div>
                  <span className="font-mono text-[#747B87] shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
