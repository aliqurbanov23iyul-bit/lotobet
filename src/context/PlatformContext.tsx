import { formatVirtualAmount } from '../utils/platformLogic';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BrandConfig, DEFAULT_BRAND_CONFIG, VIRTUAL_CURRENCY_CODE } from '../config/brand';
import { INITIAL_BANNERS } from '../config/banners';
import { INITIAL_GAME_REGISTRY } from '../config/gameRegistry';
import { fetchProviderCatalog } from '../services/bigbang';
import { authModeForPath, platformRequest, type AccountSession, type AuthMode, type HomeSection, type SitePreferences } from '../services/platform';
import {
  INITIAL_ADMIN_USERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BONUSES,
  INITIAL_PROMOTIONS,
  INITIAL_SESSIONS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_USER,
} from '../config/seedData';
import { TRANSLATIONS, TranslationStrings } from '../i18n/translations';
import {
  AdminUserRecord,
  AuditLogRecord,
  BannerItem,
  BonusItem,
  BonusStatus,
  GameRegistryItem,
  LanguageCode,
  NotificationItem,
  PromotionItem,
  SupportCategory,
  SupportTicket,
  SystemScreenState,
  ToastMessage,
  TransactionItem,
  TransactionStatus,
  TransactionType,
  UserProfile,
  UserSessionInfo,
} from '../types';

export type HistoryModalTab = 'all' | 'balance' | 'bonuses';

const LANG_STORAGE_KEY = 'lotobet_lang';

function emptyUser(language: LanguageCode): UserProfile {
  return { ...INITIAL_USER, language, publicId: '', fullName: '', username: '', email: '', phone: '', birthDate: '',
    emailVerified: false, avatarUrl: '', role: 'player', vipTier: 'bronze', virtualBalance: 0, bonusBalance: 0, demoFreeSpins: 0 };
}

function getInitialLanguage(): LanguageCode {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'az' || stored === 'en' || stored === 'tr' || stored === 'ru') {
      return stored;
    }
  }
  return INITIAL_USER.language;
}

interface PlatformContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  authMode: AuthMode | null;
  setAuthMode: (mode: AuthMode | null) => void;
  brandConfig: BrandConfig;
  updateBrandConfig: (patch: Partial<BrandConfig>) => void;
  user: UserProfile;
  isAuthenticated: boolean;
  systemState: SystemScreenState;
  setSystemState: (state: SystemScreenState) => void;
  account: AccountSession | null;
  authReady: boolean;
  setAccount: (account: AccountSession | null) => void;
  logout: () => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationStrings;

  // Catalog
  games: GameRegistryItem[];
  catalogStatus: 'loading' | 'ready' | 'unavailable';
  homeSections: HomeSection[];
  catalogTitle: string;
  toggleGameEnabled: (gameId: string) => void;
  favoriteIds: string[];
  toggleFavorite: (gameId: string) => void;
  recentlyPlayedIds: string[];
  recordRecentlyPlayed: (gameId: string) => void;
  selectedGame: GameRegistryItem | null;
  setSelectedGame: (game: GameRegistryItem | null) => void;

  // Banners & Promos
  banners: BannerItem[];
  upsertBanner: (banner: BannerItem) => void;
  toggleBannerActive: (bannerId: string) => void;
  promotions: PromotionItem[];

  // Wallet, Bonuses & Transactions
  transactions: TransactionItem[];
  addDemoTransaction: (
    tx: Omit<TransactionItem, 'id' | 'date' | 'time' | 'referenceCode' | 'isDemo'>
  ) => void;
  bonuses: BonusItem[];
  activateBonus: (bonusId: string) => void;
  adjustDemoBalance: (delta: number, label: string, isBonus?: boolean) => void;
  addDemoSpins: (count: number, label: string) => void;

  // Notifications & Support
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  unreadCount: number;
  tickets: SupportTicket[];
  sendSupportMessage: (category: SupportCategory, text: string, attachmentName?: string) => void;

  // Sessions & Admin
  sessions: UserSessionInfo[];
  terminateSession: (sessionId: string) => void;
  adminUsers: AdminUserRecord[];
  updateAdminUserBalance: (publicId: string, newBalance: number) => void;
  auditLogs: AuditLogRecord[];
  addAuditLog: (action: string, target: string, severity?: 'info' | 'warning') => void;

  // UI Overlays & Layout
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (v: boolean) => void;
  profileModalOpen: boolean;
  setProfileModalOpen: (v: boolean) => void;
  historyModalOpen: boolean;
  setHistoryModalOpen: (v: boolean) => void;
  historyInitialTab: HistoryModalTab;
  openHistoryModal: (tab?: HistoryModalTab) => void;
  walletModalOpen: boolean;
  setWalletModalOpen: (v: boolean) => void;
  bonusCodeModalOpen: boolean;
  setBonusCodeModalOpen: (v: boolean) => void;
  supportDrawerOpen: boolean;
  setSupportDrawerOpen: (v: boolean) => void;
  supportChoiceModalOpen: boolean;
  setSupportChoiceModalOpen: (v: boolean) => void;
  languageModalOpen: boolean;
  setLanguageModalOpen: (v: boolean) => void;

  // Toasts & Copy
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  copyPublicId: (idToCopy?: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      return authModeForPath(path) ? '/' : path || '/';
    }
    return '/';
  });
  const [authMode, setAuthMode] = useState<AuthMode | null>(() => authModeForPath(window.location.pathname) ?? null);

  const [brandConfig, setBrandConfig] = useState<BrandConfig>(DEFAULT_BRAND_CONFIG);
  const [user, setUser] = useState<UserProfile>(() => emptyUser(getInitialLanguage()));
  const [account, setAccountState] = useState<AccountSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const isAuthenticated = account !== null;
  const [systemState, setSystemState] = useState<SystemScreenState>('ready');

  const [games, setGames] = useState<GameRegistryItem[]>(INITIAL_GAME_REGISTRY);
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  const [homeSections, setHomeSections] = useState<HomeSection[]>([]);
  const [catalogTitle, setCatalogTitle] = useState('');
  const catalogQuery = currentPath === '/' || currentPath === '/profile' ? '?scope=home'
    : currentPath === '/games/rivocode' ? '?source=rivocode'
    : currentPath.startsWith('/games/section/') ? '?section=' + encodeURIComponent(currentPath.slice('/games/section/'.length))
    : currentPath.startsWith('/game/bigbang-') ? '?game=' + encodeURIComponent(currentPath.slice('/game/bigbang-'.length))
    : currentPath.startsWith('/game/csa-') ? '?game=' + encodeURIComponent(currentPath.slice('/game/'.length))
    : currentPath.startsWith('/game/rivo-') ? '?game=' + encodeURIComponent(currentPath.slice('/game/'.length))
    : currentPath.startsWith('/game/original-') ? '?game=' + encodeURIComponent(currentPath.slice('/game/'.length))
    : currentPath === '/games' || currentPath.startsWith('/games/') || currentPath === '/favorites' || currentPath === '/recently-played' ? '' : null;

  useEffect(() => {
    if (catalogQuery === null) return;
    const request = new AbortController();
    const load = () => fetchProviderCatalog(request.signal, catalogQuery).then(result => {
      if (request.signal.aborted) return;
      setGames([...INITIAL_GAME_REGISTRY, ...result.games]);
      setHomeSections(result.sections);
      setCatalogTitle(result.title);
      setCatalogStatus('ready');
    }).catch(() => {
      if (request.signal.aborted) return;
      setGames(INITIAL_GAME_REGISTRY);
      setHomeSections([]);
      setCatalogTitle('');
      setCatalogStatus('unavailable');
    });
    setCatalogStatus('loading');
    void load();
    const interval = catalogQuery === '?scope=home' ? window.setInterval(load, 60_000) : undefined;
    return () => {
      request.abort();
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [catalogQuery]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>([]);
  const [selectedGame, setSelectedGame] = useState<GameRegistryItem | null>(null);

  const [banners, setBanners] = useState<BannerItem[]>(INITIAL_BANNERS);
  const [promotions] = useState<PromotionItem[]>(INITIAL_PROMOTIONS);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [bonuses, setBonuses] = useState<BonusItem[]>(INITIAL_BONUSES);
  const [bonusesEnabled, setBonusesEnabled] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    platformRequest<Partial<SitePreferences>>('/api/games/catalog?scope=site', 'GET', undefined, controller.signal)
      .then(site => {
        if (controller.signal.aborted) return;
        if (site.banners) setBanners(site.banners);
        if (site.brandName) setBrandConfig(current => ({ ...current, brandName: site.brandName! }));
        setBonusesEnabled(site.bonusesEnabled !== false);
      }).catch(() => {});
    return () => controller.abort();
  }, [currentPath]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>(import.meta.env.DEV ? INITIAL_SUPPORT_TICKETS : []);
  const [sessions, setSessions] = useState<UserSessionInfo[]>(import.meta.env.DEV ? INITIAL_SESSIONS : []);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>(import.meta.env.DEV ? INITIAL_ADMIN_USERS : []);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(import.meta.env.DEV ? INITIAL_AUDIT_LOGS : []);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyInitialTab, setHistoryInitialTab] = useState<HistoryModalTab>('all');
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [bonusCodeModalOpen, setBonusCodeModalOpen] = useState(false);
  const [supportDrawerOpen, setSupportDrawerOpen] = useState(false);
  const [supportChoiceModalOpen, setSupportChoiceModalOpen] = useState(false);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const t = useMemo(() => TRANSLATIONS[user.language] || TRANSLATIONS.az, [user.language]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = user.language;
    }
  }, [user.language]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3000);
  }, []);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setUser((prev) => ({ ...prev, language: lang }));
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LANG_STORAGE_KEY, lang);
      }
      showToast(TRANSLATIONS[lang].languageModal.selectedToast, 'info');
    },
    [showToast]
  );

  const navigate = useCallback((path: string) => {
    setMobileSidebarOpen(false);
    const auth = authModeForPath(path);
    if (auth && window.location.pathname !== '/admin') {
      setAuthMode(auth);
      return;
    }
    if (auth) {
      setAuthMode(auth);
      path = '/';
    } else {
      setAuthMode(null);
    }
    setCurrentPath(path);
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      const mainArea = document.getElementById('main-scroll-area');
      if (mainArea) {
        mainArea.scrollTo({ top: 0, behavior: 'smooth' });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const auth = authModeForPath(path);
      setAuthMode(auth ?? null);
      setCurrentPath(auth ? '/' : path || '/');
    };
    const handleOffline = () => setSystemState('offline');
    const handleOnline = () => setSystemState('ready');

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const copyPublicId = useCallback(
    (idToCopy?: string) => {
      const value = idToCopy || user.publicId;
      if (!navigator.clipboard) {
        showToast('ID kopyalana bilmədi', 'error');
        return;
      }
      navigator.clipboard.writeText(value).then(
        () => showToast(t.common.idCopied, 'success'),
        () => showToast('ID kopyalana bilmədi', 'error'),
      );
    },
    [user.publicId, showToast, t.common.idCopied]
  );

  const addAuditLog = useCallback(
    (action: string, target: string, severity: 'info' | 'warning' = 'info') => {
      const now = new Date();
      const timestamp = `${now.toLocaleDateString('az-AZ')} ${now.toTimeString().slice(0, 5)}`;
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}`,
          actor: `Admin (ID ${user.publicId})`,
          action,
          target,
          timestamp,
          severity,
        },
        ...prev,
      ]);
    },
    [user.publicId]
  );

  const addDemoTransaction = useCallback(
    (tx: Omit<TransactionItem, 'id' | 'date' | 'time' | 'referenceCode' | 'isDemo'>) => {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      const hh = String(now.getHours()).padStart(2, '0');
      const min = String(now.getMinutes()).padStart(2, '0');

      const entry: TransactionItem = {
        ...tx,
        id: 'tx-' + now.getTime() + '-' + crypto.getRandomValues(new Uint32Array(1))[0],
        date: `${dd}.${mm}.${yyyy}`,
        time: `${hh}:${min}`,
        referenceCode: `DM-${Math.floor(100000 + Math.random() * 900000)}`,
        isDemo: true,
      };
      setTransactions((prev) => [entry, ...prev]);
    },
    []
  );

  const adjustDemoBalance = useCallback(
    (delta: number, label: string, isBonus = false) => {
      setUser((prev) => ({
        ...prev,
        virtualBalance: isBonus ? prev.virtualBalance : Math.max(0, prev.virtualBalance + delta),
        bonusBalance: isBonus ? Math.max(0, prev.bonusBalance + delta) : prev.bonusBalance,
      }));
      addDemoTransaction({
        type: isBonus ? TransactionType.BONUS_REWARD : TransactionType.WHEEL_REWARD,
        title: label,
        amount: delta,
        currency: VIRTUAL_CURRENCY_CODE,
        status: TransactionStatus.SUCCESS,
        note: 'Virtual balans yeniləndi.',
      });
    },
    [addDemoTransaction]
  );

  const addDemoSpins = useCallback(
    (count: number, label: string) => {
      setUser((prev) => ({ ...prev, demoFreeSpins: prev.demoFreeSpins + count }));
      addDemoTransaction({
        type: TransactionType.BONUS_REWARD,
        title: label,
        amount: count,
        currency: 'FS',
        status: TransactionStatus.SUCCESS,
        note: 'Pulsuz fırlatmalar əlavə edildi.',
      });
    },
    [addDemoTransaction]
  );

  const setAccount = useCallback((next: AccountSession | null) => {
    setAccountState(next);
    setUser(previous => next ? {
      ...previous,
      publicId: next.publicId,
      username: next.username,
      email: next.email,
      emailVerified: next.emailVerified ?? true,
      role: next.role,
      virtualBalance: next.virtualBalance,
      bonusBalance: next.bonusBalance,
      demoFreeSpins: next.freeSpins,
    } : emptyUser(previous.language));
    setTransactions(next?.wheelHistory.map(entry => {
      const date = new Date(entry.created_at);
      return {
        id: entry.request_id, referenceCode: entry.request_id, type: TransactionType.WHEEL_REWARD, status: TransactionStatus.SUCCESS,
        title: 'Şans çarxı', amount: entry.amount_cents / 100, currency: VIRTUAL_CURRENCY_CODE,
        date: date.toLocaleDateString('az-AZ'), time: date.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' }),
        note: 'Virtual mükafat', isDemo: true,
      };
    }) ?? []);
  }, []);

  useEffect(() => {
    const request = new AbortController();
    platformRequest<{ user: AccountSession }>('/api/auth/session', 'GET', undefined, request.signal).then(result => {
      if (!request.signal.aborted) setAccount(result.user);
    }).catch(() => {}).finally(() => { if (!request.signal.aborted) setAuthReady(true); });
    return () => request.abort();
  }, [setAccount]);

  const logout = useCallback(async () => {
    try {
      await platformRequest('/api/auth/session', 'POST', { action: 'logout' });
      setProfileModalOpen(false);
      setWalletModalOpen(false);
      setHistoryModalOpen(false);
      setFavoriteIds([]);
      setRecentlyPlayedIds([]);
      setAccount(null);
      showToast('Hesabdan çıxış edildi', 'info');
      navigate('/login');
    } catch {
      showToast('Çıxış alınmadı. Bir az sonra yenidən yoxla.', 'error');
    }
  }, [navigate, setAccount, showToast]);

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateBrandConfig = useCallback((patch: Partial<BrandConfig>) => {
    setBrandConfig((prev) => ({
      ...prev,
      ...patch,
      featureFlags: patch.featureFlags
        ? { ...prev.featureFlags, ...patch.featureFlags }
        : prev.featureFlags,
      socialLinks: patch.socialLinks
        ? { ...prev.socialLinks, ...patch.socialLinks }
        : prev.socialLinks,
      supportContact: patch.supportContact
        ? { ...prev.supportContact, ...patch.supportContact }
        : prev.supportContact,
    }));
  }, []);

  const toggleGameEnabled = useCallback(
    (gameId: string) => {
      setGames((prev) =>
        prev.map((g) => (g.id === gameId ? { ...g, enabled: !g.enabled } : g))
      );
      addAuditLog('Oyun kataloq statusu dəyişdirildi', gameId);
      showToast('Oyun statusu yeniləndi', 'info');
    },
    [addAuditLog, showToast]
  );

  const toggleFavorite = useCallback(
    (gameId: string) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(gameId);
        showToast(
          exists ? 'Seçilmişlərdən çıxarıldı' : 'Seçilmişlərə əlavə edildi',
          'info'
        );
        return exists ? prev.filter((id) => id !== gameId) : [gameId, ...prev];
      });
    },
    [showToast]
  );

  const recordRecentlyPlayed = useCallback((gameId: string) => {
    setRecentlyPlayedIds((prev) => [gameId, ...prev.filter((id) => id !== gameId)].slice(0, 10));
  }, []);

  const upsertBanner = useCallback(
    (banner: BannerItem) => {
      setBanners((prev) => {
        const exists = prev.some((b) => b.id === banner.id);
        return exists ? prev.map((b) => (b.id === banner.id ? banner : b)) : [...prev, banner];
      });
      addAuditLog('Banner yeniləndi', banner.title);
      showToast('Banner yadda saxlanıldı', 'success');
    },
    [addAuditLog, showToast]
  );

  const toggleBannerActive = useCallback(
    (bannerId: string) => {
      setBanners((prev) =>
        prev.map((b) => (b.id === bannerId ? { ...b, active: !b.active } : b))
      );
      addAuditLog('Banner aktivliyi dəyişdirildi', bannerId);
    },
    [addAuditLog]
  );

  const activateBonus = useCallback(
    (bonusId: string) => {
      if (!bonusesEnabled) return;
      const target = bonuses.find((b) => b.id === bonusId);
      if (!target || target.status !== BonusStatus.AVAILABLE) return;

      setBonuses((prev) =>
        prev.map((b) => (b.id === bonusId ? { ...b, status: BonusStatus.ACTIVE } : b))
      );

      if (target.amountValue) {
        adjustDemoBalance(target.amountValue, `${target.title}`, true);
      }
      showToast('Virtual bonus aktivləşdirildi', 'success');
    },
    [adjustDemoBalance, bonuses, bonusesEnabled, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('Bütün bildirişlər oxunmuş kimi işarələndi', 'info');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const sendSupportMessage = useCallback(
    (category: SupportCategory, text: string, attachmentName?: string) => {
      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 5);
      const newMsg = {
        id: `msg-${Date.now()}`,
        sender: 'user' as const,
        text,
        timestamp: timeStr,
        attachmentName,
      };
      setTickets((prev) => {
        if (prev.length === 0) {
          return [
            {
              id: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
              userId8: user.publicId,
              category,
              status: 'Açıq',
              createdAt: `${now.toLocaleDateString('az-AZ')} ${timeStr}`,
              messages: [newMsg],
            },
          ];
        }
        const [first, ...rest] = prev;
        return [
          {
            ...first,
            category,
            status: 'Baxılır',
            messages: [...first.messages, newMsg],
          },
          ...rest,
        ];
      });
      showToast('Müraciətiniz dəstək bölməsinə göndərildi', 'success');
    },
    [showToast, user.publicId]
  );

  const terminateSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      showToast('Sessiya sonlandırıldı', 'info');
    },
    [showToast]
  );

  const updateAdminUserBalance = useCallback(
    (publicId: string, newBalance: number) => {
      setAdminUsers((prev) =>
        prev.map((u) => (u.publicId === publicId ? { ...u, virtualBalance: newBalance } : u))
      );
      if (publicId === user.publicId) {
        setUser((prev) => ({ ...prev, virtualBalance: newBalance }));
      }
      addAuditLog('Virtual balans yeniləndi', `ID ${publicId} -> ${formatVirtualAmount(newBalance)}`);
      showToast('Virtual balans yeniləndi', 'success');
    },
    [addAuditLog, showToast, user.publicId]
  );

  const openHistoryModal = useCallback((tab: HistoryModalTab = 'all') => {
    setHistoryInitialTab(tab);
    setHistoryModalOpen(true);
  }, []);

  return (
    <PlatformContext.Provider
      value={{
        currentPath,
        navigate,
        brandConfig,
        updateBrandConfig,
        user,
        isAuthenticated,
        systemState,
        setSystemState,
        account,
        authReady,
        setAccount,
        logout,
        authMode,
        setAuthMode,
        updateUser,
        setLanguage,
        t,
        games,
        catalogStatus,
        homeSections,
        catalogTitle,
        toggleGameEnabled,
        favoriteIds,
        toggleFavorite,
        recentlyPlayedIds,
        recordRecentlyPlayed,
        selectedGame,
        setSelectedGame,
        banners,
        upsertBanner,
        toggleBannerActive,
        promotions,
        transactions,
        addDemoTransaction,
        bonuses: bonusesEnabled ? bonuses : [],
        activateBonus,
        adjustDemoBalance,
        addDemoSpins,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        unreadCount,
        tickets,
        sendSupportMessage,
        sessions,
        terminateSession,
        adminUsers,
        updateAdminUserBalance,
        auditLogs,
        addAuditLog,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        profileModalOpen,
        setProfileModalOpen,
        historyModalOpen,
        setHistoryModalOpen,
        historyInitialTab,
        openHistoryModal,
        walletModalOpen,
        setWalletModalOpen,
        bonusCodeModalOpen,
        setBonusCodeModalOpen,
        supportDrawerOpen,
        setSupportDrawerOpen,
        supportChoiceModalOpen,
        setSupportChoiceModalOpen,
        languageModalOpen,
        setLanguageModalOpen,
        toasts,
        showToast,
        copyPublicId,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within PlatformProvider');
  }
  return ctx;
}
