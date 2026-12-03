import React from 'react';
import { Gamepad2 as GameController, Gift, House, Sparkles as Sparkle, User } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export const MobileBottomNav: React.FC = () => {
  const { currentPath, navigate, setProfileModalOpen, isAuthenticated, profileModalOpen, t } = usePlatform();

  const items = [
    {
      label: t.nav.home,
      icon: House,
      active: currentPath === '/' && !profileModalOpen,
      onClick: () => navigate('/'),
    },
    {
      label: t.nav.games,
      icon: GameController,
      active: currentPath.startsWith('/games') || currentPath === '/favorites',
      onClick: () => navigate('/games'),
    },
    {
      label: t.nav.freeMoney,
      icon: Sparkle,
      active: currentPath === '/free-money',
      onClick: () => navigate('/free-money'),
    },
    {
      label: t.nav.bonuses,
      icon: Gift,
      active: currentPath === '/bonuses',
      onClick: () => navigate('/bonuses'),
    },
    {
      label: t.nav.profile,
      icon: User,
      active: profileModalOpen || currentPath === '/profile',
      onClick: () => isAuthenticated ? setProfileModalOpen(true) : navigate('/login'),
    },
  ];

  return (
    <nav
      aria-label="Mobil naviqasiya"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#17181A]/95 backdrop-blur-md border-t border-[#303238] pb-safe"
    >
      <div className="grid grid-cols-5 h-[62px] items-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              aria-label={item.label}
              className={`min-w-0 min-h-[44px] px-0.5 flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
                item.active ? 'text-[#087BFF]' : 'text-[#B4BAC6] hover:text-[#F5F6F8]'
              }`}
            >
              <Icon strokeWidth={item.active ? 2.5 : 2} className="w-[22px] h-[22px]" />
              <span className="text-[11px] font-semibold text-center leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
