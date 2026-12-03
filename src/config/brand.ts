export const VIRTUAL_CURRENCY_CODE = 'AZN';
export const VIRTUAL_CURRENCY_SYMBOL = '₼';

export interface BrandConfig {
  brandName: string;
  logoSlotLabel: string;
  logoImageUrl: string | null;
  faviconUrl: string | null;
  currencyCode: string;
  currencySymbol: string;
  socialLinks: {
    telegram: string | null;
    whatsapp: string | null;
    instagram: string | null;
  };
  supportContact: {
    email: string | null;
    telegramHandle: string | null;
    whatsappNumber: string | null;
  };
  featureFlags: {
    sportsSection: boolean;
    liveCasinoSection: boolean;
    realMoneyDeposits: boolean;
    emailServiceConfigured: boolean;
    oauthConfigured: boolean;
  };
}

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  brandName: 'LOTOBET',
  logoSlotLabel: 'LOTOBET',
  logoImageUrl: '/assets/lotobet-logo.png',
  faviconUrl: '/assets/lotobet-favicon.png',
  currencyCode: VIRTUAL_CURRENCY_CODE,
  currencySymbol: VIRTUAL_CURRENCY_SYMBOL,
  socialLinks: {
    telegram: null, // Configure in production
    whatsapp: null,
    instagram: null,
  },
  supportContact: {
    email: null,
    telegramHandle: null,
    whatsappNumber: null,
  },
  featureFlags: {
    sportsSection: false,
    liveCasinoSection: false,
    realMoneyDeposits: false,
    emailServiceConfigured: false,
    oauthConfigured: false,
  },
};
