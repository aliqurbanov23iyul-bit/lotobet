import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown as CaretDown,
  CheckCheck as Checks,
  Gamepad2 as GameController,
  Gift,
  Headset,
  Info,
  Menu as List,
  ShieldAlert as ShieldWarning,
  User,
  Wallet,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatVirtualAmount } from '../../utils/platformLogic';
import { NotificationCategory } from '../../types';
import { Logo } from '../ui/Logo';
import { FlagIcon } from '../ui/Flags';

export const Header: React.FC = () => {
  const {
    currentPath,
    navigate,
    brandConfig,
    user,
    isAuthenticated,
    unreadCount,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setMobileSidebarOpen,
    setProfileModalOpen,
    setWalletModalOpen,
    setLanguageModalOpen,
    t,
  } = usePlatform();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems = [
    { label: t.nav.home, path: '/' },
    { label: t.nav.games, path: '/games' },
    { label: t.nav.freeMoney, path: '/free-money' },
    { label: t.nav.bonuses, path: '/bonuses' },
  ];

  if (brandConfig.featureFlags.sportsSection) {
    navItems.push({ label: 'İdman', path: '/sports' });
  }

  const getNotifIcon = (cat: NotificationCategory) => {
    switch (cat) {
      case NotificationCategory.SECURITY:
        return <ShieldWarning className="w-5 h-5 text-[#F59E0B]" />;
      case NotificationCategory.BONUSES:
        return <Gift className="w-5 h-5 text-[#00B84F]" />;
      case NotificationCategory.NEW_GAMES:
        return <GameController className="w-5 h-5 text-[#087BFF]" />;
      case NotificationCategory.SUPPORT:
        return <Headset className="w-5 h-5 text-[#B4BAC6]" />;
      default:
        return <Info className="w-5 h-5 text-[#087BFF]" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 shrink-0 h-15 lg:h-[72px] bg-[#17181A]/95 backdrop-blur-md border-b border-[#303238] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left: Mobile Menu + LOTOBET Logo */}
      <div className="flex items-center gap-1.5 sm:gap-4 shrink-0 min-w-0 max-[379px]:[&>button>span]:hidden">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label={t.header.openMenu}
          className="lg:hidden min-w-[40px] min-h-[40px] -ml-1 flex items-center justify-center rounded-xl text-[#D0D5DF] hover:text-[#F5F6F8] hover:bg-[#24262A] transition-colors duration-150"
        >
          <List strokeWidth={2.5} className="w-6 h-6" />
        </button>
        <Logo />
      </div>

      {/* Center: Primary Navigation Links (Desktop) */}
      <nav className="hidden xl:flex items-center gap-1" aria-label="Əsas naviqasiya">
        {navItems.map((item) => {
          const isActive =
            item.path === '/'
              ? currentPath === '/'
              : currentPath.startsWith(item.path);
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`px-3.5 py-2 rounded-xl text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                isActive
                  ? 'text-[#F5F6F8] bg-[#24262A]'
                  : 'text-[#B4BAC6] hover:text-[#F5F6F8] hover:bg-[#24262A]/60'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Right: Balance + Wallet + Language + Notifications + Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {isAuthenticated ? (
          <>
            {/* Virtual Balance Pill */}
            <button
              type="button"
              onClick={() => setWalletModalOpen(true)}
              aria-label={t.profileModal.accountLabel}
              className="flex items-center gap-1.5 sm:gap-2 h-10 px-2 sm:px-3 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[#F5F6F8] transition-colors duration-150"
            >
              <Wallet aria-hidden="true" className="hidden sm:block size-5 shrink-0 text-[#00B84F]" />
              <span className="flex flex-col md:flex-row md:items-center md:gap-2 text-[12px] sm:text-[14px] font-bold tabular-nums whitespace-nowrap">
                <span className="text-[10px] sm:text-xs font-medium text-[#B4BAC6]">{t.profileModal.accountLabel}</span>
                <span>{formatVirtualAmount(user.virtualBalance, user.currency)}</span>
              </span>
            </button>


            {/* Language Switcher Trigger */}
            <button
              type="button"
              onClick={() => setLanguageModalOpen(true)}
              aria-label={t.sidebar.languageLabel}
              className="hidden md:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[13px] font-semibold text-[#F5F6F8] transition-colors duration-150 shrink-0"
            >
              <FlagIcon code={user.language} className="w-4 h-4" />
              <span className="uppercase">{user.language}</span>
              <CaretDown strokeWidth={2.5} className="w-3.5 h-3.5 text-[#B4BAC6]" />
            </button>

            {/* Notification Bell + Dropdown */}
            <div className="relative hidden sm:block" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`${t.header.notifications} (${unreadCount})`}
                aria-expanded={notifOpen}
                className="relative w-10 h-10 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[#D0D5DF] hover:text-[#F5F6F8] transition-colors duration-150"
              >
                <Bell className="w-[22px] h-[22px]" />
                {unreadCount > 0 && (
                  <span
                    className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#087BFF] ring-2 ring-[#24262A]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl bg-[#1C1D20] border border-[#303238] shadow-2xl overflow-hidden z-50 transition-all duration-200">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#303238]">
                    <span className="text-[15px] font-bold text-[#F5F6F8]">
                      {t.header.notifications}
                    </span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#087BFF] hover:text-[#3393FF]"
                        >
                          <Checks strokeWidth={2.5} className="w-4 h-4" />
                          {t.header.markAllRead}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-[#303238]/60">
                    {notifications.length === 0 ? (
                      <div className="py-10 px-4 text-center text-sm text-[#9BA2B0]">
                        {t.header.noNotifications}
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => markNotificationRead(item.id)}
                          className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-[#24262A] ${
                            item.read ? 'opacity-80' : 'bg-[#24262A]/45'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0 w-9 h-9 rounded-xl bg-[#2C2E32] flex items-center justify-center">
                            {getNotifIcon(item.category)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[#F5F6F8] truncate">
                                {item.title}
                              </span>
                              {!item.read && (
                                <span className="w-2 h-2 rounded-full bg-[#087BFF] shrink-0" />
                              )}
                            </div>
                            <p className="text-[13px] text-[#B4BAC6] mt-0.5 line-clamp-2">
                              {item.message}
                            </p>
                            <span className="text-[12px] text-[#858D9B] mt-1 block">
                              {item.timestamp}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="p-2.5 border-t border-[#303238] bg-[#17181A]">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/notifications');
                      }}
                      className="w-full py-2 rounded-xl text-[13px] font-semibold text-[#B4BAC6] hover:text-[#F5F6F8] hover:bg-[#24262A] transition-colors"
                    >
                      {t.header.viewAllNotifications}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Modal Trigger */}
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              aria-label={t.header.openProfile}
              className="w-9 h-9 sm:w-10 sm:h-10 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[#F5F6F8] transition-colors duration-150 overflow-hidden shrink-0"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="w-[22px] h-[22px]" />
              )}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguageModalOpen(true)}
              aria-label={t.sidebar.languageLabel}
              className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[13px] font-semibold text-[#F5F6F8] transition-colors"
            >
              <FlagIcon code={user.language} className="w-4 h-4" />
              <span className="uppercase">{user.language}</span>
              <CaretDown strokeWidth={2.5} className="w-3.5 h-3.5 text-[#B4BAC6]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[14px] font-semibold text-[#F5F6F8] transition-colors whitespace-nowrap"
            >
              {t.header.login}
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-[14px] font-semibold text-white transition-colors whitespace-nowrap"
            >
              {t.header.register}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
