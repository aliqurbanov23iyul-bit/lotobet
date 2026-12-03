import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  aspectClassName = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#24262A] text-[#747B87] ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 mb-1.5 opacity-60" />
        <span className="text-xs px-3 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClassName} ${className}`}
    />
  );
};

export const GameSkeletonCard: React.FC = () => (
  <div className="flex flex-col gap-2">
    <div className="w-full aspect-[3/4] rounded-xl skeleton-shimmer border border-[#303238]/60" />
    <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
    <div className="h-3 w-1/2 rounded skeleton-shimmer" />
  </div>
);
