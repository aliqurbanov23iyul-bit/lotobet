import React from 'react';
import { usePlatform } from '../../context/PlatformContext';

interface LogoProps {
  compact?: boolean;
  lightSurface?: boolean;
  onClick?: () => void;
}

/**
 * LOTOBET Brand Logo Component
 * Uses the cleaned transparent casino chip icon with 'L' and renders LOTO (white/dark) + BET (#087BFF).
 */
export const Logo: React.FC<LogoProps> = ({ compact = false, lightSurface = false, onClick }) => {
  const { brandConfig, navigate } = usePlatform();

  const handleClick = () => {
    if (onClick) onClick();
    else navigate('/');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex items-center gap-2 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] rounded-lg px-0.5 py-0.5"
      aria-label={brandConfig.brandName}
    >
      {brandConfig.logoImageUrl && (
        <img
          src={brandConfig.logoImageUrl}
          alt="LOTOBET"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-contain shrink-0 transition-transform duration-150 group-hover:scale-[1.03]"
          referrerPolicy="no-referrer"
        />
      )}
      {!compact && (
        <span className="text-base sm:text-lg font-extrabold tracking-tight leading-none whitespace-nowrap select-none">
          {brandConfig.brandName === 'LOTOBET' ? <>
            <span className={lightSurface ? 'text-[#15171C]' : 'text-[#F5F6F8]'}>LOTO</span>
            <span className="text-[#087BFF]">BET</span>
          </> : <span className={lightSurface ? 'text-[#15171C]' : 'text-[#F5F6F8]'}>{brandConfig.brandName}</span>}
        </span>
      )}
    </button>
  );
};
