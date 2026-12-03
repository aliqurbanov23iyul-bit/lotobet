import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Heart,
  Maximize2,
  Minimize2,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { GameCategory, GameRegistryItem } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { ModalShell } from '../ui/ModalShell';
import { GameCoverArt } from './GameCoverArt';

export const GameDetailsModal: React.FC = () => {
  const { selectedGame, setSelectedGame, favoriteIds, toggleFavorite, navigate } =
    usePlatform();

  if (!selectedGame) return null;

  const isFav = favoriteIds.includes(selectedGame.id);

  return (
    <ModalShell
      open={Boolean(selectedGame)}
      onClose={() => setSelectedGame(null)}
      title={selectedGame.title}
      variant="dark"
      maxWidthClass="max-w-[540px]"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-32 sm:w-36 aspect-[3/4] rounded-xl overflow-hidden shrink-0 border border-[#303238] mx-auto sm:mx-0">
            <GameCoverArt
              theme={selectedGame.visualTheme}
              title={selectedGame.title}
              provider={selectedGame.provider}
              coverImage={selectedGame.coverImage}
            />
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#A0A6B2]">
              <span>{selectedGame.provider}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{({ [GameCategory.SLOTS]: 'Slotlar', [GameCategory.CLASSIC]: 'Klassik', [GameCategory.MINI]: 'Mini oyunlar', [GameCategory.NEW]: 'Yeni' })[selectedGame.category]}</span>
            </div>

            <p className="text-sm text-[#A0A6B2] leading-relaxed">{selectedGame.description}</p>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded-xl bg-[#24262A] border border-[#303238] p-2.5 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-[#087BFF]" />
                <span className="text-[#F5F6F8]">
                  Kompüter: {selectedGame.desktopSupported ? 'Dəstəklənir' : 'Yox'}
                </span>
              </div>
              <div className="rounded-xl bg-[#24262A] border border-[#303238] p-2.5 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#00B84F]" />
                <span className="text-[#F5F6F8]">
                  Mobil: {selectedGame.mobileSupported ? 'Dəstəklənir' : 'Yox'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              const slug = selectedGame.slug;
              setSelectedGame(null);
              navigate(`/game/${slug}`);
            }}
            className="flex-1 h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-sm font-semibold transition-colors"
          >
            Oyuna keç
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(selectedGame.id)}
            aria-label={isFav ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}
            className="h-11 px-4 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[#F5F6F8] flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-[#EF4444] text-[#EF4444]' : ''}`} />
            <span>{isFav ? 'Seçilib' : 'Seç'}</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export const GameFullscreenLayout: React.FC<{
  title: string;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onBack: () => void;
  children: React.ReactNode;
}> = ({ title, isFullscreen, onToggleFullscreen, onBack, children }) => (
  <div
    className={
      isFullscreen
        ? 'fixed inset-0 z-50 bg-[#141414] flex flex-col'
        : 'rounded-2xl bg-[#1C1D20] border border-[#303238] overflow-hidden flex flex-col'
    }
  >
    <div className="h-14 px-4 bg-[#17181A] border-b border-[#303238] flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="h-9 px-3 rounded-lg bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-xs font-medium text-[#F5F6F8] flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kataloqa qayıt</span>
        </button>
        <h1 className="text-sm sm:text-base font-bold text-[#F5F6F8] truncate">{title}</h1>
      </div>

      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label={isFullscreen ? 'Tam ekrandan çıx' : 'Tam ekran'}
        className="w-9 h-9 rounded-lg bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] flex items-center justify-center text-[#A0A6B2] hover:text-white shrink-0"
      >
        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
      </button>
    </div>

    <div className="flex-1 min-h-[420px] flex flex-col">{children}</div>
  </div>
);

export const GameContainer: React.FC<{ game: GameRegistryItem; onBack: () => void }> = ({ game, onBack }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <GameFullscreenLayout
      title={game.title}
      isFullscreen={isFullscreen}
      onToggleFullscreen={() => setIsFullscreen((value) => !value)}
      onBack={onBack}
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#17181A] p-6 text-center">
        <AlertTriangle className="h-6 w-6 text-[#F59E0B]" aria-hidden="true" />
        <h2 className="font-semibold text-[#F5F6F8]">Oyun hazırda əlçatan deyil</h2>
      </div>
    </GameFullscreenLayout>
  );
};
