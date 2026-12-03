import { LanguageCode } from '../types';

export interface LanguageOptionMeta {
  code: LanguageCode;
  nativeName: string;
  shortLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOptionMeta[] = [
  { code: 'az', nativeName: 'Azərbaycan', shortLabel: 'AZ' },
  { code: 'en', nativeName: 'English', shortLabel: 'EN' },
  { code: 'tr', nativeName: 'Türkçe', shortLabel: 'TR' },
  { code: 'ru', nativeName: 'Русский', shortLabel: 'RU' },
];

export interface TranslationStrings {
  nav: {
    home: string;
    games: string;
    freeMoney: string;
    bonuses: string;
    promotions: string;
    vip: string;
    favorites: string;
    recentlyPlayed: string;
    allGames: string;
    slots: string;
    classic: string;
    mini: string;
    popular: string;
    newGames: string;
    settings: string;
    support: string;
    notifications: string;
    about: string;
    faq: string;
    terms: string;
    privacy: string;
    responsibleGaming: string;
    profile: string;
  };
  sidebar: {
    catalogGroup: string;
    rewardsGroup: string;
    supportLine: string;
    signIn: string;
    signInShort: string;
    collapse: string;
    expand: string;
    languageLabel: string;
    socialUnconfigured: string;
  };
  header: {

    balance: string;
    login: string;
    register: string;
    notifications: string;
    markAllRead: string;
    noNotifications: string;
    viewAllNotifications: string;
    openMenu: string;
    openProfile: string;
  };
  languageModal: {
    title: string;
    selectedToast: string;
  };
  home: {
    heroBadge: string;
    catalogSectionTitle: string;
    catalogSectionSubtitle: string;
    viewCatalogBtn: string;
    emptyGamesTitle: string;
    emptyGamesDesc: string;
    quickCategoriesTitle: string;
  };
  liveSupport: {
    title: string;
    description: string;
    cta: string;
    modalTitle: string;
    modalSubtitle: string;
    siteChatTitle: string;
    siteChatDesc: string;
    whatsappTitle: string;
    whatsappDesc: string;
    whatsappUnconfigured: string;
  };
  bonuses: {
    title: string;
    subtitle: string;
    enterCode: string;
    tabAvailable: string;
    tabActive: string;
    tabUsed: string;
    tabExpired: string;
    emptyTitle: string;
    emptyDesc: string;
    activateDemo: string;
    viewTerms: string;
    untilPrefix: string;
    rewardLabel: string;
    deadlineLabel: string;
    close: string;
    statusAvailable: string;
    statusActive: string;
    statusUsed: string;
    statusExpired: string;
  };
  vip: {
    title: string;
    subtitle: string;
    currentTier: string;
    currentBadge: string;
    heroHeadline: string;
    heroDescription: string;
  };
  freeMoney: {
    title: string;
    subtitle: string;
    spinBtn: string;
    spinningBtn: string;
    spinShort: string;
    oddsTitle: string;
    oddsSubtitle: string;
    disclaimer: string;
    modalTitle: string;
    wonLabel: string;
    wonDesc: string;
    continueBtn: string;
  };
  promotions: {
    title: string;
    subtitle: string;
    activeTab: string;
    archiveTab: string;
    emptyActive: string;
    emptyArchive: string;
    emptyDesc: string;
    detailsBtn: string;
    periodLabel: string;
    closeBtn: string;
  };
  gamesPage: {
    allTitle: string;
    popularTitle: string;
    recentTitle: string;
    favoritesTitle: string;
    subtitlePrefix: string;
    searchPlaceholder: string;
    allModules: string;
    sortPopular: string;
    sortNewest: string;
    sortAZ: string;
    catAll: string;
    catSlots: string;
    catClassic: string;
    catMini: string;
    catNew: string;
    catFavs: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilters: string;
  };
  footer: {
    platformCol: string;
    infoCol: string;
    communityCol: string;
    tagline: string;
    copyright: string;

  };
  common: {
    close: string;
    save: string;
    cancel: string;
    backHome: string;
    idCopied: string;
  };
  banners: {
    heroTitle: string;
    heroDesc: string;
    heroBtn: string;
    sideTopTitle: string;
    sideTopDesc: string;
    sideTopBtn: string;
    sideBottomTitle: string;
    sideBottomDesc: string;
    sideBottomBtn: string;
  };
  profileModal: {
    title: string;
    back: string;
    accountLabel: string;
    depositBtn: string;
    withdrawBtn: string;
    demoNoteShort: string;
    demoDepositTitle: string;
    demoDepositDesc: string;
    demoWithdrawTitle: string;
    demoWithdrawDesc: string;
    openFreeMoney: string;
    menuBonuses: string;
    menuBonusesSub: string;
    menuBonusCodes: string;
    menuBonusCodesSub: string;
    menuVip: string;
    menuVipSub: string;
    menuHistory: string;
    menuHistorySub: string;
    menuSettings: string;
    menuSettingsSub: string;
    menuSecurity: string;
    menuSecuritySub: string;
    menuSupport: string;
    menuSupportSub: string;
    logout: string;
    groupMainInfo: string;
    groupContactInfo: string;
    groupSecurity: string;
    groupOther: string;
    fieldFullName: string;
    fieldUsername: string;
    fieldBirthDate: string;
    fieldCountry: string;
    fieldPhone: string;
    fieldEmail: string;
    fieldPassword: string;
    field2FA: string;
    fieldSessions: string;
    fieldLanguage: string;
    fieldNotifications: string;
    fieldPrivacy: string;
    verified: string;
    unverified: string;
    enabled: string;
    disabled: string;
    updatedToast: string;
    passwordCurrent: string;
    passwordNew: string;
    passwordConfirm: string;
    passwordMismatch: string;
    passwordShort: string;
    passwordUpdatedToast: string;
    sessionsCountSuffix: string;
    sessionTerminate: string;
    sessionCurrent: string;
    notifSystem: string;
    notifSecurity: string;
    notifBonuses: string;
    notifNewGames: string;
    privacyHideOnline: string;
    privacyHideOnlineDesc: string;
    privacyAnalytics: string;
    privacyAnalyticsDesc: string;

    editPlaceholderDate: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  az: {
    nav: {
      home: 'Əsas səhifə',
      games: 'Oyunlar',
      freeMoney: 'Şans çarxı',
      bonuses: 'Bonuslar',
      promotions: 'Kampaniyalar',
      vip: 'VIP klubu',
      favorites: 'Seçilmişlər',
      recentlyPlayed: 'Son oynanılanlar',
      allGames: 'Bütün oyunlar',
      slots: 'Slotlar',
      classic: 'Klassik slotlar',
      mini: 'Mini oyunlar',
      popular: 'Populyar oyunlar',
      newGames: 'Yeni oyunlar',
      settings: 'Parametrlər',
      support: 'Dəstək',
      notifications: 'Bildirişlər',
      about: 'Haqqımızda',
      faq: 'Tez-tez verilən suallar',
      terms: 'İstifadə şərtləri',
      privacy: 'Məxfilik siyasəti',
      responsibleGaming: 'Məsuliyyətli oyun',
      profile: 'Profil',
    },
    sidebar: {
      catalogGroup: 'Oyun kataloqu',
      rewardsGroup: 'Mükafatlar və Hesab',
      supportLine: 'Dəstək xətti',
      signIn: 'Hesaba daxil ol',
      signInShort: 'Giriş',
      collapse: 'Yan menyunu kiçilt',
      expand: 'Yan menyunu genişləndir',
      languageLabel: 'Dil seçimi',
      socialUnconfigured: 'kanalı hazırda əlçatan deyil',
    },
    header: {

      balance: 'Balans',
      login: 'Daxil ol',
      register: 'Qeydiyyat',
      notifications: 'Bildirişlər',
      markAllRead: 'Hamısını oxunmuş et',
      noNotifications: 'Hazırda bildiriş yoxdur.',
      viewAllNotifications: 'Bütün bildirişlərə bax',
      openMenu: 'Menyunu aç',
      openProfile: 'Profil pəncərəsini aç',
    },
    languageModal: {
      title: 'Dil seçimi',
      selectedToast: 'Dil seçimi yeniləndi',
    },
    home: {
      heroBadge: 'LOTOBET Platforma',
      catalogSectionTitle: 'Oyun kataloqu',
      catalogSectionSubtitle: 'Oyunları kateqoriyalara görə kəşf edin.',
      viewCatalogBtn: 'Kataloqa keç',
      emptyGamesTitle: 'Hazırda oyun mövcud deyil',
      emptyGamesDesc:
        'Mövcud bonuslara və kampaniyalara baxa bilərsiniz.',
      quickCategoriesTitle: 'Kateqoriyalar üzrə keçid',
    },
    liveSupport: {
      title: 'Canlı dəstək',
      description:
        'Hesabınız, bonuslar və ya texniki məsələlərlə bağlı suallarınız varsa dəstək komandamıza yazın.',
      cta: 'Dəstəyə yaz',
      modalTitle: 'Dəstək kanalını seçin',
      modalSubtitle: 'Sizə uyğun əlaqə üsulunu seçərək müraciət göndərin.',
      siteChatTitle: 'Saytdaxili çat',
      siteChatDesc: 'Platforma daxilində müraciət yaradın və statusu izləyin.',
      whatsappTitle: 'WhatsApp vasitəsilə əlaqə',
      whatsappDesc: 'Rəsmi WhatsApp dəstək xətti ilə yazışmaya keçin.',
      whatsappUnconfigured: 'WhatsApp dəstək xətti hazırda əlçatan deyil',
    },
    bonuses: {
      title: 'Bonuslar',
      subtitle: 'Virtual bonuslara və pulsuz fırlatmalara baxın.',
      enterCode: 'Bonus kodu daxil et',
      tabAvailable: 'Mövcud bonuslar',
      tabActive: 'Aktiv bonuslar',
      tabUsed: 'İstifadə edilmiş',
      tabExpired: 'Müddəti bitmiş',
      emptyTitle: 'Bu kateqoriyada bonus yoxdur',
      emptyDesc: 'Digər bölmələrə baxa və ya promo kod daxil edə bilərsiniz.',
      activateDemo: 'Aktivləşdir',
      viewTerms: 'Şərtlərə bax',
      untilPrefix: 'tarixinədək',
      rewardLabel: 'Mükafat',
      deadlineLabel: 'Son tarix',
      close: 'Bağla',
      statusAvailable: 'Mövcud',
      statusActive: 'Aktiv',
      statusUsed: 'İstifadə edilib',
      statusExpired: 'Müddəti bitib',
    },
    vip: {
      title: 'VIP klubu',
      subtitle: 'Beş səviyyəli sədaqət proqramının imtiyazları.',
      currentTier: 'Cari səviyyəniz',
      currentBadge: 'Cari səviyyə',
      heroHeadline: 'LOTOBET VIP klubu — Beş Pilləli İmtiyaz Sistemi',
      heroDescription:
        'Bürünc səviyyədən Almaz səviyyəyədək xüsusi virtual paketlər, prioritet bildirişlər və fərdi dəstək təcrübəsi.',
    },
    freeMoney: {
      title: 'Şans çarxı',
      subtitle: 'Çarxı çevirin və virtual mükafat qazanın.',
      spinBtn: 'Çarxı çevir',
      spinningBtn: 'Çarx fırlanır...',
      spinShort: 'Çevir',
      oddsTitle: 'Mükafat ehtimalları',
      oddsSubtitle: 'Çarxda yerləşən bütün bölmələr real ehtimal faizləri ilə hesablanır.',
      disclaimer:
        'Çarxı çevirmək üçün balansdan məbləğ tutulmur.',
      modalTitle: 'Qazandığınız mükafat',
      wonLabel: 'Qazanılan virtual mükafat',
      wonDesc: 'Mükafat virtual balansınıza və əməliyyat tarixçəsinə əlavə edildi.',
      continueBtn: 'Davam et',
    },
    promotions: {
      title: 'Kampaniyalar',
      subtitle: 'Platforma kampaniyaları və məlumat kartları.',
      activeTab: 'Aktiv kampaniyalar',
      archiveTab: 'Arxiv',
      emptyActive: 'Hazırda aktiv kampaniya yoxdur',
      emptyArchive: 'Arxivdə kampaniya yoxdur',
      emptyDesc: 'Yeni kampaniyalar əlavə edildikdə burada görünəcək.',
      detailsBtn: 'Ətraflı məlumat',
      periodLabel: 'Müddət',
      closeBtn: 'Bağla',
    },
    gamesPage: {
      allTitle: 'Oyun kataloqu',
      popularTitle: 'Populyar oyunlar',
      recentTitle: 'Son oynanılanlar',
      favoritesTitle: 'Seçilmiş oyunlar',
      subtitlePrefix: 'Mövcud oyun sayı',
      searchPlaceholder: 'Oyun adı və ya mövzu axtar...',
      allModules: 'Bütün provayderlər',
      sortPopular: 'Populyarlığa görə',
      sortNewest: 'Ən yenilər',
      sortAZ: 'Əlifba sırası (A–Z)',
      catAll: 'Hamısı',
      catSlots: 'Slotlar',
      catClassic: 'Klassik',
      catMini: 'Mini oyunlar',
      catNew: 'Yeni',
      catFavs: 'Seçilmişlər',
      emptyTitle: 'Hazırda oyun mövcud deyil',
      emptyDesc: 'Digər kateqoriyalara baxa və ya filtrləri sıfırlaya bilərsiniz.',
      resetFilters: 'Filtrləri sıfırla',
    },
    footer: {
      platformCol: 'Platforma',
      infoCol: 'Məlumat və Qaydalar',
      communityCol: 'İcma və Dil',
      tagline: 'Oyun kataloqu, bonuslar və kampaniyalar.',
      copyright: 'Bütün hüquqlar qorunur.',

    },
    common: {
      close: 'Bağla',
      save: 'Yadda saxla',
      cancel: 'Ləğv et',
      backHome: 'Ana səhifəyə qayıt',
      idCopied: 'ID kopyalandı',
    },
    banners: {
      heroTitle: 'LOTOBET Oyun Platformasına Xoş Gəlmisiniz',
      heroDesc: 'Oyun kataloquna, bonuslara və kampaniyalara bir yerdən baxın.',
      heroBtn: 'Kataloqa bax',
      sideTopTitle: 'Şans çarxı',
      sideTopDesc: 'Çarxı çevirin və virtual mükafatlar qazanın.',
      sideTopBtn: 'Çarxa keç',
      sideBottomTitle: 'Bonuslar Bölməsi',
      sideBottomDesc: 'Mövcud virtual bonusları və promo kodları nəzərdən keçirin.',
      sideBottomBtn: 'Bonuslara bax',
    },
    profileModal: {
      title: 'Profil',
      back: 'Geri',
      accountLabel: 'Virtual balans',
      depositBtn: 'Depozit et',
      withdrawBtn: 'Çıxarış et',
      demoNoteShort: 'Hesab təhlükəsizliyi xidməti hazırda əlçatan deyil.',
      demoDepositTitle: 'Depozit',
      demoDepositDesc:
        'Depozit xidməti əlçatan deyil. Virtual balansı bonuslarla və şans çarxı ilə artıra bilərsiniz.',
      demoWithdrawTitle: 'Çıxarış',
      demoWithdrawDesc:
        'Virtual balansdan vəsait çıxarmaq mümkün deyil.',
      openFreeMoney: 'Şans çarxına keç',
      menuBonuses: 'Bonuslar',
      menuBonusesSub: 'Pulsuz fırlatmalar və digər təkliflər',
      menuBonusCodes: 'Bonus kodları',
      menuBonusCodesSub: 'Kodun aktivləşdirilməsi',
      menuVip: 'VIP klubu',
      menuVipSub: 'Mövcud VIP səviyyəniz',
      menuHistory: 'Əməliyyat tarixçəsi',
      menuHistorySub: 'Balans və bonus əməliyyatları',
      menuSettings: 'Parametrlər',
      menuSettingsSub: 'Şəxsi məlumatlarınızı idarə edin',
      menuSecurity: 'Təhlükəsizlik',
      menuSecuritySub: 'Şifrə və aktiv sessiyalar',
      menuSupport: 'Dəstək',
      menuSupportSub: 'Bütün əlaqə məlumatları',
      logout: 'Hesabdan çıxış',
      groupMainInfo: 'Əsas məlumatlar',
      groupContactInfo: 'Əlaqə məlumatları',
      groupSecurity: 'Təhlükəsizlik',
      groupOther: 'Digər parametrlər',
      fieldFullName: 'Ad və soyad',
      fieldUsername: 'İstifadəçi adı',
      fieldBirthDate: 'Doğum tarixi',
      fieldCountry: 'Qeydiyyat ölkəsi',
      fieldPhone: 'Telefon nömrəsi',
      fieldEmail: 'E-poçt',
      fieldPassword: 'Şifrə dəyişdirmə',
      field2FA: 'İki mərhələli autentifikasiya',
      fieldSessions: 'Aktiv sessiyalar',
      fieldLanguage: 'Dil seçimi',
      fieldNotifications: 'Bildiriş seçimləri',
      fieldPrivacy: 'Məxfilik parametrləri',
      verified: 'Təsdiqlənib',
      unverified: 'Təsdiqlənməyib',
      enabled: 'Aktivdir',
      disabled: 'Deaktivdir',
      updatedToast: 'Məlumat yeniləndi',
      passwordCurrent: 'Cari şifrə',
      passwordNew: 'Yeni şifrə (min. 8 simvol)',
      passwordConfirm: 'Yeni şifrənin təkrarı',
      passwordMismatch: 'Yeni şifrələr uyğun gəlmir.',
      passwordShort: 'Cari şifrə və ən azı 8 simvollu yeni şifrə daxil edin.',
      passwordUpdatedToast: 'Şifrə məlumatı yeniləndi',
      sessionsCountSuffix: 'aktiv sessiya',
      sessionTerminate: 'Bitir',
      sessionCurrent: 'Cari cihaz',
      notifSystem: 'Sistem bildirişləri',
      notifSecurity: 'Təhlükəsizlik xəbərdarlıqları',
      notifBonuses: 'Bonus və aksiya yenilikləri',
      notifNewGames: 'Yeni oyun modulları',
      privacyHideOnline: 'Onlayn statusu gizlət',
      privacyHideOnlineDesc: 'Digər bölmələrdə son aktivlik vaxtını göstərmə',
      privacyAnalytics: 'İnterfeys təkmilləşdirmə məlumatları',
      privacyAnalyticsDesc: 'Anonim performans göstəriciləri',

      editPlaceholderDate: 'GG.AA.İİİİ (məs: 14.05.1996)',
    },
  },
  en: {
    nav: {
      home: 'Home',
      games: 'Games',
      freeMoney: 'Free Money',
      bonuses: 'Bonuses',
      promotions: 'Promotions',
      vip: 'VIP Club',
      favorites: 'Favorites',
      recentlyPlayed: 'Recently Played',
      allGames: 'All Games',
      slots: 'Slots',
      classic: 'Classic Slots',
      mini: 'Mini Games',
      popular: 'Popular Games',
      newGames: 'New Games',
      settings: 'Settings',
      support: 'Support',
      notifications: 'Notifications',
      about: 'About Us',
      faq: 'FAQ',
      terms: 'Terms of Use',
      privacy: 'Privacy Policy',
      responsibleGaming: 'Responsible Gaming',
      profile: 'Profile',
    },
    sidebar: {
      catalogGroup: 'Game Catalog',
      rewardsGroup: 'Rewards & Account',
      supportLine: 'Support Line',
      signIn: 'Sign in',
      signInShort: 'Sign in',
      collapse: 'Collapse sidebar',
      expand: 'Expand sidebar',
      languageLabel: 'Language',
      socialUnconfigured: 'link is not configured yet',
    },
    header: {

      balance: 'Wallet',
      login: 'Sign in',
      register: 'Register',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifications: 'No notifications yet.',
      viewAllNotifications: 'View all notifications',
      openMenu: 'Open menu',
      openProfile: 'Open profile modal',
    },
    languageModal: {
      title: 'Select language',
      selectedToast: 'Language updated',
    },
    home: {
      heroBadge: 'LOTOBET Platform',
      catalogSectionTitle: 'Game Catalog',
      catalogSectionSubtitle: 'New game modules will be connected in the upcoming stage.',
      viewCatalogBtn: 'Browse catalog',
      emptyGamesTitle: 'Games coming soon',
      emptyGamesDesc:
        'The catalog is currently cleared and ready for new module integration. You can explore bonuses, VIP tiers, and Free Money freely.',
      quickCategoriesTitle: 'Quick Categories',
    },
    liveSupport: {
      title: 'Live Support',
      description:
        'Have questions about your account, bonuses, or technical topics? Reach out to our support desk.',
      cta: 'Contact Support',
      modalTitle: 'Choose Support Channel',
      modalSubtitle: 'Select your preferred way to get in touch with support.',
      siteChatTitle: 'In-site Chat',
      siteChatDesc: 'Open a support ticket directly inside the platform.',
      whatsappTitle: 'Contact via WhatsApp',
      whatsappDesc: 'Connect through the official WhatsApp support line.',
      whatsappUnconfigured: 'WhatsApp support channel is not configured yet',
    },
    bonuses: {
      title: 'Bonuses',
      subtitle: 'Manage your virtual balance rewards and demo free spins.',
      enterCode: 'Enter bonus code',
      tabAvailable: 'Available',
      tabActive: 'Active',
      tabUsed: 'Used',
      tabExpired: 'Expired',
      emptyTitle: 'No bonuses in this category',
      emptyDesc: 'Check other tabs or redeem a promo code.',
      activateDemo: 'Activate (Demo)',
      viewTerms: 'View terms',
      untilPrefix: 'valid until',
      rewardLabel: 'Reward',
      deadlineLabel: 'Valid until',
      close: 'Close',
      statusAvailable: 'Available',
      statusActive: 'Active',
      statusUsed: 'Used',
      statusExpired: 'Expired',
    },
    vip: {
      title: 'VIP Club',
      subtitle: 'Five-tier loyalty program and virtual VIP benefits.',
      currentTier: 'Current demo tier',
      currentBadge: 'Current tier',
      heroHeadline: 'LOTOBET VIP Club — Five-Tier Privilege Program',
      heroDescription:
        'From Bronze to Diamond, explore structured virtual rewards, priority updates, and dedicated support experience.',
    },
    freeMoney: {
      title: 'Free Money — Virtual Prize Wheel',
      subtitle: 'Demo reward mechanic. All prizes are credited strictly to virtual test balance.',
      spinBtn: 'Spin Wheel (Demo)',
      spinningBtn: 'Spinning...',
      spinShort: 'Spin',
      oddsTitle: 'Reward Probabilities',
      oddsSubtitle: 'Every segment on the wheel uses transparent weighted probabilities.',
      disclaimer:
        'No deposit requirement or real-money payout exists here. All outcomes credit virtual demo funds only.',
      modalTitle: 'Demo Wheel Result',
      wonLabel: 'Virtual reward won',
      wonDesc: 'The reward has been added to your virtual balance and history.',
      continueBtn: 'Continue',
    },
    promotions: {
      title: 'Promotions',
      subtitle: 'Platform campaigns and informational highlights.',
      activeTab: 'Active',
      archiveTab: 'Archive',
      emptyActive: 'No active promotions right now',
      emptyArchive: 'No archived campaigns',
      emptyDesc: 'New campaigns will appear here once published.',
      detailsBtn: 'View details',
      periodLabel: 'Period',
      closeBtn: 'Close',
    },
    gamesPage: {
      allTitle: 'Game Catalog',
      popularTitle: 'Popular Games',
      recentTitle: 'Recently Played',
      favoritesTitle: 'Favorite Games',
      subtitlePrefix: 'Catalog ready for upcoming integration. Total games:',
      searchPlaceholder: 'Search title or theme...',
      allModules: 'All modules',
      sortPopular: 'Most popular',
      sortNewest: 'Newest',
      sortAZ: 'Alphabetical (A–Z)',
      catAll: 'All',
      catSlots: 'Slots',
      catClassic: 'Classic',
      catMini: 'Mini Games',
      catNew: 'New',
      catFavs: 'Favorites',
      emptyTitle: 'No games available yet',
      emptyDesc: 'Games will be connected in the next integration phase.',
      resetFilters: 'Reset filters',
    },
    footer: {
      platformCol: 'Platform',
      infoCol: 'Information & Legal',
      communityCol: 'Community & Language',
      tagline: 'Modern digital gaming platform interface.',
      copyright: 'All rights reserved.',

    },
    common: {
      close: 'Close',
      save: 'Save',
      cancel: 'Cancel',
      backHome: 'Back to Home',
      idCopied: 'ID copied',
    },
    banners: {
      heroTitle: 'Welcome to LOTOBET Gaming Platform',
      heroDesc: 'Next-generation digital interface, effortless navigation, and transparent demo mode.',
      heroBtn: 'Explore catalog',
      sideTopTitle: 'Free Money Demo',
      sideTopDesc: 'Spin the prize wheel and collect virtual demo rewards.',
      sideTopBtn: 'Open Wheel',
      sideBottomTitle: 'Bonuses Section',
      sideBottomDesc: 'Browse available virtual bonuses and promo codes.',
      sideBottomBtn: 'View Bonuses',
    },
    profileModal: {
      title: 'Profile',
      back: 'Back',
      accountLabel: 'Account',
      depositBtn: 'Deposit',
      withdrawBtn: 'Withdraw',
      demoNoteShort: 'Demo virtual balance · Real funds disabled',
      demoDepositTitle: 'Deposit (Demo Mode)',
      demoDepositDesc:
        'Real-money deposits and payment gateways are disabled in this demo build. You can test virtual balance via the Free Money wheel or promo codes.',
      demoWithdrawTitle: 'Withdraw (Demo Mode)',
      demoWithdrawDesc:
        'Real-money withdrawals are not active in this demo prototype. All displayed amounts are strictly virtual test units.',
      openFreeMoney: 'Go to Free Money',
      menuBonuses: 'Bonuses',
      menuBonusesSub: 'Free spins & available rewards',
      menuBonusCodes: 'Bonus codes',
      menuBonusCodesSub: 'Redeem promo voucher',
      menuVip: 'VIP Club',
      menuVipSub: 'Your current VIP tier',
      menuHistory: 'Transaction history',
      menuHistorySub: 'Balance and bonus activity',
      menuSettings: 'Settings',
      menuSettingsSub: 'Manage your personal details',
      menuSecurity: 'Security',
      menuSecuritySub: 'Password and active sessions',
      menuSupport: 'Support',
      menuSupportSub: 'All contact channels',
      logout: 'Log out',
      groupMainInfo: 'Main information',
      groupContactInfo: 'Contact information',
      groupSecurity: 'Security',
      groupOther: 'Other settings',
      fieldFullName: 'Full name',
      fieldUsername: 'Username',
      fieldBirthDate: 'Date of birth',
      fieldCountry: 'Country of registration',
      fieldPhone: 'Phone number',
      fieldEmail: 'Email',
      fieldPassword: 'Change password',
      field2FA: 'Two-factor authentication',
      fieldSessions: 'Active sessions',
      fieldLanguage: 'Language',
      fieldNotifications: 'Notification preferences',
      fieldPrivacy: 'Privacy settings',
      verified: 'Verified',
      unverified: 'Unverified',
      enabled: 'Enabled',
      disabled: 'Disabled',
      updatedToast: 'Details updated',
      passwordCurrent: 'Current password',
      passwordNew: 'New password (min 8 chars)',
      passwordConfirm: 'Confirm new password',
      passwordMismatch: 'New passwords do not match.',
      passwordShort: 'Enter current password and at least 8 characters for the new password.',
      passwordUpdatedToast: 'Password updated (Demo)',
      sessionsCountSuffix: 'active sessions',
      sessionTerminate: 'End',
      sessionCurrent: 'Current device',
      notifSystem: 'System notifications',
      notifSecurity: 'Security alerts',
      notifBonuses: 'Bonus & promo updates',
      notifNewGames: 'New game modules',
      privacyHideOnline: 'Hide online status',
      privacyHideOnlineDesc: 'Do not display last active timestamp',
      privacyAnalytics: 'Interface diagnostics',
      privacyAnalyticsDesc: 'Anonymous demo performance metrics',

      editPlaceholderDate: 'DD.MM.YYYY (e.g. 14.05.1996)',
    },
  },
  tr: {
    nav: {
      home: 'Ana Sayfa',
      games: 'Oyunlar',
      freeMoney: 'Free Money',
      bonuses: 'Bonuslar',
      promotions: 'Kampanyalar',
      vip: 'VIP Kulüp',
      favorites: 'Favoriler',
      recentlyPlayed: 'Son Oynananlar',
      allGames: 'Tüm Oyunlar',
      slots: 'Slotlar',
      classic: 'Klasik Slotlar',
      mini: 'Mini Oyunlar',
      popular: 'Popüler Oyunlar',
      newGames: 'Yeni Oyunlar',
      settings: 'Ayarlar',
      support: 'Destek',
      notifications: 'Bildirimler',
      about: 'Hakkımızda',
      faq: 'Sık Sorulan Sorular',
      terms: 'Kullanım Şartları',
      privacy: 'Gizlilik Politikası',
      responsibleGaming: 'Sorumlu Oyun',
      profile: 'Profil',
    },
    sidebar: {
      catalogGroup: 'Oyun Kataloğu',
      rewardsGroup: 'Ödüller ve Hesap',
      supportLine: 'Destek Hattı',
      signIn: 'Giriş Yap',
      signInShort: 'Giriş',
      collapse: 'Menüyü daralt',
      expand: 'Menüyü genişlet',
      languageLabel: 'Dil seçimi',
      socialUnconfigured: 'bağlantısı henüz yapılandırılmadı',
    },
    header: {

      balance: 'Bakiye',
      login: 'Giriş Yap',
      register: 'Kayıt Ol',
      notifications: 'Bildirimler',
      markAllRead: 'Tümünü okundu say',
      noNotifications: 'Henüz bildirim yok.',
      viewAllNotifications: 'Tüm bildirimleri gör',
      openMenu: 'Menüyü aç',
      openProfile: 'Profil penceresini aç',
    },
    languageModal: {
      title: 'Dil Seçimi',
      selectedToast: 'Dil seçimi güncellendi',
    },
    home: {
      heroBadge: 'LOTOBET Platformu',
      catalogSectionTitle: 'Oyun Kataloğu',
      catalogSectionSubtitle: 'Yeni oyun modülleri sonraki aşamada eklenecektir.',
      viewCatalogBtn: 'Kataloğa git',
      emptyGamesTitle: 'Oyunlar yakında eklenecek',
      emptyGamesDesc:
        'Katalog şu anda temizlendi ve yeni oyun entegrasyonu için hazırlanıyor. Bonuslar, VIP Kulüp ve Free Money bölümlerini inceleyebilirsiniz.',
      quickCategoriesTitle: 'Hızlı Kategoriler',
    },
    liveSupport: {
      title: 'Canlı Destek',
      description:
        'Hesabınız, bonuslar veya teknik konularla ilgili sorularınız için destek ekibimize ulaşın.',
      cta: 'Desteğe Yaz',
      modalTitle: 'Destek Kanalını Seçin',
      modalSubtitle: 'İletişime geçmek için size uygun yöntemi seçin.',
      siteChatTitle: 'Site İçi Sohbet',
      siteChatDesc: 'Platform içinden destek talebi oluşturun.',
      whatsappTitle: 'WhatsApp ile İletişim',
      whatsappDesc: 'Resmi WhatsApp destek hattına bağlanın.',
      whatsappUnconfigured: 'WhatsApp destek hattı henüz yapılandırılmadı',
    },
    bonuses: {
      title: 'Bonuslar',
      subtitle: 'Sanal bakiye ödüllerinizi ve demo free spin paketlerini yönetin.',
      enterCode: 'Bonus kodu gir',
      tabAvailable: 'Mevcut',
      tabActive: 'Aktif',
      tabUsed: 'Kullanılmış',
      tabExpired: 'Süresi Dolmuş',
      emptyTitle: 'Bu kategoride bonus yok',
      emptyDesc: 'Diğer sekmelere göz atabilir veya promo kod girebilirsiniz.',
      activateDemo: 'Etkinleştir (Demo)',
      viewTerms: 'Şartları gör',
      untilPrefix: 'tarihine kadar',
      rewardLabel: 'Ödül',
      deadlineLabel: 'Son tarih',
      close: 'Kapat',
      statusAvailable: 'Mevcut',
      statusActive: 'Aktif',
      statusUsed: 'Kullanıldı',
      statusExpired: 'Süresi doldu',
    },
    vip: {
      title: 'VIP Kulüp',
      subtitle: 'Beş kademeli sadakat programı ve sanal ayrıcalıklar.',
      currentTier: 'Mevcut demo seviyeniz',
      currentBadge: 'Mevcut seviye',
      heroHeadline: 'LOTOBET VIP Kulüp — Beş Kademeli Ayrıcalık Sistemi',
      heroDescription:
        'Bronze seviyesinden Diamond seviyesine kadar özel sanal paketler, öncelikli bildirimler ve kişisel destek deneyimi.',
    },
    freeMoney: {
      title: 'Free Money — Sanal Şans Çarkı',
      subtitle: 'Demo ödül mekanizması. Tüm kazançlar yalnızca sanal test bakiyesine eklenir.',
      spinBtn: 'Çarkı Çevir (Demo)',
      spinningBtn: 'Çark dönüyor...',
      spinShort: 'Çevir',
      oddsTitle: 'Ödül Olasılıkları',
      oddsSubtitle: 'Çarktaki her dilim şeffaf ağırlıklı oranlarla hesaplanır.',
      disclaimer:
        'Burada yatırım şartı veya gerçek para ödülü yoktur. Tüm sonuçlar yalnızca sanal demo bakiyesine eklenir.',
      modalTitle: 'Demo Çark Sonucu',
      wonLabel: 'Kazanılan sanal ödül',
      wonDesc: 'Ödül sanal bakiyenize ve işlem geçmişine eklendi.',
      continueBtn: 'Devam et',
    },
    promotions: {
      title: 'Kampanyalar',
      subtitle: 'Platform kampanyaları ve bilgilendirme kartları.',
      activeTab: 'Aktif',
      archiveTab: 'Arşiv',
      emptyActive: 'Şu anda aktif kampanya yok',
      emptyArchive: 'Arşivde kampanya yok',
      emptyDesc: 'Yeni kampanyalar eklendiğinde burada görünecektir.',
      detailsBtn: 'Detaylı bilgi',
      periodLabel: 'Dönem',
      closeBtn: 'Kapat',
    },
    gamesPage: {
      allTitle: 'Oyun Kataloğu',
      popularTitle: 'Popüler Oyunlar',
      recentTitle: 'Son Oynananlar',
      favoritesTitle: 'Favori Oyunlar',
      subtitlePrefix: 'Katalog entegrasyon için hazır. Toplam oyun:',
      searchPlaceholder: 'Oyun adı veya tema ara...',
      allModules: 'Tüm modüller',
      sortPopular: 'Popülerliğe göre',
      sortNewest: 'En yeniler',
      sortAZ: 'Alfabetik (A–Z)',
      catAll: 'Tümü',
      catSlots: 'Slotlar',
      catClassic: 'Klasik',
      catMini: 'Mini Oyunlar',
      catNew: 'Yeni',
      catFavs: 'Favoriler',
      emptyTitle: 'Henüz oyun mevcut değil',
      emptyDesc: 'Oyun modülleri bir sonraki aşamada eklenecektir.',
      resetFilters: 'Filtreleri sıfırla',
    },
    footer: {
      platformCol: 'Platform',
      infoCol: 'Bilgi ve Kurallar',
      communityCol: 'Topluluk ve Dil',
      tagline: 'Modern dijital oyun platformu arayüzü.',
      copyright: 'Tüm hakları saklıdır.',

    },
    common: {
      close: 'Kapat',
      save: 'Kaydet',
      cancel: 'İptal',
      backHome: 'Ana sayfaya dön',
      idCopied: 'ID kopyalandı',
    },
    banners: {
      heroTitle: 'LOTOBET Oyun Platformuna Hoş Geldiniz',
      heroDesc: 'Yeni nesil dijital arayüz, hızlı gezinme ve şeffaf demo deneyimi.',
      heroBtn: 'Kataloğa göz at',
      sideTopTitle: 'Free Money Demo',
      sideTopDesc: 'Şans çarkını çevirin ve sanal demo ödüller kazanın.',
      sideTopBtn: 'Çarka git',
      sideBottomTitle: 'Bonuslar Bölümü',
      sideBottomDesc: 'Mevcut sanal bonusları ve promo kodları inceleyin.',
      sideBottomBtn: 'Bonusları gör',
    },
    profileModal: {
      title: 'Profil',
      back: 'Geri',
      accountLabel: 'Hesap',
      depositBtn: 'Para yatır',
      withdrawBtn: 'Para çek',
      demoNoteShort: 'Demo sanal bakiye · Gerçek para kapalı',
      demoDepositTitle: 'Para Yatırma (Demo Modu)',
      demoDepositDesc:
        'Bu demo sürümde gerçek para yatırma ve ödeme altyapısı aktif değildir. Sanal bakiye için Free Money çarkını veya bonus kodlarını kullanabilirsiniz.',
      demoWithdrawTitle: 'Para Çekme (Demo Modu)',
      demoWithdrawDesc:
        'Demo prototipte gerçek para çekimi yapılamaz. Gösterilen tüm tutarlar yalnızca test amaçlıdır.',
      openFreeMoney: 'Free Money bölümüne git',
      menuBonuses: 'Bonuslar',
      menuBonusesSub: 'Freespinler ve diğer teklifler',
      menuBonusCodes: 'Bonus kodları',
      menuBonusCodesSub: 'Kod etkinleştirme',
      menuVip: 'VIP Kulüp',
      menuVipSub: 'Mevcut VIP seviyeniz',
      menuHistory: 'İşlem geçmişi',
      menuHistorySub: 'Bakiye ve bonus işlemleri',
      menuSettings: 'Ayarlar',
      menuSettingsSub: 'Kişisel bilgilerinizi yönetin',
      menuSecurity: 'Güvenlik',
      menuSecuritySub: 'Şifre ve aktif oturumlar',
      menuSupport: 'Destek',
      menuSupportSub: 'Tüm iletişim kanalları',
      logout: 'Çıkış yap',
      groupMainInfo: 'Temel bilgiler',
      groupContactInfo: 'İletişim bilgileri',
      groupSecurity: 'Güvenlik',
      groupOther: 'Diğer ayarlar',
      fieldFullName: 'Ad ve soyad',
      fieldUsername: 'Kullanıcı adı',
      fieldBirthDate: 'Doğum tarihi',
      fieldCountry: 'Kayıt ülkesi',
      fieldPhone: 'Telefon numarası',
      fieldEmail: 'E-posta',
      fieldPassword: 'Şifre değiştirme',
      field2FA: 'İki aşamalı doğrulama',
      fieldSessions: 'Aktif oturumlar',
      fieldLanguage: 'Dil seçimi',
      fieldNotifications: 'Bildirim tercihleri',
      fieldPrivacy: 'Gizlilik ayarları',
      verified: 'Doğrulandı',
      unverified: 'Doğrulanmadı',
      enabled: 'Aktif',
      disabled: 'Kapalı',
      updatedToast: 'Bilgi güncellendi',
      passwordCurrent: 'Mevcut şifre',
      passwordNew: 'Yeni şifre (en az 8 karakter)',
      passwordConfirm: 'Yeni şifre tekrarı',
      passwordMismatch: 'Yeni şifreler eşleşmiyor.',
      passwordShort: 'Mevcut şifreyi ve en az 8 karakterli yeni şifreyi girin.',
      passwordUpdatedToast: 'Şifre güncellendi (Demo)',
      sessionsCountSuffix: 'aktif oturum',
      sessionTerminate: 'Sonlandır',
      sessionCurrent: 'Mevcut cihaz',
      notifSystem: 'Sistem bildirimleri',
      notifSecurity: 'Güvenlik uyarıları',
      notifBonuses: 'Bonus ve kampanya yenilikleri',
      notifNewGames: 'Yeni oyun modülleri',
      privacyHideOnline: 'Çevrimiçi durumunu gizle',
      privacyHideOnlineDesc: 'Son aktiflik zamanını gösterme',
      privacyAnalytics: 'Arayüz iyileştirme verileri',
      privacyAnalyticsDesc: 'Anonim demo performans ölçümleri',

      editPlaceholderDate: 'GG.AA.YYYY (örn: 14.05.1996)',
    },
  },
  ru: {
    nav: {
      home: 'Главная',
      games: 'Игры',
      freeMoney: 'Free Money',
      bonuses: 'Бонусы',
      promotions: 'Акции',
      vip: 'VIP Клуб',
      favorites: 'Избранное',
      recentlyPlayed: 'Недавние',
      allGames: 'Все игры',
      slots: 'Слоты',
      classic: 'Классические',
      mini: 'Мини-игры',
      popular: 'Популярные',
      newGames: 'Новые игры',
      settings: 'Настройки',
      support: 'Поддержка',
      notifications: 'Уведомления',
      about: 'О нас',
      faq: 'Частые вопросы',
      terms: 'Условия использования',
      privacy: 'Политика конфиденциальности',
      responsibleGaming: 'Ответственная игра',
      profile: 'Профиль',
    },
    sidebar: {
      catalogGroup: 'Каталог игр',
      rewardsGroup: 'Награды и аккаунт',
      supportLine: 'Служба поддержки',
      signIn: 'Войти в аккаунт',
      signInShort: 'Вход',
      collapse: 'Свернуть меню',
      expand: 'Развернуть меню',
      languageLabel: 'Выбор языка',
      socialUnconfigured: 'ссылка ещё не настроена',
    },
    header: {

      balance: 'Баланс',
      login: 'Войти',
      register: 'Регистрация',
      notifications: 'Уведомления',
      markAllRead: 'Отметить всё прочитанным',
      noNotifications: 'Уведомлений пока нет.',
      viewAllNotifications: 'Все уведомления',
      openMenu: 'Открыть меню',
      openProfile: 'Открыть профиль',
    },
    languageModal: {
      title: 'Выбор языка',
      selectedToast: 'Язык интерфейса изменён',
    },
    home: {
      heroBadge: 'Платформа LOTOBET',
      catalogSectionTitle: 'Каталог игр',
      catalogSectionSubtitle: 'Игровые модули будут подключены на следующем этапе.',
      viewCatalogBtn: 'Перейти в каталог',
      emptyGamesTitle: 'Игры скоро появятся',
      emptyGamesDesc:
        'Каталог временно очищен и подготовлен к интеграции новых игровых модулей. Вы можете свободно пользоваться разделами бонусов, VIP и Free Money.',
      quickCategoriesTitle: 'Быстрые категории',
    },
    liveSupport: {
      title: 'Онлайн-поддержка',
      description:
        'Есть вопросы по аккаунту, бонусам или техническим деталям? Напишите в нашу службу поддержки.',
      cta: 'Написать в поддержку',
      modalTitle: 'Выберите канал поддержки',
      modalSubtitle: 'Выберите удобный способ обращения в службу поддержки.',
      siteChatTitle: 'Чат на сайте',
      siteChatDesc: 'Создайте обращение и отслеживайте статус внутри платформы.',
      whatsappTitle: 'Связаться через WhatsApp',
      whatsappDesc: 'Перейти к официальному каналу поддержки WhatsApp.',
      whatsappUnconfigured: 'Канал поддержки WhatsApp ещё не настроен',
    },
    bonuses: {
      title: 'Бонусы',
      subtitle: 'Управляйте виртуальными бонусами и демо фриспинами.',
      enterCode: 'Ввести бонус-код',
      tabAvailable: 'Доступные',
      tabActive: 'Активные',
      tabUsed: 'Использованные',
      tabExpired: 'Истёкшие',
      emptyTitle: 'В этой категории бонусов нет',
      emptyDesc: 'Проверьте другие вкладки или активируйте промокод.',
      activateDemo: 'Активировать (Демо)',
      viewTerms: 'Условия',
      untilPrefix: 'действует до',
      rewardLabel: 'Награда',
      deadlineLabel: 'Срок действия',
      close: 'Закрыть',
      statusAvailable: 'Доступен',
      statusActive: 'Активен',
      statusUsed: 'Использован',
      statusExpired: 'Истёк',
    },
    vip: {
      title: 'VIP Клуб',
      subtitle: 'Пятиуровневая система привилегий и виртуальных наград.',
      currentTier: 'Текущий демо-уровень',
      currentBadge: 'Текущий уровень',
      heroHeadline: 'LOTOBET VIP Клуб — Пять Уровней Привилегий',
      heroDescription:
        'От Bronze до Diamond: персональные виртуальные пакеты, приоритетные уведомления и выделенная поддержка.',
    },
    freeMoney: {
      title: 'Free Money — Виртуальное колесо',
      subtitle: 'Демо-механика наград. Все призы начисляются только на виртуальный тестовый баланс.',
      spinBtn: 'Крутить колесо (Демо)',
      spinningBtn: 'Колесо вращается...',
      spinShort: 'Крутить',
      oddsTitle: 'Вероятности призов',
      oddsSubtitle: 'Все секторы колеса рассчитываются по прозрачным процентным весам.',
      disclaimer:
        'Депозиты и выплаты реальных средств отсутствуют. Все награды зачисляются только на виртуальный демо-баланс.',
      modalTitle: 'Результат демо-розыгрыша',
      wonLabel: 'Полученная виртуальная награда',
      wonDesc: 'Награда добавлена на ваш виртуальный баланс и в историю операций.',
      continueBtn: 'Продолжить',
    },
    promotions: {
      title: 'Акции',
      subtitle: 'Кампании платформы и информационные предложения.',
      activeTab: 'Активные',
      archiveTab: 'Архив',
      emptyActive: 'Сейчас нет активных акций',
      emptyArchive: 'В архиве акций нет',
      emptyDesc: 'Новые кампании появятся здесь после публикации.',
      detailsBtn: 'Подробнее',
      periodLabel: 'Период',
      closeBtn: 'Закрыть',
    },
    gamesPage: {
      allTitle: 'Каталог игр',
      popularTitle: 'Популярные игры',
      recentTitle: 'Недавно открытые',
      favoritesTitle: 'Избранные игры',
      subtitlePrefix: 'Каталог готов к подключению игр. Всего игр:',
      searchPlaceholder: 'Поиск по названию или теме...',
      allModules: 'Все модули',
      sortPopular: 'По популярности',
      sortNewest: 'Сначала новые',
      sortAZ: 'По алфавиту (А–Я)',
      catAll: 'Все',
      catSlots: 'Слоты',
      catClassic: 'Классика',
      catMini: 'Мини-игры',
      catNew: 'Новые',
      catFavs: 'Избранное',
      emptyTitle: 'Игры пока не добавлены',
      emptyDesc: 'Игровые модули будут подключены на следующем этапе.',
      resetFilters: 'Сбросить фильтры',
    },
    footer: {
      platformCol: 'Платформа',
      infoCol: 'Информация и правила',
      communityCol: 'Сообщество и язык',
      tagline: 'Современный интерфейс игровой платформы.',
      copyright: 'Все права защищены.',

    },
    common: {
      close: 'Закрыть',
      save: 'Сохранить',
      cancel: 'Отмена',
      backHome: 'На главную',
      idCopied: 'ID скопирован',
    },
    banners: {
      heroTitle: 'Добро пожаловать на платформу LOTOBET',
      heroDesc: 'Цифровой интерфейс нового поколения, удобная навигация и прозрачный демо-режим.',
      heroBtn: 'Открыть каталог',
      sideTopTitle: 'Free Money Демо',
      sideTopDesc: 'Крутите колесо удачи и получайте виртуальные демо-призы.',
      sideTopBtn: 'К колесу',
      sideBottomTitle: 'Раздел бонусов',
      sideBottomDesc: 'Изучите доступные виртуальные бонусы и промокоды.',
      sideBottomBtn: 'К бонусам',
    },
    profileModal: {
      title: 'Профиль',
      back: 'Назад',
      accountLabel: 'Счёт',
      depositBtn: 'Пополнить',
      withdrawBtn: 'Вывести',
      demoNoteShort: 'Демо-баланс · Реальные платежи отключены',
      demoDepositTitle: 'Пополнение (Демо-режим)',
      demoDepositDesc:
        'В текущей демо-версии пополнение реальными средствами отключено. Для тестирования виртуального баланса используйте колесо Free Money или бонус-коды.',
      demoWithdrawTitle: 'Вывод средств (Демо-режим)',
      demoWithdrawDesc:
        'Вывод реальных средств в демо-прототипе недоступен. Все отображаемые суммы являются исключительно виртуальными.',
      openFreeMoney: 'Перейти в Free Money',
      menuBonuses: 'Бонусы',
      menuBonusesSub: 'Фриспины и другие предложения',
      menuBonusCodes: 'Бонус-коды',
      menuBonusCodesSub: 'Активация промокода',
      menuVip: 'VIP Клуб',
      menuVipSub: 'Ваш текущий VIP-уровень',
      menuHistory: 'История операций',
      menuHistorySub: 'Операции баланса и бонусов',
      menuSettings: 'Настройки',
      menuSettingsSub: 'Управление личными данными',
      menuSecurity: 'Безопасность',
      menuSecuritySub: 'Пароль и активные сессии',
      menuSupport: 'Поддержка',
      menuSupportSub: 'Все способы связи',
      logout: 'Выйти из аккаунта',
      groupMainInfo: 'Основная информация',
      groupContactInfo: 'Контактная информация',
      groupSecurity: 'Безопасность',
      groupOther: 'Другие настройки',
      fieldFullName: 'Имя и фамилия',
      fieldUsername: 'Имя пользователя',
      fieldBirthDate: 'Дата рождения',
      fieldCountry: 'Страна регистрации',
      fieldPhone: 'Номер телефона',
      fieldEmail: 'Эл. почта',
      fieldPassword: 'Смена пароля',
      field2FA: 'Двухфакторная аутентификация',
      fieldSessions: 'Активные сессии',
      fieldLanguage: 'Выбор языка',
      fieldNotifications: 'Настройки уведомлений',
      fieldPrivacy: 'Параметры приватности',
      verified: 'Подтверждено',
      unverified: 'Не подтверждено',
      enabled: 'Включена',
      disabled: 'Выключена',
      updatedToast: 'Данные обновлены',
      passwordCurrent: 'Текущий пароль',
      passwordNew: 'Новый пароль (мин. 8 символов)',
      passwordConfirm: 'Повторите новый пароль',
      passwordMismatch: 'Новые пароли не совпадают.',
      passwordShort: 'Введите текущий пароль и новый пароль от 8 символов.',
      passwordUpdatedToast: 'Пароль обновлён (Демо)',
      sessionsCountSuffix: 'активных сессий',
      sessionTerminate: 'Завершить',
      sessionCurrent: 'Текущее устройство',
      notifSystem: 'Системные уведомления',
      notifSecurity: 'Оповещения безопасности',
      notifBonuses: 'Обновления бонусов и акций',
      notifNewGames: 'Новые игровые модули',
      privacyHideOnline: 'Скрыть статус онлайн',
      privacyHideOnlineDesc: 'Не показывать время последней активности',
      privacyAnalytics: 'Аналитика интерфейса',
      privacyAnalyticsDesc: 'Анонимные демо-метрики производительности',

      editPlaceholderDate: 'ДД.ММ.ГГГГ (напр.: 14.05.1996)',
    },
  },
};
