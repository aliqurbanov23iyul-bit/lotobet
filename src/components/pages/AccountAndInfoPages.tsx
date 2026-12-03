import React, { useState } from 'react';
import {
  Bell,
  CheckCheck as Checks,
  Copy,
  Key,
  Laptop,
  ShieldCheck,
  Trash,
  UserCheck,
  CircleAlert as WarningCircle,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { LanguageCode } from '../../types';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';
import { ModalShell } from '../ui/ModalShell';
import { CustomAccordion, CustomSelect, CustomToggle } from '../ui/CustomControls';

export const NotificationsPage: React.FC = () => {
  const { notifications, markAllNotificationsRead, markNotificationRead, unreadCount, t } =
    usePlatform();

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
            {t.nav.notifications}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">
            Oxunmamış bildiriş sayı:{' '}
            <span className="font-semibold text-[#F5F6F8] tabular-nums">{unreadCount}</span>
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="h-10 px-4 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[14px] font-semibold text-[#F5F6F8] inline-flex items-center gap-2 w-fit"
          >
            <Checks strokeWidth={2.5} className="w-[18px] h-[18px] text-[#087BFF]" />
            <span>{t.header.markAllRead}</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] py-14 px-6 text-center">
          <Bell className="w-10 h-10 text-[#858D9B] mx-auto mb-3" />
          <div className="text-[18px] font-bold text-[#F5F6F8]">{t.header.noNotifications}</div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] divide-y divide-[#303238] overflow-hidden">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markNotificationRead(n.id)}
              className={`w-full text-left p-4 sm:p-5 flex items-start justify-between gap-3 hover:bg-[#24262A] transition-colors ${
                n.read ? 'opacity-75' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#087BFF]" />}
                  <span className="text-[15px] font-semibold text-[#F5F6F8]">{n.title}</span>
                </div>
                <p className="text-[14px] text-[#B4BAC6]">{n.message}</p>
              </div>
              <span className="text-[12px] text-[#858D9B] whitespace-nowrap shrink-0 tabular-nums">
                {n.timestamp}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const {
    user,
    updateUser,
    setLanguage,
    copyPublicId,
    sessions,
    terminateSession,
    showToast,
    logout,
    t,
  } = usePlatform();

  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    updateUser({ username: username.trim(), email: email.trim() });
    showToast('Hesab məlumatları yeniləndi', 'success');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPass.length < 4 || newPass.length < 8) {
      showToast('Yeni şifrə ən azı 8 simvol olmalıdır', 'error');
      return;
    }
    setCurrentPass('');
    setNewPass('');
    showToast('Şifrə məlumatı yeniləndi', 'success');
  };

  const langSelectOptions = LANGUAGE_OPTIONS.map((l) => ({
    value: l.code,
    label: l.nativeName,
  }));

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
          {t.nav.settings}
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">
          Profil məlumatları, təhlükəsizlik və aktiv sessiyaların idarə olunması.
        </p>
      </div>

      {/* Public ID + Profile Info */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#303238]">
          <div className="flex items-center gap-3">
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-12 h-12 rounded-full object-cover border border-[#303238]"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="text-[16px] font-bold text-[#F5F6F8]">{user.username}</div>
              <div className="flex items-center gap-1.5 text-[13px] text-[#B4BAC6] font-mono tabular-nums">
                <span>ID {user.publicId}</span>
                <button
                  type="button"
                  onClick={() => copyPublicId(user.publicId)}
                  aria-label="Copy ID"
                  className="p-1 rounded hover:bg-[#24262A]"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
              user.emailVerified ? 'text-[#00B84F]' : 'text-[#F59E0B]'
            }`}
          >
            {user.emailVerified ? (
              <UserCheck className="w-[18px] h-[18px]" />
            ) : (
              <WarningCircle className="w-[18px] h-[18px]" />
            )}
            <span>{user.emailVerified ? 'E-mail təsdiqlənib' : 'Təsdiq gözləyir'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-username" className="text-[13px] text-[#B4BAC6] block mb-1.5">
              İstifadəçi adı
            </label>
            <input
              id="set-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-[15px] text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
            />
          </div>
          <div>
            <label htmlFor="set-email" className="text-[13px] text-[#B4BAC6] block mb-1.5">
              E-mail ünvanı
            </label>
            <input
              id="set-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-[15px] text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5 text-[13px] text-[#B4BAC6]">
            <span>{t.sidebar.languageLabel}:</span>
            <CustomSelect
              options={langSelectOptions}
              value={user.language}
              onChange={(val) => setLanguage(val as LanguageCode)}
              ariaLabel={t.sidebar.languageLabel}
              className="w-44"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[14px] font-semibold"
          >
            {t.common.save}
          </button>
        </div>
      </form>

      {import.meta.env.DEV && <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <Key className="w-5 h-5 text-[#087BFF]" />
          <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8]">
            Şifrə və Təhlükəsizlik
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            value={currentPass}
            onChange={(e) => setCurrentPass(e.target.value)}
            placeholder="Cari şifrə"
            className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-[15px] text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
          />
          <input
            type="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="Yeni şifrə (min 8 simvol)"
            className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-[15px] text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
          />
        </div>

        <div className="pt-2 border-t border-[#303238]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B4BAC6] shrink-0" />
            <div className="flex-1">
              <CustomToggle
                checked={user.twoFactorEnabled}
                onChange={(checked) => {
                  updateUser({ twoFactorEnabled: checked });
                  showToast('İki mərhələli autentifikasiya ayarı yeniləndi', 'info');
                }}
                label="İki mərhələli autentifikasiya (2FA)"
                description="Hesabın təhlükəsizlik ayarı"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="h-10 px-5 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[14px] font-semibold text-[#F5F6F8]"
          >
            Şifrəni yenilə
          </button>
        </div>
      </form>}

      {/* Notification Preferences with CustomToggle */}
      <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-5 sm:p-6 space-y-1">
        <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8] mb-2">
          Bildiriş seçimləri
        </h2>
        <div className="divide-y divide-[#303238]/60">
          {(
            [
              ['system', 'Sistem bildirişləri'],
              ['security', 'Təhlükəsizlik xəbərdarlıqları'],
              ['bonuses', 'Bonus və aksiya yenilikləri'],
              ['newGames', 'Yeni kataloq əlavələri'],
            ] as const
          ).map(([key, label]) => (
            <CustomToggle
              key={key}
              checked={user.notificationPrefs[key]}
              onChange={(checked) =>
                updateUser({
                  notificationPrefs: { ...user.notificationPrefs, [key]: checked },
                })
              }
              label={label}
            />
          ))}
        </div>
      </div>

      {/* Active Sessions */}
      <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-5 sm:p-6 space-y-3">
        <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8]">Aktiv sessiyalar</h2>
        <div className="divide-y divide-[#303238]">
          {sessions.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Laptop className="w-5 h-5 text-[#B4BAC6] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#F5F6F8] truncate">{s.device}</div>
                  <div className="text-[12px] text-[#858D9B]">
                    {s.location} · {s.lastActive}
                  </div>
                </div>
              </div>
              {!s.current ? (
                <button
                  type="button"
                  onClick={() => terminateSession(s.id)}
                  className="text-[13px] font-semibold text-[#EF4444] hover:underline shrink-0"
                >
                  Bitir
                </button>
              ) : (
                <span className="text-[12px] font-semibold text-[#00B84F] shrink-0">Cari</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl bg-[#1C1D20] border border-[#EF4444]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[16px] font-bold text-[#EF4444]">Hesabın silinməsi</h2>
          <p className="text-[13px] text-[#B4BAC6] mt-0.5">
            Bu əməliyyat cari brauzer seansını bitirir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDeleteConfirmOpen(true)}
          className="h-10 px-4 rounded-xl bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[#EF4444] text-[14px] font-semibold inline-flex items-center gap-2 shrink-0 w-fit"
        >
          <Trash className="w-[18px] h-[18px]" />
          <span>Hesabı sil</span>
        </button>
      </div>

      <ModalShell
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Hesabın silinməsini təsdiqləyin"
        variant="light"
        maxWidthClass="max-w-[440px]"
      >
        <div className="space-y-4">
          <p className="text-[14px] text-[#606875] leading-relaxed">
            Cari brauzer seansını bitirmək istəyirsiniz?
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(false)}
              className="h-11 rounded-xl bg-[#F0F1F3] text-[14px] font-semibold text-[#15171C]"
            >
              {t.common.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteConfirmOpen(false);
                logout();
              }}
              className="h-11 rounded-xl bg-[#EF4444] text-[14px] font-semibold text-white"
            >
              Seansı bitir
            </button>
          </div>
        </div>
      </ModalShell>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { t, brandConfig } = usePlatform();
  return (
    <div className="max-w-3xl rounded-2xl bg-[#1C1D20] border border-[#303238] p-6 sm:p-8 space-y-4">
      <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8]">{t.nav.about}</h1>
      <p className="text-[15px] text-[#B4BAC6] leading-relaxed">
        {brandConfig.brandName} oyun kataloqu, virtual mükafatlar və kampaniyaları bir yerdə təqdim edir.
      </p>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { t } = usePlatform();
  const items = [
    {
      q: 'LOTOBET platformasında balans necə işləyir?',
      a: 'Virtual balans manat formatında göstərilir. Fırlatmalar ayrıca sayılır. Balans üzrə depozit və çıxarış aparılmır.',
    },
    {
      q: 'Oyunlar bölməsi nə vaxt aktivləşəcək?',
      a: 'Kataloq infrastrukturu tam hazırdır. Oyun modulları növbəti inteqrasiya mərhələsində əlavə ediləcək.',
    },
    {
      q: 'Dəstək komandası ilə necə əlaqə saxlamaq olar?',
      a: 'Canlı dəstək bölməsindən "Dəstəyə yaz" düyməsinə klikləyərək saytdaxili çat və ya konfiqurasiya edilmiş WhatsApp kanalı ilə müraciət edə bilərsiniz.',
    },
    {
      q: 'İnterfeys dilini necə dəyişə bilərəm?',
      a: 'Header, yan menyu və ya footer hissəsindəki dil seçimi düyməsinə klikləyərək Azərbaycan, English, Türkçe və ya Русский dillərindən birini seçə bilərsiniz.',
    },
  ];

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
          {t.nav.faq}
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">
          Platforma funksionallığı ilə bağlı ən çox verilən suallar.
        </p>
      </div>
      <div className="space-y-3">
        {items.map((item, idx) => (
          <CustomAccordion key={item.q} title={item.q} defaultOpen={idx === 0}>
            {item.a}
          </CustomAccordion>
        ))}
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{
  type: 'terms' | 'privacy' | 'responsible-gaming';
}> = ({ type }) => {
  const { t } = usePlatform();
  const content = {
    terms: {
      title: t.nav.terms,
      body: 'Balans və mükafatlar virtualdır. Onları nağdlaşdırmaq və ya başqa hesaba köçürmək mümkün deyil.',
    },
    privacy: {
      title: t.nav.privacy,
      body: 'İstifadəçi məlumatları yalnız sessiya təcrübəsini təmin etmək üçün istifadə olunur. Production mühitində bütün şifrələr hash edilməli və əlaqələr HTTPS üzərindən şifrələnməlidir.',
    },
    'responsible-gaming': {
      title: t.nav.responsibleGaming,
      body: 'Platforma əyləncə və rəqəmsal məhsul təcrübəsi prinsiplərinə sadiqdir. İstifadəçini maliyyə riskinə sövq edən və ya manipulyativ mexanikalar tətbiq edilmir.',
    },
  }[type];

  return (
    <div className="max-w-3xl rounded-2xl bg-[#1C1D20] border border-[#303238] p-6 sm:p-8 space-y-4">
      <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8]">{content.title}</h1>
      <p className="text-[15px] text-[#B4BAC6] leading-relaxed">{content.body}</p>
    </div>
  );
};
