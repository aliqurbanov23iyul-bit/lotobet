const titles = {
  'bumper-crop': 'Bumper Crop',
  'discovery-voyage': 'Discovery Voyage',
  fairytale: 'Fairytale',
  'golden-papyrus': 'Golden Papyrus',
  'house-of-ra': 'House of Ra',
  'nitro-hot': 'Nitro Hot',
  'pearl-reef': 'Pearl Reef',
  samurai: 'Samurai',
  'scorching-hot': 'Scorching Hot',
  'stellar-sevens': 'Stellar Sevens',
  'the-dynasty': 'The Dynasty',
  'tropic-escape': 'Tropic Escape',
};

export const licensedDemoCatalog = {
  providers: [{ slug: 'apexslots-demos', name: 'APEXSLOTS' }],
  games: Object.entries(titles).map(([slug, title]) => ({
    id: 'apex-' + slug,
    title,
    provider: 'apexslots-demos',
    gameType: 'slots',
    thumbnail: '/assets/licensed-demo-covers/' + slug + '.webp',
    demoUrl: 'https://apexslots.eu/games/' + slug + '/',
    mobileSupported: true,
  })),
};
