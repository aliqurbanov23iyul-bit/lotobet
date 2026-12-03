import React, { useId } from 'react';
import { CountryCode, LanguageCode } from '../../types';

export interface CountryOptionMeta {
  code: CountryCode;
  names: Record<LanguageCode, string>;
}

export const COUNTRY_OPTIONS: CountryOptionMeta[] = [
  {
    code: 'AZ',
    names: {
      az: 'Azərbaycan',
      en: 'Azerbaijan',
      tr: 'Azerbaycan',
      ru: 'Азербайджан',
    },
  },
  {
    code: 'TR',
    names: {
      az: 'Türkiyə',
      en: 'Turkey',
      tr: 'Türkiye',
      ru: 'Турция',
    },
  },
  {
    code: 'RU',
    names: {
      az: 'Rusiya',
      en: 'Russia',
      tr: 'Rusya',
      ru: 'Россия',
    },
  },
  {
    code: 'GB',
    names: {
      az: 'Böyük Britaniya',
      en: 'United Kingdom',
      tr: 'Birleşik Krallık',
      ru: 'Великобритания',
    },
  },
];

export const FlagIcon: React.FC<{
  code: LanguageCode | CountryCode;
  className?: string;
}> = ({ code, className = 'w-5 h-5' }) => {
  const uid = useId().replace(/:/g, '');
  const normalized = code.toLowerCase();

  switch (normalized) {
    case 'az':
      return (
        <svg viewBox="0 0 32 32" className={`${className} rounded-full shrink-0`} aria-hidden="true">
          <clipPath id={`flag-az-${uid}`}>
            <circle cx="16" cy="16" r="16" />
          </clipPath>
          <g clipPath={`url(#flag-az-${uid})`}>
            <rect width="32" height="10.67" y="0" fill="#00B5E2" />
            <rect width="32" height="10.67" y="10.67" fill="#EF3340" />
            <rect width="32" height="10.67" y="21.33" fill="#509E2F" />
            <circle cx="15.2" cy="16" r="3.4" fill="#FFFFFF" />
            <circle cx="16.2" cy="16" r="2.7" fill="#EF3340" />
            <polygon
              points="19.6,13.6 20.1,15.1 21.6,14.6 20.7,15.9 22,16.6 20.5,16.8 20.8,18.3 19.6,17.2 18.4,18.3 18.7,16.8 17.2,16.6 18.5,15.9 17.6,14.6 19.1,15.1"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      );
    case 'en':
    case 'gb':
      return (
        <svg viewBox="0 0 32 32" className={`${className} rounded-full shrink-0`} aria-hidden="true">
          <clipPath id={`flag-en-${uid}`}>
            <circle cx="16" cy="16" r="16" />
          </clipPath>
          <g clipPath={`url(#flag-en-${uid})`}>
            <rect width="32" height="32" fill="#012169" />
            <path d="M0,0 L32,32 M32,0 L0,32" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M0,0 L32,32 M32,0 L0,32" stroke="#C8102E" strokeWidth="2.5" />
            <path d="M16,0 V32 M0,16 H32" stroke="#FFFFFF" strokeWidth="8" />
            <path d="M16,0 V32 M0,16 H32" stroke="#C8102E" strokeWidth="4.5" />
          </g>
        </svg>
      );
    case 'tr':
      return (
        <svg viewBox="0 0 32 32" className={`${className} rounded-full shrink-0`} aria-hidden="true">
          <clipPath id={`flag-tr-${uid}`}>
            <circle cx="16" cy="16" r="16" />
          </clipPath>
          <g clipPath={`url(#flag-tr-${uid})`}>
            <rect width="32" height="32" fill="#E30A17" />
            <circle cx="13.5" cy="16" r="5.4" fill="#FFFFFF" />
            <circle cx="15" cy="16" r="4.3" fill="#E30A17" />
            <polygon
              points="20.2,13.3 21.1,15.5 23.4,15.5 21.5,16.9 22.2,19.1 20.2,17.8 18.2,19.1 18.9,16.9 17,15.5 19.3,15.5"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      );
    case 'ru':
    default:
      return (
        <svg viewBox="0 0 32 32" className={`${className} rounded-full shrink-0`} aria-hidden="true">
          <clipPath id={`flag-ru-${uid}`}>
            <circle cx="16" cy="16" r="16" />
          </clipPath>
          <g clipPath={`url(#flag-ru-${uid})`}>
            <rect width="32" height="10.67" y="0" fill="#FFFFFF" />
            <rect width="32" height="10.67" y="10.67" fill="#0039A6" />
            <rect width="32" height="10.67" y="21.33" fill="#D52B1E" />
          </g>
        </svg>
      );
  }
};
