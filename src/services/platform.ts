export interface WheelEntry {
  request_id: string;
  segment: number;
  amount_cents: number;
  created_at: string;
}

export interface AccountSession {
  publicId: string;
  email: string;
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
  gameIds: number[];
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
  sections: EditorialSection[];
  disabledProviders: string[];
  gameOverrides: Record<number, GameOverride>;
}

export interface AdminCatalog {
  settings: CatalogSettings;
  catalog: {
    providers: Array<{ slug: string; name: string }>;
    games: Array<{ id: number; title: string; provider: string; thumbnail: string | null; unavailable?: boolean }>;
  };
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

