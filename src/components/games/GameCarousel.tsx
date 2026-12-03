import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Gamepad2, type LucideIcon } from 'lucide-react';
import { GameRegistryItem } from '../../types';
import { GameCard } from './GameCard';
import { GameSkeletonCard } from '../ui/SafeImage';

interface GameCarouselProps {
  title: string;
  Icon?: LucideIcon;
  games: GameRegistryItem[];
  viewAllLabel?: string;
  onViewAll?: () => void;
  emptyMessage?: string;
  loading?: boolean;
}

export const GameCarousel: React.FC<GameCarouselProps> = ({
  title,
  games,
  Icon = Gamepad2,
  viewAllLabel = 'Hamısına bax',
  onViewAll,
  emptyMessage = 'Bu bölmədə hələ oyun yoxdur.',
  loading = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const width = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -width : width,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex min-w-0 items-center gap-2 text-base sm:text-xl font-bold text-[#F5F6F8] tracking-tight">
          <Icon aria-hidden="true" className="size-6 sm:size-7 shrink-0 text-[#66AEFF]" />
          <span className="truncate">{title}</span>
        </h2>

        <div className="flex items-center gap-2 shrink-0">
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#A0A6B2] hover:text-[#F5F6F8] transition-colors whitespace-nowrap px-2 py-1 rounded-lg hover:bg-[#24262A]"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`${title} sola keç`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] flex items-center justify-center text-[#A0A6B2] hover:text-[#F5F6F8] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`${title} sağa keç`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] flex items-center justify-center text-[#A0A6B2] hover:text-[#F5F6F8] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Track */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <GameSkeletonCard key={idx} />
          ))}
        </div>
      ) : games.length === 0 ? (
        <div className="rounded-xl bg-[#1C1D20] border border-[#303238] py-8 px-4 text-center text-sm text-[#747B87]">
          {emptyMessage}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-1"
        >
          {(onViewAll ? games.slice(0, 28) : games).map((game) => (
            <div
              key={game.id}
              className="w-[128px] sm:w-[calc((100%-3rem)/5)] lg:w-[calc((100%-3.75rem)/6)] xl:w-[calc((100%-4.5rem)/7)] 2xl:w-[calc((100%-5.25rem)/8)] shrink-0 snap-start"
            >
              <GameCard game={game} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
