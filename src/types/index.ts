export enum AppRoute {
  HOME = '/',
  LOGIN = '/login',
  REGISTER = '/register',
  FORGOT_PASSWORD = '/forgot-password',
  RESET_PASSWORD = '/reset-password',
  VERIFY_EMAIL = '/verify-email',
  GAMES = '/games',
  GAMES_CATEGORY = '/games/[category]',
  GAME_LAUNCH = '/game/[slug]',
  FAVORITES = '/favorites',
  RECENTLY_PLAYED = '/recently-played',
  BONUSES = '/bonuses',
  PROMOTIONS = '/promotions',
  FREE_MONEY = '/free-money',
  VIP = '/vip',
  PROFILE = '/profile',
  SETTINGS = '/settings',
  SUPPORT = '/support',
  NOTIFICATIONS = '/notifications',
  ABOUT = '/about',
  FAQ = '/faq',
  TERMS = '/terms',
  PRIVACY = '/privacy',
  RESPONSIBLE_GAMING = '/responsible-gaming',
  ADMIN = '/admin',
}

export type LanguageCode = 'az' | 'en' | 'tr' | 'ru';

export enum GameCategory {
  ALL = 'all',
  SLOTS = 'slots',
  CLASSIC = 'classic',
  MINI = 'mini',
  NEW = 'new',
  FAVORITES = 'favorites',
}

export enum GameLaunchType {
  IFRAME = 'iframe',
  MODULE = 'module',
  EXTERNAL_SANDBOX = 'external_sandbox',
}

export type GameVisualTheme =
  | 'egypt'
  | 'greek'
  | 'fruits'
  | 'fishing'
  | 'wild_west'
  | 'diamonds'
  | 'classic_777'
  | 'fantasy'
  | 'treasures'
  | 'space';

export interface GameRegistryItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Exclude<GameCategory, GameCategory.ALL | GameCategory.FAVORITES>;
  tags: string[];
  provider: string;
  coverImage?: string;
  visualTheme: GameVisualTheme;
  mobileSupported: boolean;
  desktopSupported: boolean;
  launchType: GameLaunchType;
  launchUrl: string | null;
  providerGameId?: number | string;
  sandboxUnavailable?: boolean;
  enabled: boolean;
  isPopular?: boolean;
  isNew?: boolean;
}

export enum TransactionType {
  BALANCE_ADJUSTMENT = 'balance_adjustment',
  BONUS_REWARD = 'bonus_reward',
  WHEEL_REWARD = 'wheel_reward',
  PROMO_CODE = 'promo_code',
}

export enum TransactionStatus {
  SUCCESS = 'success',
  PENDING = 'pending',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export interface TransactionItem {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  currency: string;
  date: string;
  time: string;
  status: TransactionStatus;
  referenceCode: string;
  note: string;
  isDemo: true;
}

export enum BonusStatus {
  AVAILABLE = 'available',
  ACTIVE = 'active',
  USED = 'used',
  EXPIRED = 'expired',
}

export interface BonusItem {
  id: string;
  title: string;
  description: string;
  terms: string;
  status: BonusStatus;
  validUntil: string;
  rewardLabel: string;
  visualVariant: 'gift' | 'chips' | 'blue' | 'ticket' | 'spins' | 'coins';
  image: string;
  amountValue?: number;
}

export interface PromotionItem {
  id: string;
  title: string;
  shortDescription: string;
  fullDetails: string;
  image: string;
  startDate: string;
  endDate: string;
  active: boolean;
  categoryLabel: string;
}

export enum NotificationCategory {
  SYSTEM = 'system',
  SECURITY = 'security',
  BONUSES = 'bonuses',
  NEW_GAMES = 'new_games',
  SUPPORT = 'support',
}

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface SupportMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  attachmentName?: string;
}

export enum SupportCategory {
  ACCOUNT_ACCESS = 'Hesaba giriş',
  TECHNICAL = 'Texniki problem',
  BONUSES = 'Bonuslar',
  GAME_ISSUE = 'Oyun problemi',
  OTHER = 'Digər',
}

export interface SupportTicket {
  id: string;
  userId8: string;
  category: SupportCategory;
  status: 'Açıq' | 'Baxılır' | 'Cavablandırıldı' | 'Bağlandı';
  createdAt: string;
  messages: SupportMessage[];
}

export interface BannerItem {
  id: string;
  slot: 'hero' | 'side_top' | 'side_bottom';
  title: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  buttonText: string;
  targetRoute: string;
  order: number;
  active: boolean;
}

export interface WheelSegment {
  id: string;
  label: string;
  category: 'virtual_coin' | 'demo_spins' | 'virtual_bonus' | 'other_virtual';
  value: number;
  probability: number; // percentage 0-100, sum = 100
  color: string;
}

export interface VipTier {
  id: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  name: string;
  accentColor: string;
  surfaceTint: string;
  thresholdLabel: string;
  image: string;
  perks: string[];
}

export interface UserSessionInfo {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export type CountryCode = 'AZ' | 'TR' | 'RU' | 'GB';

export type ProfileModalView =
  | 'root'
  | 'demo_deposit'
  | 'demo_withdraw'
  | 'bonuses_overview'
  | 'bonus_codes'
  | 'vip_overview'
  | 'history'
  | 'history_detail'
  | 'settings'
  | 'security'
  | 'support'
  | 'support_chat'
  | 'language'
  | 'edit_full_name'
  | 'edit_username'
  | 'edit_birth_date'
  | 'edit_country'
  | 'edit_phone'
  | 'edit_email'
  | 'edit_password'
  | 'two_factor'
  | 'sessions'
  | 'notifications'
  | 'privacy';

export interface UserProfile {
  publicId: string; // 8-digit non-auth ID e.g. "58392047"
  fullName: string;
  username: string;
  birthDate: string;
  countryCode: CountryCode;
  phone: string;
  phoneVerified: boolean;
  email: string;
  emailVerified: boolean;
  avatarUrl: string;
  role: 'player' | 'admin';
  vipTier: VipTier['id'];
  virtualBalance: number;
  bonusBalance: number;
  demoFreeSpins: number;
  currency: string;
  language: LanguageCode;
  twoFactorEnabled: boolean;
  notificationPrefs: {
    system: boolean;
    security: boolean;
    bonuses: boolean;
    newGames: boolean;
  };
  privacyPrefs: {
    hideOnlineStatus: boolean;
    analyticsConsent: boolean;
  };
}

export interface AdminUserRecord {
  publicId: string;
  username: string;
  email: string;
  registeredAt: string;
  status: 'Aktiv' | 'Məhdudlaşdırılıb' | 'Təsdiq gözləyir';
  virtualBalance: number;
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  severity: 'info' | 'warning';
}

export type SystemScreenState = 'ready' | 'offline' | 'unauthorized' | 'session_expired';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'info' | 'success' | 'error' | 'warning';
}
