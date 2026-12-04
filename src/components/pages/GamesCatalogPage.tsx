import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GameCategory } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { filterAndSortGames, paginateItems } from '../../utils/platformLogic';
import { GameGrid } from '../games/GameGrid';
import { GameSearch, ProviderFilter } from '../games/GameFilters';
import { CustomSelect } from '../ui/CustomControls';

const CATALOG_PAGE_SIZE = 56;

interface GamesCatalogPageProps {
  initialCategory?: GameCategory | 'popular' | 'recently-played';
}

export const GamesCatalogPage: React.FC<GamesCatalogPageProps> = ({
  initialCategory = GameCategory.ALL,
}) => {
  const { games, catalogTitle, catalogStatus, favoriteIds, recentlyPlayedIds, t, currentPath } = usePlatform();
  const mainCatalog = currentPath === '/games';
  const [kind, setKind] = useState('all');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GameCategory>(
    initialCategory === 'popular' || initialCategory === 'recently-played'
      ? GameCategory.ALL
      : initialCategory
  );
  const [onlyPopular, setOnlyPopular] = useState(initialCategory === 'popular');
  const [onlyRecent, setOnlyRecent] = useState(initialCategory === 'recently-played');
  const [provider, setProvider] = useState('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'az'>('popular');
  const [isSearching, setIsSearching] = useState(false);
  const [page, setPage] = useState(1);
  const filtersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOnlyPopular(initialCategory === 'popular');
    setOnlyRecent(initialCategory === 'recently-played');
    setCategory(
      initialCategory === 'popular' || initialCategory === 'recently-played'
        ? GameCategory.ALL
        : initialCategory
    );
  }, [initialCategory]);

  useEffect(() => {
    if (!query) {
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(() => setIsSearching(false), 200);
    return () => clearTimeout(timer);
  }, [query]);

  const providers = useMemo(
    () => Array.from(new Set(games.map((g) => g.provider))),
    [games]
  );

  const filteredGames = useMemo(() => {
    let base = games;
    if (onlyRecent) {
      base = recentlyPlayedIds
        .map((id) => games.find((g) => g.id === id))
        .filter((g): g is NonNullable<typeof g> => Boolean(g));
    } else if (onlyPopular) {
      base = games.filter((g) => g.isPopular);
    }

    if (mainCatalog && kind !== 'all') {
      base = base.filter(game => {
        const type = game.tags[2].toLowerCase();
        if (kind === 'originals') return game.id.startsWith('original-');
        if (kind === 'licensed') return game.id.startsWith('apex-');
        if (kind === 'roulette') return type === kind || /\b(roulette|rulet)\b/i.test(game.title);
        if (kind === 'blackjack') return type === kind || /\bblack[ -]?jack\b/i.test(game.title);
        if (kind === 'other') return !/^(?:slots?|live(?:[_ -]casino)?|crash|roulette|blackjack)$/.test(type);
        if (kind === 'slots') return /^slots?$/.test(type);
        if (kind === 'live') return /^live(?:[_ -]casino)?$/.test(type);
        return type === kind;
      });
    }
    return filterAndSortGames(base, {
      query,
      category,
      provider,
      sortBy: mainCatalog && sortBy === 'popular' ? 'catalog' : sortBy,
      favoriteIds,
    });
  }, [games, onlyRecent, onlyPopular, recentlyPlayedIds, query, category, provider, sortBy, favoriteIds, mainCatalog, kind]);

  useEffect(() => { setProvider('all'); setKind('all'); }, [mainCatalog]);

  useEffect(() => setPage(1), [filteredGames]);

  const { items: visibleGames, totalPages, safePage } = paginateItems(filteredGames, page, CATALOG_PAGE_SIZE);

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    filtersRef.current?.scrollIntoView({ block: 'start' });
  };

  const categories: Array<{ id: GameCategory; label: string }> = [
    { id: GameCategory.ALL, label: t.gamesPage.catAll },
    { id: GameCategory.SLOTS, label: t.gamesPage.catSlots },
    { id: GameCategory.CLASSIC, label: t.gamesPage.catClassic },
    { id: GameCategory.MINI, label: t.gamesPage.catMini },
    { id: GameCategory.NEW, label: t.gamesPage.catNew },
    { id: GameCategory.FAVORITES, label: t.gamesPage.catFavs },
  ];

  const sortOptions = [
    { value: 'popular', label: t.gamesPage.sortPopular },
    { value: 'newest', label: t.gamesPage.sortNewest },
    { value: 'az', label: t.gamesPage.sortAZ },
  ];

  const pageHeading = catalogTitle || (onlyRecent
    ? t.gamesPage.recentTitle
    : onlyPopular
    ? t.gamesPage.popularTitle
    : category === GameCategory.FAVORITES
    ? t.gamesPage.favoritesTitle
    : t.gamesPage.allTitle);

  const hasActiveFilters = Boolean(query) || provider !== 'all' || category !== GameCategory.ALL || kind !== 'all' || onlyPopular || onlyRecent;

  return (
    <div className="space-y-6">
      {mainCatalog && <div className="flex flex-wrap items-center gap-3">
        <CustomSelect options={[{ value: 'all', label: 'Bütün kateqoriyalar' }, { value: 'slots', label: 'Slot' },
          { value: 'live', label: 'Live Casino' }, { value: 'crash', label: 'Crash' }, { value: 'roulette', label: 'Rulet' },
          { value: 'blackjack', label: 'Blackjack' }, { value: 'originals', label: 'LOTObet Originals' },
          { value: 'licensed', label: 'Açıq mənbəli slot demoları' }, { value: 'other', label: 'Digər oyunlar' }]}
          value={kind} onChange={setKind} ariaLabel="Oyun kateqoriyası" />
      </div>}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
            {pageHeading}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">
            {t.gamesPage.subtitlePrefix}{' '}
            <span className="tabular-nums font-semibold text-[#F5F6F8]">{filteredGames.length}</span>
          </p>
        </div>
      </div>

      {/* Filters Toolbar (All custom UI controls, zero native <select>) */}
      <div ref={filtersRef} className="space-y-3 scroll-mt-20">
        <div className="flex flex-wrap items-center gap-2.5">
          <GameSearch
            value={query}
            onChange={setQuery}
            placeholder={t.gamesPage.searchPlaceholder}
          />
          {providers.length > 0 && (
            <ProviderFilter
              providers={providers}
              value={provider}
              onChange={setProvider}
              allLabel={t.gamesPage.allModules}
            />
          )}
          <CustomSelect
            options={sortOptions}
            value={sortBy}
            onChange={(val) => setSortBy(val as 'popular' | 'newest' | 'az')}
            ariaLabel={t.gamesPage.sortPopular}
            className="min-w-[185px]"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const active = !onlyRecent && !onlyPopular && category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setOnlyRecent(false);
                  setOnlyPopular(false);
                  setCategory(cat.id);
                }}
                className={`h-10 px-4 rounded-xl text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#087BFF] text-white'
                    : 'bg-[#24262A] text-[#B4BAC6] hover:text-[#F5F6F8] hover:bg-[#2C2E32]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {currentPath === '/games/section/licensed-slots' && <p className="text-sm text-[#B4BAC6]">
        Üzlüklər <a className="underline" href="https://apexslots.eu">APEXSLOTS</a> tərəfindən hazırlanıb. © 2026.{' '}
        <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Üzlüklər dəyişdirilməyib.
      </p>}
      <GameGrid
        games={visibleGames}
        loading={isSearching || catalogStatus === 'loading'}
        emptyTitle={t.gamesPage.emptyTitle}
        emptyDescription={catalogStatus === 'unavailable' ? 'Oyun kataloqu hazırda əlçatan deyil. Daha sonra yenidən yoxlayın.' : t.gamesPage.emptyDesc}
        onResetFilters={
          hasActiveFilters
            ? () => {
                setQuery('');
                setProvider('all');
                setKind('all');
                setOnlyRecent(false);
                setOnlyPopular(false);
                setCategory(GameCategory.ALL);
              }
            : undefined
        }
      />
      {totalPages > 1 && !isSearching && catalogStatus === 'ready' && (
        <nav aria-label="Kataloq səhifələri" className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" disabled={safePage === 1} onClick={() => changePage(safePage - 1)}
            className="rounded-xl bg-[#24262A] px-4 py-2 text-sm text-[#F5F6F8] disabled:opacity-40">
            Əvvəlki
          </button>
          <span className="text-sm text-[#B4BAC6]">{safePage} / {totalPages}</span>
          <button type="button" disabled={safePage === totalPages} onClick={() => changePage(safePage + 1)}
            className="rounded-xl bg-[#24262A] px-4 py-2 text-sm text-[#F5F6F8] disabled:opacity-40">
            Növbəti
          </button>
        </nav>
      )}
    </div>
  );
};
