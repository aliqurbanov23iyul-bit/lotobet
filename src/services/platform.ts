export interface WheelEntry {
  request_id: string;
  segment: number;
  amount_cents: number;
  created_at: string;
}

export interface AccountSession {
  publicId: string;
  email: string;
  emailVerified?: boolean;
  username: string;
  role: 'admin' | 'player';
  virtualBalance: number;
  bonusBalance: number;
  freeSpins: number;
  wheelEligible: boolean;
  wheelHistory: WheelEntry[];
}

export interface HomeSection {
  id: string;
  title: string;
  gameIds: Array<number | string>;
}

export interface EditorialSection extends HomeSection {
  providers: string[];
  limit: number;
}

export interface GameOverride {
  hidden?: boolean;
  unavailable?: boolean;
  featured?: boolean;
  cover?: string;
}

export interface CatalogSettings {
  revision: number;
  source?: 'bigbang' | 'csa' | 'rivocode';
  sections: EditorialSection[];
  disabledProviders: string[];
  gameOverrides: Record<string, GameOverride>;
}

export interface AdminCatalog {
  settings: CatalogSettings;
  catalog: {
    nextOffset?: number | null;
    providers: Array<{ slug: string; name: string }>;
    games: Array<{ id: number | string; title: string; provider: string; thumbnail: string | null; unavailable?: boolean }>;
  };
}

export async function loadAdminCatalog(signal: AbortSignal, rivo = false): Promise<AdminCatalog> {
  const url = '/api/admin/catalog?source=' + (rivo ? 'rivocode' : '');
  const result = await platformRequest<AdminCatalog>(url, 'GET', undefined, signal);
  let offset = result.catalog.nextOffset;
  while (typeof offset === 'number') {
    const { catalog } = await platformRequest<AdminCatalog>(url + '&offset=' + offset, 'GET', undefined, signal);
    result.catalog.games.push(...catalog.games);
    offset = typeof catalog.nextOffset === 'number' && catalog.nextOffset > offset ? catalog.nextOffset : null;
  }
  return result;
}

export class PlatformRequestError extends Error {
  constructor(readonly status: number) {
    super('Platform request failed');
  }
}

export async function platformRequest<T>(path: string, method = 'GET', data?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method, signal, cache: 'no-store',
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  if (!response.ok) throw new PlatformRequestError(response.status);
  return response.json();
}

export type AuthMode = 'login' | 'register' | 'recover' | 'reset' | 'verify';

export function authModeForPath(path: string): AuthMode | undefined {
  switch (path) {
    case '/login': return 'login';
    case '/register': return 'register';
    case '/forgot-password': return 'recover';
    case '/reset-password': return 'reset';
    case '/verify-email': return 'verify';
  }
}

import type { BannerItem } from '../types';

export interface SitePreferences {
  brandName: string;
  banners: BannerItem[];
  bonusesEnabled: boolean;
  wheelEnabled: boolean;
}
