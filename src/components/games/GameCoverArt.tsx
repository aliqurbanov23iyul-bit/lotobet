import React from 'react';
import { CircleDot, Gem, Rocket, Route } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { GameVisualTheme } from '../../types';

interface GameCoverArtProps {
  theme: GameVisualTheme;
  title: string;
  provider: string;
  coverImage?: string;
}

const THEME_PALETTES: Record<
  GameVisualTheme,
  { bg: string; accent: string; secondary: string; badge: string }
> = {
  egypt: {
    bg: 'from-[#2D2218] via-[#4A331C] to-[#1A1512]',
    accent: '#D97706',
    secondary: '#F59E0B',
    badge: 'Misir',
  },
  greek: {
    bg: 'from-[#17253B] via-[#1E3A5F] to-[#111827]',
    accent: '#38BDF8',
    secondary: '#93C5FD',
    badge: 'Olimp',
  },
  fruits: {
    bg: 'from-[#3B1723] via-[#5B1F33] to-[#191418]',
    accent: '#FB7185',
    secondary: '#FBBF24',
    badge: 'Meyvə',
  },
  fishing: {
    bg: 'from-[#0D2E3B] via-[#134E5E] to-[#0E181E]',
    accent: '#2DD4BF',
    secondary: '#38BDF8',
    badge: 'Okean',
  },
  wild_west: {
    bg: 'from-[#3A2117] via-[#5C311E] to-[#1B1310]',
    accent: '#EA580C',
    secondary: '#FDBA74',
    badge: 'Qərb',
  },
  diamonds: {
    bg: 'from-[#1B223C] via-[#273469] to-[#121420]',
    accent: '#60A5FA',
    secondary: '#A5B4FC',
    badge: 'Almaz',
  },
  classic_777: {
    bg: 'from-[#2B1921] via-[#431F2C] to-[#171316]',
    accent: '#F43F5E',
    secondary: '#E2E8F0',
    badge: '777',
  },
  fantasy: {
    bg: 'from-[#241B3A] via-[#3B2667] to-[#14121E]',
    accent: '#A78BFA',
    secondary: '#C4B5FD',
    badge: 'Fantaziya',
  },
  treasures: {
    bg: 'from-[#182B23] via-[#1E4635] to-[#101915]',
    accent: '#10B981',
    secondary: '#6EE7B7',
    badge: 'Xəzinə',
  },
  space: {
    bg: 'from-[#121829] via-[#1D2847] to-[#0B0E17]',
    accent: '#818CF8',
    secondary: '#38BDF8',
    badge: 'Kosmos',
  },
};

export const GameCoverArt: React.FC<GameCoverArtProps> = ({
  theme,
  title,
  provider,
  coverImage,
}) => {
  if (coverImage) {
    return (
      <SafeImage key={coverImage} src={coverImage} alt={title} className="w-full h-full object-cover" />
    );
  }
  if (provider === 'LOTObet Originals') {
    const icons = { Crash: Rocket, Plinko: CircleDot, Mines: Gem, Dino: Route };
    const Icon = icons[title as keyof typeof icons] ?? CircleDot;
    return <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#1D3F72] to-[#111B2C] px-2 text-center">
      <div><Icon className="mx-auto mb-3 size-10 text-[#75C5FF]" aria-hidden="true" /><strong>{title}</strong></div>
    </div>;
  }

  const palette = THEME_PALETTES[theme];

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${palette.bg} flex flex-col justify-between p-3.5 overflow-hidden select-none`}
    >
      {/* Subtle geometric backdrop motif */}
      <svg
        viewBox="0 0 200 260"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        aria-hidden="true"
      >
        {theme === 'egypt' && (
          <>
            <polygon points="100,45 170,180 30,180" fill="none" stroke={palette.accent} strokeWidth="2" />
            <circle cx="100" cy="115" r="24" fill="none" stroke={palette.secondary} strokeWidth="1.5" />
          </>
        )}
        {theme === 'greek' && (
          <>
            <rect x="45" y="60" width="16" height="115" fill="none" stroke={palette.accent} strokeWidth="1.5" />
            <rect x="92" y="60" width="16" height="115" fill="none" stroke={palette.accent} strokeWidth="1.5" />
            <rect x="139" y="60" width="16" height="115" fill="none" stroke={palette.accent} strokeWidth="1.5" />
            <polygon points="35,58 100,26 165,58" fill="none" stroke={palette.secondary} strokeWidth="2" />
          </>
        )}
        {theme === 'fruits' && (
          <>
            <circle cx="80" cy="110" r="32" fill="none" stroke={palette.accent} strokeWidth="2" />
            <circle cx="126" cy="130" r="26" fill="none" stroke={palette.secondary} strokeWidth="2" />
            <path d="M98,65 Q110,45 128,55" fill="none" stroke="#34D399" strokeWidth="2" />
          </>
        )}
        {theme === 'fishing' && (
          <>
            <path d="M20,120 Q60,95 100,120 T180,120" fill="none" stroke={palette.accent} strokeWidth="2" />
            <path d="M20,145 Q60,120 100,145 T180,145" fill="none" stroke={palette.secondary} strokeWidth="1.5" />
            <circle cx="130" cy="80" r="14" fill="none" stroke={palette.accent} strokeWidth="1.5" />
          </>
        )}
        {theme === 'wild_west' && (
          <>
            <circle cx="100" cy="115" r="44" fill="none" stroke={palette.accent} strokeWidth="1.8" />
            <polygon points="100,76 109,104 138,104 115,121 124,149 100,132 76,149 85,121 62,104 91,104" fill="none" stroke={palette.secondary} strokeWidth="1.5" />
          </>
        )}
        {theme === 'diamonds' && (
          <>
            <polygon points="100,45 150,95 100,175 50,95" fill="none" stroke={palette.accent} strokeWidth="2" />
            <polygon points="100,68 130,98 100,148 70,98" fill="none" stroke={palette.secondary} strokeWidth="1.5" />
          </>
        )}
        {theme === 'classic_777' && (
          <>
            <text
              x="100"
              y="138"
              textAnchor="middle"
              fontSize="58"
              fontWeight="800"
              fill="none"
              stroke={palette.accent}
              strokeWidth="2"
            >
              777
            </text>
          </>
        )}
        {theme === 'fantasy' && (
          <>
            <circle cx="100" cy="110" r="48" fill="none" stroke={palette.accent} strokeWidth="1.5" />
            <path d="M60,140 L100,55 L140,140 Z" fill="none" stroke={palette.secondary} strokeWidth="1.5" />
          </>
        )}
        {theme === 'treasures' && (
          <>
            <rect x="48" y="85" width="104" height="72" rx="10" fill="none" stroke={palette.accent} strokeWidth="2" />
            <line x1="48" y1="115" x2="152" y2="115" stroke={palette.secondary} strokeWidth="1.5" />
            <circle cx="100" cy="115" r="9" fill="none" stroke={palette.secondary} strokeWidth="2" />
          </>
        )}
        {theme === 'space' && (
          <>
            <circle cx="100" cy="110" r="32" fill="none" stroke={palette.accent} strokeWidth="2" />
            <ellipse cx="100" cy="110" rx="68" ry="20" transform="rotate(-18 100 110)" fill="none" stroke={palette.secondary} strokeWidth="1.5" />
          </>
        )}
      </svg>

      {/* Top quiet label */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[11px] font-medium text-[#F5F6F8]/80 tracking-wide">
          {palette.badge}
        </span>
      </div>

      {/* Center focal emblem */}
      <div className="relative z-10 my-auto flex items-center justify-center">
        <div
          className="w-12 h-12 rounded-2xl border border-white/15 bg-black/25 backdrop-blur-xs flex items-center justify-center text-sm font-bold tracking-tight text-white"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)' }}
        >
          {title.slice(0, 2).toUpperCase()}
        </div>
      </div>

      {/* Bottom subtle motif bar */}
      <div className="relative z-10 flex items-center justify-between text-[10px] font-medium text-white/55 tracking-wide">
      </div>
    </div>
  );
};
