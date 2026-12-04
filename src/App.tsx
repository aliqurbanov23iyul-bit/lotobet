/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect } from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { GameCategory } from './types';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/ui/ToastContainer';
import { SystemStateOverlay } from './components/ui/SystemStateOverlay';
import { LanguageModal } from './components/ui/LanguageModal';
import { ProfileModal } from './components/profile/ProfileModal';
import { TransactionHistoryModal } from './components/profile/TransactionHistoryModal';
import { WalletModal } from './components/wallet/WalletModal';
import { BonusCodeModal } from './components/bonuses/BonusCodeModal';
import {
  GameContainer,
  GameDetailsModal,
} from './components/games/GameIntegrationShell';
import { HomePage } from './components/pages/HomePage';
import { GamesCatalogPage } from './components/pages/GamesCatalogPage';
import { BonusesPage } from './components/pages/BonusesPage';
import { FreeMoneyPage } from './components/pages/FreeMoneyPage';
import { PromotionsPage } from './components/pages/PromotionsPage';
import { VipClubPage } from './components/pages/VipClubPage';
import { AuthDialog, AuthOverlay } from './components/auth/AuthPages';
import {
  FloatingSupportWidget,
  SupportChoiceModal,
  SupportPage,
} from './components/support/SupportModule';
import {
  AboutPage,
  FaqPage,
  LegalPage,
  NotificationsPage,
  SettingsPage,
} from './components/pages/AccountAndInfoPages';
import { CatalogAdminPage } from './components/admin/CatalogAdminPage';
import { OriginalsPage } from './components/games/OriginalsPage';

const AppRouterContent: React.FC = () => {
  const { currentPath, navigate, games, catalogStatus, setProfileModalOpen, isAuthenticated, authReady, setAuthMode, user, t } = usePlatform();

  useEffect(() => {
    if (currentPath === '/profile' && isAuthenticated) {
      setProfileModalOpen(true);
    } else if (currentPath === '/profile' && authReady) {
      setAuthMode('login');
    }
  }, [currentPath, setProfileModalOpen, isAuthenticated, authReady, setAuthMode]);

  if (currentPath === '/admin') {
    if (!authReady) return <p role="status" className="p-8">Sessiya yoxlanılır…</p>;
    if (!isAuthenticated) return <AuthDialog mode="login" admin onClose={() => navigate('/')} />;
    if (user.role !== 'admin') return (
      <main className="p-8 space-y-4 text-[#F5F6F8]">
        <h1 className="text-xl font-bold">Admin icazəsi tələb olunur</h1>
        <button type="button" className="rounded-xl bg-[#24262A] p-3" onClick={() => navigate('/')}>Ana səhifə</button>
      </main>
    );
    return <CatalogAdminPage />;
  }

  const renderMainContent = () => {
    if (currentPath === '/' || currentPath === '/profile') {
      return <HomePage />;
    }
    if (currentPath === '/games' || currentPath === '/games/rivocode' || currentPath.startsWith('/games/section/')) {
      return <GamesCatalogPage initialCategory={GameCategory.ALL} />;
    }
    if (currentPath === '/games/slots') {
      return <GamesCatalogPage initialCategory={GameCategory.SLOTS} />;
    }
    if (currentPath === '/games/classic') {
      return <GamesCatalogPage initialCategory={GameCategory.CLASSIC} />;
    }
    if (currentPath === '/games/mini') {
      return <GamesCatalogPage initialCategory={GameCategory.MINI} />;
    }
    if (currentPath === '/games/new') {
      return <GamesCatalogPage initialCategory={GameCategory.NEW} />;
    }
    if (currentPath === '/games/popular') {
      return <GamesCatalogPage initialCategory="popular" />;
    }
    if (currentPath === '/favorites') {
      return <GamesCatalogPage initialCategory={GameCategory.FAVORITES} />;
    }
    if (currentPath === '/recently-played') {
      return <GamesCatalogPage initialCategory="recently-played" />;
    }
    if (currentPath.startsWith('/game/')) {
      const slug = currentPath.replace('/game/', '');
      if (/^original-(crash|plinko|mines|dino)$/.test(slug)) {
        return <OriginalsPage key={slug} kind={slug.slice(9)} />;
      }
      const found = games.find((g) => g.enabled && g.slug === slug);
      if (!found && catalogStatus === 'loading') {
        return <p role="status" className="p-6 text-[#B4BAC6]">Oyun yüklənir…</p>;
      }
      if (!found) {
        return (
          <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-10 text-center space-y-3">
            <h1 className="text-lg font-bold text-[#F5F6F8]">{t.gamesPage.emptyTitle}</h1>
            <button
              type="button"
              onClick={() => navigate('/games')}
              className="h-10 px-5 rounded-xl bg-[#087BFF] text-white text-sm font-semibold"
            >
              {t.home.viewCatalogBtn}
            </button>
          </div>
        );
      }
      return <GameContainer key={found.id} game={found} onBack={() => navigate('/games')} />;
    }
    if (currentPath === '/bonuses') return <BonusesPage />;
    if (currentPath === '/promotions') return <PromotionsPage />;
    if (currentPath === '/free-money') return <FreeMoneyPage />;
    if (currentPath === '/vip') return <VipClubPage />;
    if (currentPath === '/settings') return <SettingsPage />;
    if (currentPath === '/support') return <SupportPage />;
    if (currentPath === '/notifications') return <NotificationsPage />;
    if (currentPath === '/about') return <AboutPage />;
    if (currentPath === '/faq') return <FaqPage />;
    if (currentPath === '/terms') return <LegalPage type="terms" />;
    if (currentPath === '/privacy') return <LegalPage type="privacy" />;
    if (currentPath === '/responsible-gaming') return <LegalPage type="responsible-gaming" />;

    return (
      <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-10 text-center space-y-3">
        <h1 className="text-xl font-bold text-[#F5F6F8]">404</h1>
        <p className="text-sm text-[#A0A6B2]">Səhifə tapılmadı</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="h-10 px-5 rounded-xl bg-[#087BFF] text-white text-sm font-semibold"
        >
          {t.common.backHome}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#141414] text-[#F5F6F8] flex flex-col">
      <Header />

      <div className="flex flex-1 min-h-0 lg:overflow-hidden">
        <Sidebar />

        <main
          id="main-scroll-area"
          className="flex-1 min-w-0 lg:h-full lg:overflow-y-auto custom-scrollbar px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-10"
        >
          <div className="max-w-[1440px] mx-auto w-full min-h-full flex flex-col justify-between">
            <div>{renderMainContent()}</div>
            <Footer />
          </div>
        </main>
      </div>

      <MobileBottomNav />
      <FloatingSupportWidget />
    </div>
  );
};

function AccountOverlays() {
  const { isAuthenticated } = usePlatform();
  if (!isAuthenticated) return null;
  return <><ProfileModal /><TransactionHistoryModal /><WalletModal /><BonusCodeModal /></>;
}

export default function App() {
  return (
    <PlatformProvider>
      <AppRouterContent />
      <LanguageModal />
      <SupportChoiceModal />
      <AccountOverlays />
      <AuthOverlay />
      <GameDetailsModal />
      <SystemStateOverlay />
      <ToastContainer />
    </PlatformProvider>
  );
}
