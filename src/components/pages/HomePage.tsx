import React from 'react';
import {
  ArrowRight,
  Gamepad2 as GameController,
  Gift,
  Headset,
  Sparkles as Sparkle,
} from 'lucide-react';
import { GameCategory } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { SUPPORT_AGENT_IMAGE } from '../../config/seedData';
import { GameCarousel } from '../games/GameCarousel';
import { SafeImage } from '../ui/SafeImage';

export const HomePage: React.FC = () => {
  const {
    banners,
    games,
    favoriteIds,
    recentlyPlayedIds,
    navigate,
    setSupportChoiceModalOpen,
    t,
  } = usePlatform();

  const activeBanners = banners
    .filter((b) => b.active)
    .sort((a, b) => a.order - b.order);

  const heroBanner = activeBanners.find((b) => b.slot === 'hero');
  const sideTop = activeBanners.find((b) => b.slot === 'side_top');
  const sideBottom = activeBanners.find((b) => b.slot === 'side_bottom');

  const enabledGames = games.filter((g) => g.enabled);
  const recentGames = recentlyPlayedIds
    .map((id) => enabledGames.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const popularGames = enabledGames.filter((g) => g.isPopular);
  const newGames = enabledGames.filter((g) => g.isNew);
  const slotGames = enabledGames.filter((g) => g.category === GameCategory.SLOTS);
  const classicGames = enabledGames.filter((g) => g.category === GameCategory.CLASSIC);
  const miniGames = enabledGames.filter((g) => g.category === GameCategory.MINI);
  const favGames = enabledGames.filter((g) => favoriteIds.includes(g.id));

  const heroCopy = {
    title: t.banners.heroTitle,
    description: t.banners.heroDesc,
    buttonText: t.banners.heroBtn,
  };
  const sideTopCopy = {
    title: t.banners.sideTopTitle,
    description: t.banners.sideTopDesc,
    buttonText: t.banners.sideTopBtn,
  };
  const sideBottomCopy = {
    title: t.banners.sideBottomTitle,
    description: t.banners.sideBottomDesc,
    buttonText: t.banners.sideBottomBtn,
  };

  const quickCategories = [
    { label: t.nav.allGames, path: '/games' },
    { label: t.nav.slots, path: '/games/slots' },
    { label: t.nav.classic, path: '/games/classic' },
    { label: t.nav.mini, path: '/games/mini' },
    { label: t.nav.popular, path: '/games/popular' },
    { label: t.nav.newGames, path: '/games/new' },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Two-Column Banner System: strict equal total height on desktop, 16-20px gap, zero overlap */}
      <section
        aria-label="Seçilmiş təkliflər"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"
      >
        {heroBanner && (
          <div className="lg:col-span-8 relative rounded-[22px] overflow-hidden bg-[#1C1D20] border border-[#303238] flex flex-col justify-end sm:justify-center min-h-[300px] sm:min-h-[340px] lg:min-h-[388px] xl:min-h-[416px]">
            <SafeImage
              src={heroBanner.desktopImage}
              alt={heroCopy.title}
              priority
              className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center"
            />
            <SafeImage
              src={heroBanner.mobileImage}
              alt={heroCopy.title}
              priority
              className="sm:hidden absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Soft targeted gradient behind text only so subject photography remains crisp */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#141414]/88 via-[#141414]/40 to-transparent sm:bg-gradient-to-r sm:from-[#141414]/86 sm:via-[#141414]/38 sm:to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-xl space-y-3">
              <h1 className="text-[24px] sm:text-[32px] lg:text-[36px] font-bold text-[#F5F6F8] leading-[1.15] tracking-tight text-balance drop-shadow-xs">
                {heroCopy.title}
              </h1>
              <p className="text-[14px] sm:text-[15px] text-[#E4E7EE] leading-relaxed max-w-md font-normal">
                {heroCopy.description}
              </p>
              <div className="pt-1.5">
                <button
                  type="button"
                  onClick={() => navigate(heroBanner.targetRoute)}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors duration-180 shadow-md"
                >
                  <span>{heroCopy.buttonText}</span>
                  <ArrowRight strokeWidth={2.5} className="w-[18px] h-[18px]" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-4 sm:gap-5">
          {[
            sideTop ? { ...sideTop, ...sideTopCopy } : null,
            sideBottom ? { ...sideBottom, ...sideBottomCopy } : null,
          ].map((banner) =>
            banner ? (
              <div
                key={banner.id}
                className="relative rounded-[22px] overflow-hidden bg-[#1C1D20] border border-[#303238] min-h-[168px] flex flex-col justify-between"
              >
                <SafeImage
                  src={banner.desktopImage}
                  alt={banner.title}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#141414]/88 via-[#141414]/45 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-b from-[#141414]/35 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex-1 p-5 sm:p-6 flex flex-col justify-between gap-3 max-w-[88%]">
                  <div>
                    <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8] leading-snug tracking-tight">
                      {banner.title}
                    </h2>
                    <p className="text-[13px] sm:text-[14px] text-[#E0E4EC] mt-1.5 line-clamp-2 leading-relaxed">
                      {banner.description}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate(banner.targetRoute)}
                      className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#24262A]/95 hover:bg-[#087BFF] border border-[#3C4048] hover:border-[#087BFF] text-[14px] font-semibold text-[#F5F6F8] transition-colors duration-180"
                    >
                      <span>{banner.buttonText}</span>
                      <ArrowRight strokeWidth={2.5} className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : null
          )}
        </div>
      </section>

      {enabledGames.length > 0 ? (
        <div className="space-y-8">
          <GameCarousel
            title={t.nav.recentlyPlayed}
            games={recentGames}
            onViewAll={() => navigate('/recently-played')}
            emptyMessage={t.home.emptyGamesTitle}
          />
          <GameCarousel
            title={t.nav.popular}
            games={popularGames}
            onViewAll={() => navigate('/games/popular')}
          />
          <GameCarousel
            title={t.nav.newGames}
            games={newGames}
            onViewAll={() => navigate('/games/new')}
          />
          <GameCarousel
            title={t.nav.slots}
            games={slotGames}
            onViewAll={() => navigate('/games/slots')}
          />
          <GameCarousel
            title={t.nav.classic}
            games={classicGames}
            onViewAll={() => navigate('/games/classic')}
          />
          <GameCarousel
            title={t.nav.mini}
            games={miniGames}
            onViewAll={() => navigate('/games/mini')}
          />
          <GameCarousel
            title={t.nav.favorites}
            games={favGames}
            onViewAll={() => navigate('/favorites')}
          />
        </div>
      ) : (
        <section className="space-y-4 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-[22px] sm:text-[24px] font-bold text-[#F5F6F8] tracking-tight">
                {t.home.catalogSectionTitle}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1">
                {t.home.catalogSectionSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/games')}
              className="inline-flex items-center gap-1.5 text-[14px] sm:text-[15px] font-semibold text-[#C2C8D3] hover:text-[#F5F6F8] w-fit transition-colors"
            >
              <span>{t.home.viewCatalogBtn}</span>
              <ArrowRight strokeWidth={2.5} className="w-4 h-4" />
            </button>
          </div>

          {/* Category Navigation Chips */}
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {quickCategories.map((cat) => (
              <button
                key={cat.path}
                type="button"
                onClick={() => navigate(cat.path)}
                className="h-10 px-4 rounded-xl bg-[#1C1D20] hover:bg-[#24262A] border border-[#303238] text-[14px] font-medium text-[#C2C8D3] hover:text-[#F5F6F8] whitespace-nowrap shrink-0 transition-colors"
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Minimal Restrained Empty State Card */}
          <div className="rounded-[22px] bg-[#1C1D20] border border-[#303238] py-12 px-6 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#24262A] border border-[#303238] flex items-center justify-center text-[#087BFF] mb-4">
              <GameController className="w-7 h-7" />
            </div>
            <h3 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8]">
              {t.home.emptyGamesTitle}
            </h3>
            <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-2 max-w-lg leading-relaxed">
              {t.home.emptyGamesDesc}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/free-money')}
                className="h-11 px-5 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Sparkle className="w-5 h-5" />
                <span>{t.nav.freeMoney}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/bonuses')}
                className="h-11 px-5 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[#F5F6F8] text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Gift className="w-5 h-5 text-[#00B84F]" />
                <span>{t.nav.bonuses}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Live Support Card near Bottom of HomePage */}
      <section
        aria-label={t.liveSupport.title}
        className="rounded-[22px] bg-[#1C1D20] border border-[#303238] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch"
      >
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="inline-flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#087BFF]/15 text-[#087BFF] flex items-center justify-center shrink-0">
              <Headset className="w-7 h-7" />
            </div>
            <h2 className="text-[22px] sm:text-[24px] font-bold text-[#F5F6F8] tracking-tight">
              {t.liveSupport.title}
            </h2>
          </div>

          <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] leading-relaxed max-w-lg">
            {t.liveSupport.description}
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setSupportChoiceModalOpen(true)}
              className="h-11 px-5 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Headset className="w-5 h-5" />
              <span>{t.liveSupport.cta}</span>
            </button>
          </div>
        </div>

        <div className="md:col-span-5 relative min-h-[220px] sm:min-h-[256px] bg-[#24262A]">
          <SafeImage
            src={SUPPORT_AGENT_IMAGE}
            alt={t.liveSupport.title}
            className="w-full h-full object-cover object-top"
          />
          <div
            className="hidden md:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#1C1D20] to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </div>
      </section>
    </div>
  );
};
