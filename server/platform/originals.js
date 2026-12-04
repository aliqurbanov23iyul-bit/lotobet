import { createHash, createHmac, randomBytes } from 'node:crypto';
import { HttpError } from '../bigbang/http.js';

const titles = { crash: 'Crash', plinko: 'Plinko', mines: 'Mines', dino: 'Dino' };
const bins = [600, 200, 100, 80, 60, 80, 100, 200, 600];
const maxStep = 12;
const stepMs = 1500;
export const originalGames = Object.keys(titles);
export const originalCatalog = {
  providers: [{ slug: 'lotobet-originals', name: 'LOTObet Originals' }],
  games: originalGames.map(kind => ({ id: 'original-' + kind, title: titles[kind], provider: 'lotobet-originals',
    gameType: kind, thumbnail: '/assets/original-covers/' + kind + '.jpg', mobileSupported: true })),
};

export function makeRound(kind) {
  const seed = randomBytes(32).toString('hex');
  return { kind, seed, commit: createHash('sha256').update(seed).digest('hex'), phase: 'ready', step: 0, picks: [] };
}

function roll(state, id, label, max) {
  const ceiling = 256 - 256 % max;
  for (let counter = 0; ; counter++) {
    const bytes = createHmac('sha256', state.seed).update(JSON.stringify([id, state.clientSeed, label, counter])).digest();
    for (const value of bytes) if (value < ceiling) return value % max;
  }
}

function mines(state, id) {
  const cells = Array.from({ length: 16 }, (_, index) => index);
  for (let i = 0; i < 3; i++) {
    const next = i + roll(state, id, 'mine:' + i, cells.length - i);
    [cells[i], cells[next]] = [cells[next], cells[i]];
  }
  return cells.slice(0, 3);
}

function multiplier(state) {
  let numerator = 98n, denominator = 1n;
  for (let i = 0; i < state.step; i++) {
    if (state.kind === 'crash') { numerator *= 10n; denominator *= 9n; }
    if (state.kind === 'dino') { numerator *= 4n; denominator *= 3n; }
    if (state.kind === 'mines') { numerator *= BigInt(16 - i); denominator *= BigInt(13 - i); }
  }
  return Number(numerator / denominator);
}

function finished(state, won, factor = 0, outcome = null) {
  const payout = won ? Number(BigInt(state.stake) * BigInt(factor) / 100n) : 0;
  return { ...state, phase: 'done', payout, factor, outcome };
}

export function advanceOriginal(state, id, input, now) {
  if (state.phase === 'done') return state;
  const action = input.action;
  if (state.phase === 'ready') {
    if (action !== 'bet' || !Number.isInteger(input.stake) || input.stake < 100 || input.stake > 10000 ||
      !/^[a-zA-Z0-9_-]{8,64}$/.test(input.clientSeed ?? '') ||
      (input.auto !== undefined && (state.kind !== 'crash' || !Number.isInteger(input.auto) || input.auto < 1 || input.auto > maxStep))) {
      throw new HttpError(400, 'invalid original bet');
    }
    const active = { ...state, phase: 'active', stake: input.stake, clientSeed: input.clientSeed,
      start: now + 2500, auto: input.auto ?? null };
    if (state.kind !== 'plinko') return active;
    const path = Array.from({ length: 8 }, (_, index) => roll(active, id, 'pin:' + index, 2));
    return finished(active, true, bins[path.reduce((total, side) => total + side, 0)], path);
  }
  if (state.kind === 'crash') {
    if (action !== 'tick' && action !== 'cash') throw new HttpError(400, 'invalid crash command');
    const elapsed = Math.min(maxStep, Math.max(0, Math.floor((now - state.start) / stepMs)));
    for (let step = state.step + 1; step <= elapsed; step++) {
      if (roll(state, id, 'crash:' + step, 10) === 0) return finished(state, false, 0, step);
      state = { ...state, step };
      if (state.auto === step || step === maxStep) return finished(state, true, multiplier(state));
    }
    if (action === 'cash' && state.step) return finished(state, true, multiplier(state));
    return state;
  }
  if (action === 'cash' && state.step) return finished(state, true, multiplier(state));
  if (action !== 'pick') throw new HttpError(400, 'invalid original command');
  if (state.kind === 'mines') {
    const pick = input.pick;
    if (!Number.isInteger(pick) || pick < 0 || pick > 15 || state.picks.includes(pick)) throw new HttpError(400, 'invalid cell');
    const map = mines(state, id);
    const next = { ...state, picks: [...state.picks, pick] };
    if (map.includes(pick)) return finished(next, false, 0, map);
    next.step++;
    return next.step === 12 ? finished(next, true, multiplier(next), map) : next;
  }
  const pick = input.pick;
  if (!Number.isInteger(pick) || pick < 0 || pick > 3) throw new HttpError(400, 'invalid lane');
  const next = { ...state, picks: [...state.picks, pick] };
  if (roll(state, id, 'dino:' + state.step, 4) === pick) return finished(next, false);
  next.step++;
  return next.step === maxStep ? finished(next, true, multiplier(next)) : next;
}

export function originalView(state) {
  const { seed, ...view } = state;
  if (state.phase === 'done') return { ...view, seed };
  return { ...view, factor: state.step ? multiplier(state) : 0 };
}
