import type { HomeSection } from './platform';
import { GameCategory, GameLaunchType, type GameRegistryItem, type LanguageCode } from '../types';

interface CatalogResponse {
  sections?: HomeSection[];
  title?: string;
  nextOffset?: number | null;
  providers: Array<{ slug: string; name: string; logo: string | null }>;
  games: Array<{ id: number | string; title: string; provider: string; name?: string; thumbnail: string | null; gameType: string | null; isNew?: boolean; isPopular?: boolean; unavailable?: boolean; mobileSupported?: boolean; demoUrl?: string }>;
}

export async function fetchProviderCatalog(signal: AbortSignal, query: string) {
  const response = await fetch('/api/games/catalog' + query, { signal });
  if (!response.ok) throw new Error('catalog unavailable');
  const catalog: CatalogResponse = await response.json();
  const pages = [...catalog.games];
  let offset = catalog.nextOffset;
  while (typeof offset === 'number') {
    const params = new URLSearchParams(query);
    params.set('offset', String(offset));
    const next = await fetch('/api/games/catalog?' + params, { signal });
    if (!next.ok) throw new Error('catalog page unavailable');
    const page: CatalogResponse = await next.json();
    pages.push(...page.games);
    offset = typeof page.nextOffset === 'number' && page.nextOffset > offset ? page.nextOffset : null;
  }
  const providers = new Map(catalog.providers.map((provider) => [provider.slug, provider.name]));
  const games: GameRegistryItem[] = pages.map((game) => ({
    id: typeof game.id === 'number' ? 'bigbang-' + game.id : game.id,
    slug: typeof game.id === 'number' ? 'bigbang-' + game.id : game.id,
    title: game.title,
    description: '',
    provider: providers.get(game.provider) ?? game.provider,
    tags: [game.provider, game.name ?? '', game.gameType ?? ''],
    category: /^slots?$/i.test(game.gameType ?? '') ? GameCategory.SLOTS
      : /^(live|blackjack|roulette|table)/i.test(game.gameType ?? '') ? GameCategory.CLASSIC : GameCategory.MINI,
    coverImage: game.thumbnail ?? undefined,
    visualTheme: 'classic_777',
    mobileSupported: game.mobileSupported ?? true,
    desktopSupported: true,
    launchType: GameLaunchType.EXTERNAL_SANDBOX,
    launchUrl: game.demoUrl && /^https:\/\/apexslots\.eu\/games\/[a-z0-9-]+\/$/.test(game.demoUrl) ? game.demoUrl : null,
    enabled: true,
    providerGameId: game.id,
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

export async function launchProviderGame(gameId: number | string, language: LanguageCode): Promise<Launch> {
  const response = await fetch('/api/games/launch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameId, language, device: matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop' }),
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

