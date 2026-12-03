import React from 'react';
import { Gamepad2 as GameController } from 'lucide-react';
import { GameRegistryItem } from '../../types';
import { GameCard } from './GameCard';
import { GameSkeletonCard } from '../ui/SafeImage';

interface GameGridProps {
  games: GameRegistryItem[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
}

export const GameGrid: React.FC<GameGridProps> = ({
  games,
  loading = false,
  emptyTitle = 'Oyun tapılmadı',
  emptyDescription = 'Axtarış sorğusuna və ya seçilmiş filtrlərə uyğun oyun yoxdur.',
  onResetFilters,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3.5">
        {Array.from({ length: 14 }).map((_, idx) => (
          <GameSkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] py-14 px-6 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#24262A] border border-[#303238] flex items-center justify-center text-[#087BFF] mb-3.5">
          <GameController className="w-8 h-8" />
        </div>
        <h3 className="text-[18px] font-bold text-[#F5F6F8]">{emptyTitle}</h3>
        <p className="text-[14px] text-[#B4BAC6] mt-1.5 max-w-md leading-relaxed">
          {emptyDescription}
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 h-11 px-5 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
          >
            Filtrləri sıfırla
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3.5">
      {games.map((game) => (
        <div key={game.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_180px]">
          <GameCard game={game} />
        </div>
      ))}
    </div>
  );
};
