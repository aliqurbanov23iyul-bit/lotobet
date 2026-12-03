import React from 'react';
import { Heart, Play } from 'lucide-react';
import { GameRegistryItem } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { GameCoverArt } from './GameCoverArt';

interface GameCardProps {
  game: GameRegistryItem;
  onOpenDetails?: (game: GameRegistryItem) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onOpenDetails }) => {
  const { favoriteIds, toggleFavorite, setSelectedGame, navigate } =
    usePlatform();
  const isFav = favoriteIds.includes(game.id);

  const handleOpen = () => {
    if (onOpenDetails) {
      onOpenDetails(game);
    } else {
      setSelectedGame(game);
    }
  };

  const handleLaunch = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/game/${game.slug}`);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(game.id);
  };

  return (
    <div className="group flex flex-col">
      <div className="relative w-full aspect-[3/4] rounded-[12px] overflow-hidden bg-[#24262A] border border-[#303238] transition-transform duration-150 md:group-hover:scale-[1.02]">
        <button
          type="button"
          onClick={handleOpen}
          aria-label={`${game.title} — detallara bax`}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF]"
        >
          <GameCoverArt
            theme={game.visualTheme}
            title={game.title}
            provider={game.provider}
            coverImage={game.coverImage}
          />
        </button>

        {/* Desktop hover overlay */}
        <div className="hidden md:flex absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 flex-col items-center justify-center p-3 pointer-events-none">
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={isFav ? `${game.title} seçilmişlərdən çıxar` : `${game.title} seçilmişlərə əlavə et`}
            className="pointer-events-auto absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#17181A]/90 border border-[#303238] flex items-center justify-center text-[#F5F6F8] hover:border-[#087BFF] transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${isFav ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#A0A6B2]'}`}
            />
          </button>

          <button
            type="button"
            onClick={handleLaunch}
            aria-label={`${game.title} oyununa keç`}
            className="pointer-events-auto w-11 h-11 rounded-full bg-[#087BFF] hover:bg-[#006BE6] text-white flex items-center justify-center shadow-lg transition-transform duration-150 hover:scale-105"
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </button>
          <span className="mt-2 text-[11px] font-medium text-white/90 text-center line-clamp-1">
            Oyuna keç
          </span>
        </div>

        {/* Mobile favorite quick button */}
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={isFav ? `${game.title} seçilmişlərdən çıxar` : `${game.title} seçilmişlərə əlavə et`}
          className="md:hidden absolute top-2 right-2 w-8 h-8 rounded-full bg-[#17181A]/85 border border-[#303238] flex items-center justify-center"
        >
          <Heart
            className={`w-3.5 h-3.5 ${isFav ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#A0A6B2]'}`}
          />
        </button>
      </div>

      {/* Footer Title & Meta (Unboxed, no pills) */}
      <div className="mt-2 px-0.5">
        <button
          type="button"
          onClick={handleOpen}
          className="text-left text-xs sm:text-sm font-semibold text-[#F5F6F8] hover:text-[#087BFF] truncate block w-full transition-colors"
        >
          {game.title}
        </button>
        <div className="text-[11px] text-[#747B87] truncate mt-0.5">
          {game.provider}
        </div>
      </div>
    </div>
  );
};
