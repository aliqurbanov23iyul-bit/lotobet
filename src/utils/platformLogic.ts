import { VIRTUAL_CURRENCY_CODE, VIRTUAL_CURRENCY_SYMBOL } from '../config/brand';
import {
  AdminUserRecord,
  GameCategory,
  GameRegistryItem,
  TransactionItem,
  TransactionType,
  WheelSegment,
} from '../types';

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: 'Daxil edilməyib', color: '#747B87' };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'Çox zəif',
    1: 'Zəif',
    2: 'Orta',
    3: 'Güclü',
    4: 'Əla',
  };
  const colors: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: '#EF4444',
    1: '#EF4444',
    2: '#F59E0B',
    3: '#087BFF',
    4: '#00B84F',
  };

  return { score: clamped, label: labels[clamped], color: colors[clamped] };
}

export interface RegistrationPayload {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  confirmAge18: boolean;
}

export function validateRegistrationInput(
  payload: RegistrationPayload
): Partial<Record<keyof RegistrationPayload, string>> {
  const errors: Partial<Record<keyof RegistrationPayload, string>> = {};
  const trimmedUsername = payload.username.trim();
  const trimmedEmail = payload.email.trim();

  if (!/^[a-zA-Z0-9_]{3,20}$/.test(trimmedUsername)) {
    errors.username = 'İstifadəçi adı 3–20 simvol (hərf, rəqəm, _) olmalıdır.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Düzgün e-mail ünvanı daxil edin.';
  }
  if (payload.password.length < 8) {
    errors.password = 'Şifrə ən azı 8 simvoldan ibarət olmalıdır.';
  }
  if (payload.password !== payload.confirmPassword) {
    errors.confirmPassword = 'Şifrələr uyğun gəlmir.';
  }
  if (!payload.acceptTerms) {
    errors.acceptTerms = 'İstifadə şərtləri və məxfilik siyasətini qəbul etməlisiniz.';
  }
  if (!payload.confirmAge18) {
    errors.confirmAge18 = '18 yaş tələbini təsdiqləməlisiniz.';
  }
  return errors;
}

export interface GameFilterOptions {
  query: string;
  category: GameCategory;
  provider: string;
  sortBy: 'popular' | 'newest' | 'az' | 'catalog';
  favoriteIds: string[];
  includeDisabled?: boolean;
}

export function filterAndSortGames(
  games: GameRegistryItem[],
  options: GameFilterOptions
): GameRegistryItem[] {
  const q = options.query.trim().toLowerCase();

  const filtered = games.filter((game) => {
    if (!options.includeDisabled && !game.enabled) return false;

    if (q) {
      const matchesQuery =
        game.title.toLowerCase().includes(q) ||
        game.provider.toLowerCase().includes(q) ||
        game.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchesQuery) return false;
    }

    if (options.category === GameCategory.FAVORITES) {
      if (!options.favoriteIds.includes(game.id)) return false;
    } else if (options.category === GameCategory.NEW) {
      if (!game.isNew) return false;
    } else if (options.category !== GameCategory.ALL) {
      if (game.category !== options.category) return false;
    }

    if (options.provider !== 'all' && game.provider !== options.provider) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'az') {
      return a.title.localeCompare(b.title, 'az');
    }
    if (options.sortBy === 'newest') {
      return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
    }
    if (options.sortBy === 'catalog') return 0;
    return Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular));
  });
}

export function selectWheelPrize(
  segments: WheelSegment[],
  randomRoll = Math.random()
): { segment: WheelSegment; index: number } {
  if (segments.length === 0) {
    throw new Error('Şans çarxı bölmələri boş ola bilməz.');
  }
  const totalProbability = segments.reduce((acc, item) => acc + item.probability, 0);
  const clampedRoll = Math.max(0, Math.min(0.999999, randomRoll)) * totalProbability;

  let cumulative = 0;
  for (let i = 0; i < segments.length; i += 1) {
    cumulative += segments[i].probability;
    if (clampedRoll < cumulative) {
      return { segment: segments[i], index: i };
    }
  }
  return { segment: segments[segments.length - 1], index: segments.length - 1 };
}

export function calculateWheelTargetAngle(
  currentRotation: number,
  segmentIndex: number,
  totalSegments: number,
  fullSpins = 5
): number {
  const sliceDeg = 360 / totalSegments;
  // Top pointer is at 0deg (12 o'clock). Segment i center starts at i * sliceDeg + sliceDeg / 2.
  const segmentCenter = segmentIndex * sliceDeg + sliceDeg / 2;
  const desiredRemainder = (360 - (segmentCenter % 360)) % 360;
  const currentRemainder = ((currentRotation % 360) + 360) % 360;
  let delta = desiredRemainder - currentRemainder;
  if (delta <= 0) delta += 360;
  return currentRotation + fullSpins * 360 + delta;
}

export type TransactionSegmentFilter = 'all' | 'balance' | 'bonuses';

export function filterTransactions(
  items: TransactionItem[],
  segment: TransactionSegmentFilter,
  dateFilter: string
): TransactionItem[] {
  return items.filter((item) => {
    if (segment === 'balance') {
      if (
        item.type !== TransactionType.BALANCE_ADJUSTMENT &&
        item.type !== TransactionType.WHEEL_REWARD
      ) {
        return false;
      }
    } else if (segment === 'bonuses') {
      if (
        item.type !== TransactionType.BONUS_REWARD &&
        item.type !== TransactionType.PROMO_CODE
      ) {
        return false;
      }
    }
    if (dateFilter.trim()) {
      const normalized = dateFilter.trim();
      if (!item.date.includes(normalized)) return false;
    }
    return true;
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; totalPages: number; safePage: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    totalPages,
    safePage,
  };
}

export function searchAdminUsers(users: AdminUserRecord[], query: string): AdminUserRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return users;
  return users.filter(
    (u) =>
      u.publicId.includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
  );
}

export interface BonusCodeValidationResult {
  valid: boolean;
  rewardAmount: number;
  rewardSpins: number;
  message: string;
}

export function validateBonusCode(rawCode: string): BonusCodeValidationResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      rewardAmount: 0,
      rewardSpins: 0,
      message: 'Bonus kodunu daxil edin.',
    };
  }
  const demoCodes: Record<string, { amount: number; spins: number; msg: string }> = {
    DEMO100: { amount: 100, spins: 0, msg: '100.00 ₼ bonus əlavə edildi.' },
    WELCOME500: { amount: 500, spins: 0, msg: '500.00 ₼ məbləğində xoş gəlmisiniz bonusu aktivləşdirildi.' },
    FREESPIN10: { amount: 0, spins: 10, msg: '10 pulsuz fırlatma hesabınıza əlavə edildi.' },
  };

  const match = demoCodes[code];
  if (!match) {
    return {
      valid: false,
      rewardAmount: 0,
      rewardSpins: 0,
      message: 'Bonus kodu tapılmadı və ya müddəti bitib.',
    };
  }
  return {
    valid: true,
    rewardAmount: match.amount,
    rewardSpins: match.spins,
    message: match.msg,
  };
}

export function formatVirtualAmount(amount: number, currency = VIRTUAL_CURRENCY_CODE): string {
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === 'FS') return formatted.split('.')[0] + ' fırlatma';
  const label = currency === VIRTUAL_CURRENCY_CODE ? VIRTUAL_CURRENCY_SYMBOL : currency;
  return formatted + ' ' + label;
}

export function pushModalStack<T>(stack: T[], next: T): T[] {
  if (stack.length > 0 && stack[stack.length - 1] === next) {
    return stack;
  }
  return [...stack, next];
}

export function popModalStack<T>(stack: T[], fallback: T): T[] {
  if (stack.length <= 1) {
    return [fallback];
  }
  return stack.slice(0, -1);
}

export type EditableProfileField =
  | 'fullName'
  | 'username'
  | 'birthDate'
  | 'phone'
  | 'email';

export function validateProfileField(
  field: EditableProfileField,
  rawValue: string
): string | null {
  const value = rawValue.trim();
  switch (field) {
    case 'fullName':
      if (value.length < 2 || value.length > 60) {
        return 'Ad və soyad 2–60 simvol arasında olmalıdır.';
      }
      return null;
    case 'username':
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(value)) {
        return 'İstifadəçi adı 3–20 simvol (hərf, rəqəm, _) olmalıdır.';
      }
      return null;
    case 'birthDate':
      if (!/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
        return 'Doğum tarixini GG.AA.İİİİ formatında daxil edin (məs: 14.05.1996).';
      }
      return null;
    case 'phone':
      if (!/^\+?[0-9\s()-]{7,20}$/.test(value)) {
        return 'Düzgün telefon nömrəsi daxil edin.';
      }
      return null;
    case 'email':
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Düzgün e-poçt ünvanı daxil edin.';
      }
      return null;
  }
}
