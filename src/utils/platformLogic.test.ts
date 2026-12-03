import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWheelTargetAngle,
  evaluatePasswordStrength,
  filterAndSortGames,
  filterTransactions,
  formatVirtualAmount,
  paginateItems,
  popModalStack,
  pushModalStack,
  searchAdminUsers,
  selectWheelPrize,
  validateBonusCode,
  validateProfileField,
  validateRegistrationInput,
} from './platformLogic';
import { INITIAL_GAME_REGISTRY } from '../config/gameRegistry';
import { INITIAL_ADMIN_USERS, INITIAL_TRANSACTIONS, WHEEL_SEGMENTS } from '../config/seedData';
import { GameCategory, GameLaunchType, GameRegistryItem } from '../types';

const SAMPLE_GAMES: GameRegistryItem[] = [
  {
    id: 'test-1',
    slug: 'alpha-slot',
    title: 'Alpha Slot',
    description: 'Test slot',
    category: GameCategory.SLOTS,
    tags: ['Slot'],
    provider: 'Codex Module',
    visualTheme: 'diamonds',
    mobileSupported: true,
    desktopSupported: true,
    launchType: GameLaunchType.MODULE,
    launchUrl: null,
    enabled: true,
    isPopular: true,
    isNew: false,
  },
  {
    id: 'test-2',
    slug: 'olimp-test',
    title: 'Olimp Test',
    description: 'Test slot 2',
    category: GameCategory.SLOTS,
    tags: ['Greek'],
    provider: 'Codex Module',
    visualTheme: 'greek',
    mobileSupported: true,
    desktopSupported: true,
    launchType: GameLaunchType.MODULE,
    launchUrl: null,
    enabled: true,
    isPopular: true,
    isNew: true,
  },
  {
    id: 'test-3',
    slug: 'orbit-mini',
    title: 'Orbit Mini',
    description: 'Test mini game',
    category: GameCategory.MINI,
    tags: ['Mini'],
    provider: 'Codex Mini',
    visualTheme: 'space',
    mobileSupported: true,
    desktopSupported: true,
    launchType: GameLaunchType.IFRAME,
    launchUrl: null,
    enabled: true,
    isPopular: false,
    isNew: true,
  },
];

test('the catalog starts empty without an integrated provider', () => {
  assert.equal(INITIAL_GAME_REGISTRY.length, 0);
});

test('evaluatePasswordStrength scores weak and strong passwords accurately', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abc').score, 0);
  assert.equal(evaluatePasswordStrength('password1').score, 2);
  assert.equal(evaluatePasswordStrength('StrongPass1!').score, 4);
});

test('validateRegistrationInput catches invalid fields and passes valid payload', () => {
  const bad = validateRegistrationInput({
    username: 'a',
    email: 'invalid-email',
    password: '123',
    confirmPassword: '456',
    acceptTerms: false,
    confirmAge18: false,
  });
  assert.ok(bad.username);
  assert.ok(bad.email);
  assert.ok(bad.password);
  assert.ok(bad.confirmPassword);
  assert.ok(bad.acceptTerms);
  assert.ok(bad.confirmAge18);

  const ok = validateRegistrationInput({
    username: 'rashad_99',
    email: 'rashad@example.az',
    password: 'Password1!',
    confirmPassword: 'Password1!',
    acceptTerms: true,
    confirmAge18: true,
  });
  assert.deepEqual(ok, {});
});

test('filterAndSortGames filters by category, search query, and favorites', () => {
  const slots = filterAndSortGames(SAMPLE_GAMES, {
    query: '',
    category: GameCategory.SLOTS,
    provider: 'all',
    sortBy: 'popular',
    favoriteIds: [],
  });
  assert.equal(slots.length, 2);
  assert.ok(slots.every((g) => g.category === GameCategory.SLOTS));

  const favs = filterAndSortGames(SAMPLE_GAMES, {
    query: '',
    category: GameCategory.FAVORITES,
    provider: 'all',
    sortBy: 'az',
    favoriteIds: ['test-1', 'test-3'],
  });
  assert.equal(favs.length, 2);

  const search = filterAndSortGames(SAMPLE_GAMES, {
    query: 'Olimp',
    category: GameCategory.ALL,
    provider: 'all',
    sortBy: 'popular',
    favoriteIds: [],
  });
  assert.equal(search.length, 1);
  assert.equal(search[0].slug, 'olimp-test');
});

test('selectWheelPrize respects probability weights deterministically', () => {
  const first = selectWheelPrize(WHEEL_SEGMENTS, 0.01);
  assert.equal(first.index, 0);
  assert.equal(first.segment.id, 'ws-1');

  const last = selectWheelPrize(WHEEL_SEGMENTS, 0.99);
  assert.equal(last.index, WHEEL_SEGMENTS.length - 1);
  assert.equal(last.segment.id, 'ws-6');
});

test('calculateWheelTargetAngle computes forward angle landing on chosen slice', () => {
  const angle = calculateWheelTargetAngle(0, 2, 6, 5);
  assert.ok(angle >= 1800);
  const sliceDeg = 360 / 6;
  const expectedCenter = 2 * sliceDeg + sliceDeg / 2;
  const remainder = (angle + expectedCenter) % 360;
  assert.equal(Math.round(remainder) % 360, 0);
});

test('filterTransactions and paginateItems work cleanly', () => {
  const bonusOnly = filterTransactions(INITIAL_TRANSACTIONS, 'bonuses', '');
  assert.ok(bonusOnly.length >= 2);

  const page1 = paginateItems(INITIAL_TRANSACTIONS, 1, 4);
  assert.equal(page1.items.length, 4);
  assert.equal(page1.totalPages, 2);

  const page2 = paginateItems(INITIAL_TRANSACTIONS, 2, 4);
  assert.equal(page2.items.length, 2);
});

test('searchAdminUsers matches 8-digit ID, username, or email', () => {
  assert.equal(searchAdminUsers(INITIAL_ADMIN_USERS, '58392047').length, 1);
  assert.equal(searchAdminUsers(INITIAL_ADMIN_USERS, 'leyla').length, 1);
  assert.equal(searchAdminUsers(INITIAL_ADMIN_USERS, 'nonexistent').length, 0);
});

test('validateBonusCode accepts valid demo codes and rejects unknown codes', () => {
  const ok = validateBonusCode('demo100');
  assert.equal(ok.valid, true);
  assert.equal(ok.rewardAmount, 100);

  const bad = validateBonusCode('INVALID999');
  assert.equal(bad.valid, false);
});

test('formatVirtualAmount formats decimals consistently', () => {
  assert.equal(formatVirtualAmount(2450), '2,450.00 ₼');
  assert.equal(formatVirtualAmount(10, 'AZN'), '10.00 ₼');
  assert.equal(formatVirtualAmount(50, 'USD'), '50.00 USD');
  assert.equal(formatVirtualAmount(10, 'FS'), '10 fırlatma');
});

test('modal navigation stack pushes without duplicate top and pops cleanly', () => {
  const s1 = pushModalStack(['root'], 'settings');
  assert.deepEqual(s1, ['root', 'settings']);
  const s2 = pushModalStack(s1, 'settings');
  assert.deepEqual(s2, ['root', 'settings']);
  const s3 = pushModalStack(s2, 'edit_full_name');
  assert.deepEqual(s3, ['root', 'settings', 'edit_full_name']);
  const popped1 = popModalStack(s3, 'root');
  assert.deepEqual(popped1, ['root', 'settings']);
  const poppedRoot = popModalStack(['root'], 'root');
  assert.deepEqual(poppedRoot, ['root']);
});

test('validateProfileField validates fullName, username, birthDate, phone, and email', () => {
  assert.equal(validateProfileField('fullName', 'Rəşad Məmmədov'), null);
  assert.ok(validateProfileField('fullName', 'A'));
  assert.equal(validateProfileField('username', 'rashad_m'), null);
  assert.ok(validateProfileField('username', 'a b'));
  assert.equal(validateProfileField('birthDate', '14.05.1996'), null);
  assert.ok(validateProfileField('birthDate', '1996-05-14'));
  assert.equal(validateProfileField('phone', '+994 50 512 44 80'), null);
  assert.ok(validateProfileField('phone', '12'));
  assert.equal(validateProfileField('email', 'rashad@example.az'), null);
  assert.ok(validateProfileField('email', 'bad-email'));
});
