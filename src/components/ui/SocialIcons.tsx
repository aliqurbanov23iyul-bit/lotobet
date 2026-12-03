import React from 'react';

export const TelegramBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <circle cx="16" cy="16" r="16" fill="#229ED9" />
    <path
      d="M22.9 9.7L20.3 22.1c-.2.9-.7 1.1-1.4.7l-3.9-2.9-1.9 1.8c-.2.2-.4.4-.8.4l.3-4 7.3-6.6c.3-.3-.1-.4-.5-.2l-9 5.7-3.9-1.2c-.8-.3-.8-.8.2-1.2l15.1-5.8c.7-.3 1.3.2 1.1 1z"
      fill="#FFFFFF"
    />
  </svg>
);

export const WhatsAppBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <circle cx="16" cy="16" r="16" fill="#25D366" />
    <path
      d="M16 7.4c-4.7 0-8.5 3.8-8.5 8.5 0 1.5.4 3 1.2 4.3l-1.3 4.6 4.7-1.2c1.2.7 2.6 1 3.9 1 4.7 0 8.5-3.8 8.5-8.5s-3.8-8.7-8.5-8.7zm4.9 12c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.7-1.1-4.4-3.9-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.4.7-.4h.5c.2 0 .4 0 .6.4.2.5.7 1.8.8 1.9.1.1.1.3 0 .5-.1.2-.1.3-.3.4-.1.1-.3.3-.4.4-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1.1.9 1.9 1.2 2.2 1.4.3.1.5.1.6-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.2.1 1.5.7 1.8.8.3.1.4.2.5.3 0 .2 0 .8-.2 1.4z"
      fill="#FFFFFF"
    />
  </svg>
);

export const InstagramBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="ig-grad-lotobet" cx="30%" cy="107%" r="150%">
        <stop offset="0%" stopColor="#FDF497" />
        <stop offset="10%" stopColor="#FDF497" />
        <stop offset="45%" stopColor="#FD5949" />
        <stop offset="65%" stopColor="#D6249F" />
        <stop offset="95%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="32" height="32" rx="9" fill="url(#ig-grad-lotobet)" />
    <rect
      x="7.5"
      y="7.5"
      width="17"
      height="17"
      rx="5"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2"
    />
    <circle cx="16" cy="16" r="4" fill="none" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="21.2" cy="10.8" r="1.2" fill="#FFFFFF" />
  </svg>
);
