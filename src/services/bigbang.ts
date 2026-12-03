import type { HomeSection } from './platform';
import { GameCategory, GameLaunchType, type GameRegistryItem, type LanguageCode } from '../types';

interface CatalogResponse {
  sections?: HomeSection[];
  title?: string;
  providers: Array<{ slug: string; name: string; logo: string | null }>;
  games: Array<{ id: number; title: string; provider: string; name?: string; thumbnail: string | null; gameType: string | null; isNew?: boolean; isPopular?: boolean; unavailable?: boolean }>;
}

export async function fetchBigBangCatalog(signal: AbortSignal, query: string) {
  const response = await fetch('/api/games/catalog' + query, { signal });
  if (!response.ok) throw new Error('catalog unavailable');
  const catalog: CatalogResponse = await response.json();
  const providers = new Map(catalog.providers.map((provider) => [provider.slug, provider.name]));
  const games: GameRegistryItem[] = catalog.games.map((game) => ({
    id: 'bigbang-' + game.id,
    slug: 'bigbang-' + game.id,
    title: game.title,
    description: '',
    provider: providers.get(game.provider) ?? game.provider,
    tags: [game.provider, game.name ?? '', game.gameType ?? ''],
    category: game.gameType === 'crash' ? GameCategory.MINI : game.gameType === 'live' ? GameCategory.CLASSIC : GameCategory.SLOTS,
    coverImage: game.thumbnail ?? undefined,
    visualTheme: 'classic_777',
    mobileSupported: true,
    desktopSupported: true,
    launchType: GameLaunchType.EXTERNAL_SANDBOX,
    launchUrl: null,
    enabled: true,
    bigBangId: game.id,
    sandboxUnavailable: game.unavailable,
    isNew: game.isNew,
    isPopular: game.isPopular,
  }));
  return { games, sections: catalog.sections ?? [], title: catalog.title ?? '' };
}

interface Launch {
  url: string;
  mode: 'sandbox-demo' | 'sandbox-wallet';
  currency: string | null;
}

export async function launchBigBangGame(gameId: number, language: LanguageCode): Promise<Launch> {
  const response = await fetch('/api/games/launch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameId, language }),
  });
  if (!response.ok) throw new Error('launch unavailable');
  return response.json();
}

export interface SandboxHistory {
  balance: string;
  currency: string;
  movements: Array<{
    transaction_id: string;
    type: 'bet' | 'win' | 'refund' | 'round';
    game: string;
    amount_cents: number;
  }>;
}

