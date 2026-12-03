import React, { useState } from 'react';
import {
  ChevronDown as CaretDown,
  ChevronRight as CaretRight,
  History as ClockCounterClockwise,
  Copy,
  Crown,
  Flame,
  Gamepad2 as GameController,
  Settings as GearSix,
  Gift,
  Headset,
  Heart,
  House,
  Megaphone,
  PanelLeft as SidebarSimple,
  Sparkles as Sparkle,
  LayoutGrid as SquaresFour,
  Star,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { FlagIcon } from '../ui/Flags';
import { Logo } from '../ui/Logo';
import {
  InstagramBrandIcon,
  TelegramBrandIcon,
  WhatsAppBrandIcon,
} from '../ui/SocialIcons';

export const Sidebar: React.FC = () => {
  const {
    currentPath,
    navigate,
    user,
    isAuthenticated,
    brandConfig,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    setProfileModalOpen,
    setSupportChoiceModalOpen,
    setLanguageModalOpen,
    copyPublicId,
    showToast,
    t,
  } = usePlatform();

  const [gamesGroupOpen, setGamesGroupOpen] = useState(true);
  const [rewardsGroupOpen, setRewardsGroupOpen] = useState(true);

  const handleSocialClick = (platformName: string, url: string | null) => {
    if (!url) {
      showToast(`${platformName} ${t.sidebar.socialUnconfigured}`, 'info');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const renderSidebarBody = (isMobileDrawer = false) => {
    const collapsed = isMobileDrawer ? false : sidebarCollapsed;

    return (
      <div className="flex flex-col h-full bg-[#1C1D20] border-r border-[#303238] select-none overflow-hidden">
        {/* Top Mobile Drawer Close + LOTOBET Logo */}
        {isMobileDrawer && (
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#303238] shrink-0">
            <Logo
              onClick={() => {
                setMobileSidebarOpen(false);
                navigate('/');
              }}
            />
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label={t.common.close}
              className="w-10 h-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#B4BAC6] hover:bg-[#24262A] hover:text-white"
            >
              <X strokeWidth={2.5} className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Pinned Top: User Profile Card */}
        <div className="p-3 border-b border-[#303238] shrink-0">
          {isAuthenticated ? (
            <div
              className={`rounded-xl bg-[#24262A] border border-[#303238]/80 p-2.5 flex items-center ${
                collapsed ? 'justify-center' : 'justify-between gap-2'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  setProfileModalOpen(true);
                }}
                aria-label={t.header.openProfile}
                className="flex items-center gap-2.5 min-w-0 text-left flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] rounded-lg"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#303238]"
                  referrerPolicy="no-referrer"
                />
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold text-[#F5F6F8] truncate">
                      {user.username}
                    </div>
                    <div className="flex items-center gap-1 text-[12px] text-[#B4BAC6] font-mono tabular-nums">
                      <span>ID {user.publicId}</span>
                    </div>
                  </div>
                )}
              </button>

              {!collapsed && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyPublicId(user.publicId)}
                    aria-label="ID-ni kopyala"
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-[#B4BAC6] hover:text-[#F5F6F8] hover:bg-[#2C2E32] transition-colors"
                  >
                    <Copy strokeWidth={2.5} className="w-[15px] h-[15px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false);
                      setProfileModalOpen(true);
                    }}
                    aria-label={t.header.openProfile}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-[#B4BAC6] hover:text-[#F5F6F8] hover:bg-[#2C2E32] transition-colors"
                  >
                    <CaretRight strokeWidth={2.5} className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full py-2.5 px-3 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
            >
              {collapsed ? t.sidebar.signInShort : t.sidebar.signIn}
            </button>
          )}
        </div>

        {/* Scrollable Internal Navigation Menu */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-2.5 py-3 space-y-4">
          <div className="space-y-1">
            <SidebarItem
              icon={<House className="w-[22px] h-[22px]" />}
              label={t.nav.home}
              active={currentPath === '/'}
              collapsed={collapsed}
              onClick={() => navigate('/')}
            />
          </div>

          {/* Accordion: Game Catalog */}
          <div className="space-y-1">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => setGamesGroupOpen((p) => !p)}
                aria-expanded={gamesGroupOpen}
                className="w-full flex items-center justify-between px-2.5 py-1.5 text-[12px] font-semibold uppercase tracking-wider text-[#8E96A4] hover:text-[#D0D5DF]"
              >
                <span>{t.sidebar.catalogGroup}</span>
                <CaretDown
                  strokeWidth={2.5}
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    gamesGroupOpen ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>
            ) : (
              <div className="border-t border-[#303238] my-2" />
            )}

            {(collapsed || gamesGroupOpen) && (
              <div className="space-y-0.5">
                <SidebarItem
                  icon={<SquaresFour className="w-[22px] h-[22px]" />}
                  label={t.nav.allGames}
                  active={currentPath === '/games'}
                  collapsed={collapsed}
                  onClick={() => navigate('/games')}
                />
                <SidebarItem
                  icon={<GameController className="w-[22px] h-[22px]" />}
                  label={t.nav.slots}
                  active={currentPath === '/games/slots'}
                  collapsed={collapsed}
                  onClick={() => navigate('/games/slots')}
                />
                <SidebarItem
                  icon={<Star className="w-[22px] h-[22px]" />}
                  label={t.nav.classic}
                  active={currentPath === '/games/classic'}
                  collapsed={collapsed}
                  onClick={() => navigate('/games/classic')}
                />
                <SidebarItem
                  icon={<Sparkle className="w-[22px] h-[22px]" />}
                  label={t.nav.mini}
                  active={currentPath === '/games/mini'}
                  collapsed={collapsed}
                  onClick={() => navigate('/games/mini')}
                />
                <SidebarItem
                  icon={<Flame className="w-[22px] h-[22px]" />}
                  label={t.nav.popular}
                  active={currentPath === '/games/popular'}
                  collapsed={collapsed}
                  onClick={() => navigate('/games/popular')}
                />
                <SidebarItem
                  icon={<Sparkle className="w-[22px] h-[22px]" />}
                  label={t.nav.newGames}
                  active={currentPath === '/games/new'}
                  collapsed={collapsed}
                  onClick={() => navigate('/games/new')}
                />
                <SidebarItem
                  icon={<Heart className="w-[22px] h-[22px]" />}
                  label={t.nav.favorites}
                  active={currentPath === '/favorites'}
                  collapsed={collapsed}
                  onClick={() => navigate('/favorites')}
                />
                <SidebarItem
                  icon={<ClockCounterClockwise className="w-[22px] h-[22px]" />}
                  label={t.nav.recentlyPlayed}
                  active={currentPath === '/recently-played'}
                  collapsed={collapsed}
                  onClick={() => navigate('/recently-played')}
                />
              </div>
            )}
          </div>

          {/* Accordion: Rewards & Account */}
          <div className="space-y-1">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => setRewardsGroupOpen((p) => !p)}
                aria-expanded={rewardsGroupOpen}
                className="w-full flex items-center justify-between px-2.5 py-1.5 text-[12px] font-semibold uppercase tracking-wider text-[#8E96A4] hover:text-[#D0D5DF]"
              >
                <span>{t.sidebar.rewardsGroup}</span>
                <CaretDown
                  strokeWidth={2.5}
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    rewardsGroupOpen ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>
            ) : (
              <div className="border-t border-[#303238] my-2" />
            )}

            {(collapsed || rewardsGroupOpen) && (
              <div className="space-y-0.5">
                <SidebarItem
                  icon={<Sparkle className="w-[22px] h-[22px]" />}
                  label={t.nav.freeMoney}
                  active={currentPath === '/free-money'}
                  collapsed={collapsed}
                  onClick={() => navigate('/free-money')}
                />
                <SidebarItem
                  icon={<Gift className="w-[22px] h-[22px]" />}
                  label={t.nav.bonuses}
                  active={currentPath === '/bonuses'}
                  collapsed={collapsed}
                  onClick={() => navigate('/bonuses')}
                />
                <SidebarItem
                  icon={<Megaphone className="w-[22px] h-[22px]" />}
                  label={t.nav.promotions}
                  active={currentPath === '/promotions'}
                  collapsed={collapsed}
                  onClick={() => navigate('/promotions')}
                />
                <SidebarItem
                  icon={<Crown className="w-[22px] h-[22px]" />}
                  label={t.nav.vip}
                  active={currentPath === '/vip'}
                  collapsed={collapsed}
                  onClick={() => navigate('/vip')}
                />
                <SidebarItem
                  icon={<GearSix className="w-[22px] h-[22px]" />}
                  label={t.nav.settings}
                  active={currentPath === '/settings'}
                  collapsed={collapsed}
                  onClick={() => navigate('/settings')}
                />
                <SidebarItem
                  icon={<Headset className="w-[22px] h-[22px]" />}
                  label={t.nav.support}
                  active={currentPath === '/support'}
                  collapsed={collapsed}
                  onClick={() => navigate('/support')}
                />
              </div>
            )}
          </div>
        </div>

        {/* Pinned Bottom Controls: Official Socials, Language Switcher Modal Trigger, Support, Collapse */}
        <div className="p-3 border-t border-[#303238] space-y-2.5 shrink-0 bg-[#1C1D20]">
          {!collapsed && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSocialClick('Telegram', brandConfig.socialLinks.telegram)}
                  aria-label="Telegram"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238]/70 transition-transform duration-150 hover:scale-105"
                >
                  <TelegramBrandIcon className="w-[22px] h-[22px]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialClick('WhatsApp', brandConfig.socialLinks.whatsapp)}
                  aria-label="WhatsApp"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238]/70 transition-transform duration-150 hover:scale-105"
                >
                  <WhatsAppBrandIcon className="w-[22px] h-[22px]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialClick('Instagram', brandConfig.socialLinks.instagram)}
                  aria-label="Instagram"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238]/70 transition-transform duration-150 hover:scale-105"
                >
                  <InstagramBrandIcon className="w-[22px] h-[22px]" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isMobileDrawer) setMobileSidebarOpen(false);
                  setLanguageModalOpen(true);
                }}
                aria-label={t.sidebar.languageLabel}
                className="h-10 px-3 flex items-center gap-1.5 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238]/70 text-[13px] font-semibold text-[#F5F6F8] transition-colors"
              >
                <FlagIcon code={user.language} className="w-4 h-4" />
                <span className="uppercase">{user.language}</span>
                <CaretDown strokeWidth={2.5} className="w-3.5 h-3.5 text-[#B4BAC6]" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                setSupportChoiceModalOpen(true);
              }}
              aria-label={t.sidebar.supportLine}
              className={`flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[15px] font-semibold text-[#F5F6F8] transition-colors ${
                collapsed ? 'px-0' : 'px-3'
              }`}
            >
              <Headset className="w-6 h-6 text-[#087BFF] shrink-0" />
              {!collapsed && <span>{t.sidebar.supportLine}</span>}
            </button>

            {!isMobileDrawer && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                aria-label={collapsed ? t.sidebar.expand : t.sidebar.collapse}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[#B4BAC6] hover:text-[#F5F6F8] transition-colors shrink-0"
              >
                <SidebarSimple
                  strokeWidth={collapsed ? 2.5 : 2}
                  className="w-[22px] h-[22px]"
                />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Full-Height Sidebar inside flex workspace shell */}
      <aside
        className={`hidden lg:block shrink-0 h-full transition-all duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[268px]'
        }`}
        aria-label="Yan menyu"
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/70 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileSidebarOpen(false);
          }}
        >
          <aside className="w-[288px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  active,
  collapsed,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    title={collapsed ? label : undefined}
    aria-label={label}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] font-medium transition-colors duration-150 ${
      collapsed ? 'justify-center px-0' : ''
    } ${
      active
        ? 'bg-[#087BFF]/15 text-[#F5F6F8] font-semibold'
        : 'text-[#C2C8D3] hover:text-[#F5F6F8] hover:bg-[#24262A]'
    }`}
  >
    <span className={active ? 'text-[#087BFF]' : 'text-[#8E96A4]'}>{icon}</span>
    {!collapsed && <span className="truncate">{label}</span>}
  </button>
);
