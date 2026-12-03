import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays as CalendarBlank,
  ChevronLeft as CaretLeft,
  ChevronRight as CaretRight,
  Check,
  CheckCircle,
  History as ClockCounterClockwise,
  Copy,
  Crown,
  Mail as EnvelopeSimple,
  EyeOff as EyeSlash,
  Settings as GearSix,
  Gift,
  Globe,
  Headset,
  Info,
  Laptop,
  LockKeyhole as LockKey,
  Phone,
  ShieldCheck,
  LogOut as SignOut,
  Sparkles as Sparkle,
  Ticket,
  User,
  UserCircle,
  Wallet,
  CircleAlert as WarningCircle,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { VIP_TIERS } from '../../config/seedData';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';
import {
  BonusStatus,
  CountryCode,
  ProfileModalView,
  TransactionItem,
  TransactionStatus,
  TransactionType,
} from '../../types';
import {
  EditableProfileField,
  filterTransactions,
  formatVirtualAmount,
  paginateItems,
  popModalStack,
  pushModalStack,
  TransactionSegmentFilter,
  validateBonusCode,
  validateProfileField,
} from '../../utils/platformLogic';
import { SupportChatBody } from '../support/SupportModule';
import { CustomToggle } from '../ui/CustomControls';
import { COUNTRY_OPTIONS, FlagIcon } from '../ui/Flags';
import { ModalShell } from '../ui/ModalShell';
import { WhatsAppBrandIcon } from '../ui/SocialIcons';

export const ProfileModal: React.FC = () => {
  const {
    profileModalOpen,
    setProfileModalOpen,
    user,
    updateUser,
    setLanguage,
    copyPublicId,
    bonuses,
    activateBonus,
    adjustDemoBalance,
    addDemoSpins,
    transactions,
    sessions,
    terminateSession,
    brandConfig,
    showToast,
    navigate,
    logout,
    t,
  } = usePlatform();

  const [viewStack, setViewStack] = useState<ProfileModalView[]>(['root']);
  const currentView = viewStack[viewStack.length - 1] ?? 'root';

  // Edit field state
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  // Password edit state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);

  // Bonus code state
  const [bonusCodeInput, setBonusCodeInput] = useState('');
  const [bonusFeedback, setBonusFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Bonuses overview tab
  const [bonusTab, setBonusTab] = useState<BonusStatus>(BonusStatus.AVAILABLE);

  // History sub-view state
  const [historySegment, setHistorySegment] = useState<TransactionSegmentFilter>('all');
  const [historyDateFilter, setHistoryDateFilter] = useState('');
  const [historyPage, setHistoryPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  useEffect(() => {
    if (!profileModalOpen) {
      setViewStack(['root']);
      setEditError(null);
      setPassError(null);
      setBonusFeedback(null);
      setSelectedTx(null);
    }
  }, [profileModalOpen]);

  const pushView = (next: ProfileModalView) => {
    setEditError(null);
    setPassError(null);

    if (next === 'edit_full_name') setEditValue(user.fullName);
    if (next === 'edit_username') setEditValue(user.username);
    if (next === 'edit_birth_date') setEditValue(user.birthDate);
    if (next === 'edit_phone') setEditValue(user.phone);
    if (next === 'edit_email') setEditValue(user.email);
    if (next === 'edit_password') {
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    }
    if (next === 'bonus_codes') {
      setBonusCodeInput('');
      setBonusFeedback(null);
    }

    setViewStack((prev) => pushModalStack(prev, next));
  };

  const popView = () => {
    setEditError(null);
    setPassError(null);
    setViewStack((prev) => popModalStack(prev, 'root'));
  };

  const handleClose = () => {
    setProfileModalOpen(false);
  };

  const currentLangMeta =
    LANGUAGE_OPTIONS.find((l) => l.code === user.language) ?? LANGUAGE_OPTIONS[0];
  const currentCountryMeta =
    COUNTRY_OPTIONS.find((c) => c.code === user.countryCode) ?? COUNTRY_OPTIONS[0];

  const filteredHistory = useMemo(
    () => filterTransactions(transactions, historySegment, historyDateFilter),
    [transactions, historySegment, historyDateFilter]
  );
  const pagedHistory = useMemo(
    () => paginateItems(filteredHistory, historyPage, 5),
    [filteredHistory, historyPage]
  );

  const handleSaveField = (field: EditableProfileField, e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateProfileField(field, editValue);
    if (validationErr) {
      setEditError(validationErr);
      return;
    }
    const clean = editValue.trim();
    if (field === 'email') {
      updateUser({
        email: clean,
        emailVerified: clean === user.email ? user.emailVerified : false,
      });
    } else if (field === 'phone') {
      updateUser({
        phone: clean,
        phoneVerified: clean === user.phone ? user.phoneVerified : false,
      });
    } else if (field === 'fullName') {
      updateUser({ fullName: clean });
    } else if (field === 'username') {
      updateUser({ username: clean });
    } else if (field === 'birthDate') {
      updateUser({ birthDate: clean });
    }
    showToast(t.profileModal.updatedToast, 'success');
    popView();
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPass.trim().length < 4 || newPass.length < 8) {
      setPassError(t.profileModal.passwordShort);
      return;
    }
    if (newPass !== confirmPass) {
      setPassError(t.profileModal.passwordMismatch);
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    showToast(t.profileModal.passwordUpdatedToast, 'success');
    popView();
  };

  const handleBonusCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateBonusCode(bonusCodeInput);
    setBonusFeedback({ ok: res.valid, msg: res.message });
    if (res.valid) {
      const upper = bonusCodeInput.trim().toUpperCase();
      if (res.rewardAmount > 0) {
        adjustDemoBalance(res.rewardAmount, `Promo kod: ${upper}`, true);
      }
      if (res.rewardSpins > 0) {
        addDemoSpins(res.rewardSpins, `Promo kod: ${upper}`);
      }
      showToast(res.message, 'success');
      setBonusCodeInput('');
    }
  };

  const getTxStatusMeta = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.SUCCESS:
        return { label: 'Uğurlu', className: 'text-[#00B84F]' };
      case TransactionStatus.PENDING:
        return { label: 'Gözləmədə', className: 'text-[#D97706]' };
      case TransactionStatus.CANCELLED:
        return { label: 'Ləğv edilib', className: 'text-[#606875]' };
      case TransactionStatus.FAILED:
        return { label: 'Uğursuz', className: 'text-[#EF4444]' };
    }
  };

  const getTxIcon = (type: TransactionType) => {
    switch (type) {
      case TransactionType.WHEEL_REWARD:
        return <Sparkle className="w-5 h-5 text-[#087BFF]" />;
      case TransactionType.BONUS_REWARD:
        return <Gift className="w-5 h-5 text-[#00B84F]" />;
      case TransactionType.PROMO_CODE:
        return <Ticket className="w-5 h-5 text-[#606875]" />;
      default:
        return <Wallet className="w-5 h-5 text-[#15171C]" />;
    }
  };

  const headerBackButton =
    currentView !== 'root' ? (
      <button
        type="button"
        onClick={popView}
        className="inline-flex items-center gap-1.5 text-[16px] font-semibold text-[#087BFF] hover:text-[#006BE6] transition-colors py-1 -ml-1"
      >
        <CaretLeft strokeWidth={2.5} className="w-5 h-5" />
        <span>{t.profileModal.back}</span>
      </button>
    ) : undefined;

  const renderFieldEditView = (
    field: EditableProfileField,
    heading: string,
    inputType: 'text' | 'email' | 'tel' = 'text',
    placeholder?: string
  ) => (
    <form onSubmit={(e) => handleSaveField(field, e)} className="space-y-4">
      <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
        {heading}
      </h2>
      <div>
        <label htmlFor={`edit-${field}`} className="text-[13px] font-semibold text-[#737B89] block mb-1.5">
          {heading}
        </label>
        <input
          id={`edit-${field}`}
          type={inputType}
          value={editValue}
          onChange={(e) => {
            setEditValue(e.target.value);
            if (editError) setEditError(null);
          }}
          placeholder={placeholder}
          autoFocus
          className="w-full h-12 px-4 rounded-xl bg-[#F0F1F3] border border-[#DCE0E6] focus:bg-white text-[15px] text-[#15171C] placeholder:text-[#737B89] focus:outline-none focus:border-[#087BFF] transition-colors"
        />
        {editError && (
          <p className="text-[13px] text-[#EF4444] mt-2 font-medium">{editError}</p>
        )}
      </div>

      <button
        type="submit"
        className="w-full h-12 rounded-[13px] bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
      >
        {t.common.save}
      </button>
    </form>
  );

  const renderCurrentView = () => {
    switch (currentView) {
      case 'root':
        return (
          <div className="space-y-4">
            {/* Centered User Identity */}
            <div className="flex flex-col items-center text-center pt-1 pb-2">
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#F0F1F3] shadow-xs"
                referrerPolicy="no-referrer"
              />
              <div className="text-[20px] sm:text-[22px] font-bold text-[#15171C] mt-2.5 tracking-tight">
                {user.username}
              </div>
              <div className="flex items-center justify-center gap-1.5 mt-1 text-[14px] text-[#737B89] font-mono tabular-nums">
                <span>ID {user.publicId}</span>
                <button
                  type="button"
                  onClick={() => copyPublicId(user.publicId)}
                  aria-label="Profil ID-sini kopyala"
                  className="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-[#F0F1F3] text-[#737B89] hover:text-[#15171C] transition-colors"
                >
                  <Copy className="w-[15px] h-[15px]" />
                </button>
              </div>
            </div>

            {/* Balance Card */}
            <div className="rounded-2xl bg-[#F0F1F3] p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-[#606875]">
                  {t.profileModal.accountLabel}
                </span>
                
              </div>

              <div>
                <div className="text-[28px] font-extrabold text-[#15171C] tabular-nums tracking-tight leading-none">
                  {formatVirtualAmount(user.virtualBalance, user.currency)}
                </div>
                
              </div>

              <div className="grid grid-cols-2 gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={() => pushView('demo_deposit')}
                  className="h-12 rounded-[13px] bg-[#00B84F] hover:bg-[#00A344] text-white text-[15px] font-semibold transition-colors"
                >
                  {t.profileModal.depositBtn}
                </button>
                <button
                  type="button"
                  onClick={() => pushView('demo_withdraw')}
                  className="h-12 rounded-[13px] bg-white hover:bg-[#FAFAFB] border border-[#E2E5EC] text-[#17191D] text-[15px] font-semibold transition-colors"
                >
                  {t.profileModal.withdrawBtn}
                </button>
              </div>
            </div>

            {/* Menu Group 1 */}
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              <ProfileMenuRow
                icon={<Gift className="w-[25px] h-[25px] text-[#087BFF]" />}
                title={t.profileModal.menuBonuses}
                subtitle={t.profileModal.menuBonusesSub}
                onClick={() => pushView('bonuses_overview')}
              />
              <ProfileMenuRow
                icon={<Ticket className="w-[25px] h-[25px] text-[#00B84F]" />}
                title={t.profileModal.menuBonusCodes}
                subtitle={t.profileModal.menuBonusCodesSub}
                onClick={() => pushView('bonus_codes')}
              />
              <ProfileMenuRow
                icon={<Crown className="w-[25px] h-[25px] text-[#D97706]" />}
                title={t.profileModal.menuVip}
                subtitle={t.profileModal.menuVipSub}
                rightBadge={user.vipTier.toUpperCase()}
                onClick={() => pushView('vip_overview')}
              />
              <ProfileMenuRow
                icon={
                  <ClockCounterClockwise
                   
                    className="w-[25px] h-[25px] text-[#3E4654]"
                  />
                }
                title={t.profileModal.menuHistory}
                subtitle={t.profileModal.menuHistorySub}
                onClick={() => pushView('history')}
              />
            </div>

            {/* Menu Group 2 */}
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              <ProfileMenuRow
                icon={<GearSix className="w-[25px] h-[25px] text-[#3E4654]" />}
                title={t.profileModal.menuSettings}
                subtitle={t.profileModal.menuSettingsSub}
                onClick={() => pushView('settings')}
              />
              <ProfileMenuRow
                icon={
                  <ShieldCheck className="w-[25px] h-[25px] text-[#087BFF]" />
                }
                title={t.profileModal.menuSecurity}
                subtitle={t.profileModal.menuSecuritySub}
                onClick={() => pushView('security')}
              />
              <ProfileMenuRow
                icon={<Headset className="w-[25px] h-[25px] text-[#087BFF]" />}
                title={t.profileModal.menuSupport}
                subtitle={t.profileModal.menuSupportSub}
                onClick={() => pushView('support')}
              />
            </div>

            {/* Menu Group 3 */}
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              <ProfileMenuRow
                icon={<FlagIcon code={user.language} className="w-6 h-6" />}
                title={t.profileModal.fieldLanguage}
                subtitle={currentLangMeta.nativeName}
                onClick={() => pushView('language')}
              />
              <ProfileMenuRow
                icon={<SignOut className="w-[25px] h-[25px] text-[#EF4444]" />}
                title={t.profileModal.logout}
                danger
                onClick={logout}
              />
            </div>
          </div>
        );

      case 'demo_deposit':
      case 'demo_withdraw': {
        const isDeposit = currentView === 'demo_deposit';
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {isDeposit ? t.profileModal.demoDepositTitle : t.profileModal.demoWithdrawTitle}
            </h2>

            <div className="rounded-2xl bg-[#F0F1F3] p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    isDeposit ? 'bg-[#00B84F]/15 text-[#00B84F]' : 'bg-[#087BFF]/15 text-[#087BFF]'
                  }`}
                >
                  <Wallet className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-[13px] text-[#737B89]">{t.profileModal.accountLabel}</div>
                  <div className="text-[22px] font-extrabold text-[#15171C] tabular-nums">
                    {formatVirtualAmount(user.virtualBalance, user.currency)}
                  </div>
                </div>
              </div>

              <p className="text-[14px] text-[#606875] leading-relaxed">
                {isDeposit ? t.profileModal.demoDepositDesc : t.profileModal.demoWithdrawDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/free-money');
                }}
                className="h-12 rounded-[13px] bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
              >
                {t.profileModal.openFreeMoney}
              </button>
              <button
                type="button"
                onClick={() => pushView('history')}
                className="h-12 rounded-[13px] bg-[#F0F1F3] hover:bg-[#E7E9ED] text-[#15171C] text-[15px] font-semibold transition-colors"
              >
                {t.profileModal.menuHistory}
              </button>
            </div>
          </div>
        );
      }

      case 'bonuses_overview': {
        const visibleBonuses = bonuses.filter((b) => b.status === bonusTab);
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
                {t.profileModal.menuBonuses}
              </h2>
              <button
                type="button"
                onClick={() => pushView('bonus_codes')}
                className="h-9 px-3.5 rounded-xl bg-[#087BFF]/10 text-[#087BFF] hover:bg-[#087BFF]/15 text-[13px] font-semibold inline-flex items-center gap-1.5"
              >
                <Ticket className="w-4 h-4" />
                <span>{t.profileModal.menuBonusCodes}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0F1F3]">
              {(
                [
                  [BonusStatus.AVAILABLE, t.bonuses.tabAvailable],
                  [BonusStatus.ACTIVE, t.bonuses.tabActive],
                  [BonusStatus.USED, t.bonuses.tabUsed],
                ] as const
              ).map(([status, label]) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBonusTab(status)}
                  className={`py-2 px-2 rounded-lg text-[13px] font-semibold truncate transition-colors ${
                    bonusTab === status
                      ? 'bg-white text-[#15171C] shadow-xs'
                      : 'text-[#737B89] hover:text-[#15171C]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {visibleBonuses.length === 0 ? (
              <div className="rounded-2xl bg-[#F0F1F3] py-10 px-4 text-center">
                <Gift className="w-9 h-9 text-[#737B89] mx-auto mb-2" />
                <div className="text-[15px] font-bold text-[#15171C]">{t.bonuses.emptyTitle}</div>
                <p className="text-[13px] text-[#737B89] mt-1">{t.bonuses.emptyDesc}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleBonuses.map((bonus) => (
                  <div
                    key={bonus.id}
                    className="rounded-2xl bg-[#F0F1F3] p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[16px] font-bold text-[#15171C]">{bonus.title}</div>
                        <div className="text-[13px] text-[#737B89] mt-0.5">{bonus.description}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-white text-[#087BFF] text-[13px] font-bold shrink-0">
                        {bonus.rewardLabel}
                      </span>
                    </div>

                    {bonus.status === BonusStatus.AVAILABLE && (
                      <button
                        type="button"
                        onClick={() => activateBonus(bonus.id)}
                        className="h-10 rounded-xl bg-[#00B84F] hover:bg-[#00A344] text-white text-[14px] font-semibold transition-colors"
                      >
                        {t.bonuses.activateDemo}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'bonus_codes':
        return (
          <form onSubmit={handleBonusCodeSubmit} className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.menuBonusCodes}
            </h2>

            <div className="rounded-2xl bg-[#F0F1F3] p-4 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white text-[#087BFF] flex items-center justify-center shrink-0">
                <Ticket className="w-[26px] h-[26px]" />
              </div>
              <div className="text-[13px] text-[#606875] leading-relaxed">
                Bonus kodunuz varsa, onu aşağıdakı xanaya daxil edin.
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-bonus-code-input"
                className="text-[13px] font-semibold text-[#737B89] block mb-1.5"
              >
                {t.bonuses.enterCode}
              </label>
              <input
                id="modal-bonus-code-input"
                type="text"
                value={bonusCodeInput}
                onChange={(e) => setBonusCodeInput(e.target.value)}
                placeholder="Bonus kodu"
                autoFocus
                className="w-full h-12 px-4 rounded-xl bg-[#F0F1F3] border border-[#DCE0E6] focus:bg-white text-[15px] font-mono uppercase text-[#15171C] placeholder:normal-case placeholder:font-sans placeholder:text-[#737B89] focus:outline-none focus:border-[#087BFF]"
              />
            </div>

            {bonusFeedback && (
              <div
                className={`rounded-xl p-3.5 text-[13px] font-medium flex items-center gap-2 ${
                  bonusFeedback.ok
                    ? 'bg-[#00B84F]/10 text-[#00A344]'
                    : 'bg-[#EF4444]/10 text-[#EF4444]'
                }`}
              >
                {bonusFeedback.ok && <CheckCircle className="w-5 h-5 shrink-0" />}
                <span>{bonusFeedback.msg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-[13px] bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
            >
              {t.bonuses.activateDemo}
            </button>
          </form>
        );

      case 'vip_overview':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.menuVip}
            </h2>

            <div className="rounded-2xl bg-[#F0F1F3] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white text-[#D97706] flex items-center justify-center shrink-0">
                  <Crown className="w-[26px] h-[26px]" />
                </div>
                <div>
                  <div className="text-[13px] text-[#737B89]">{t.vip.currentTier}</div>
                  <div className="text-[18px] font-extrabold text-[#15171C] uppercase">
                    {user.vipTier}
                  </div>
                </div>
              </div>
              
            </div>

            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              {VIP_TIERS.map((tier) => {
                const isCurrent = tier.id === user.vipTier;
                return (
                  <div key={tier.id} className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-bold text-[#15171C]">{tier.name}</span>
                      {isCurrent && (
                        <span className="text-[12px] font-semibold text-[#087BFF]">
                          {t.vip.currentBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] text-[#737B89]">{tier.thresholdLabel}</div>
                    <div className="text-[13px] text-[#606875]">
                      {tier.perks.slice(0, 2).join(' · ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'history':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.menuHistory}
            </h2>

            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0F1F3]">
              {(
                [
                  ['all', 'Hamısı'],
                  ['balance', 'Balans'],
                  ['bonuses', 'Bonuslar'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setHistorySegment(key);
                    setHistoryPage(1);
                  }}
                  className={`py-2 px-2 rounded-lg text-[13px] font-semibold truncate transition-colors ${
                    historySegment === key
                      ? 'bg-white text-[#15171C] shadow-xs'
                      : 'text-[#737B89] hover:text-[#15171C]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={historyDateFilter}
                onChange={(e) => {
                  setHistoryDateFilter(e.target.value);
                  setHistoryPage(1);
                }}
                placeholder="Tarix üzrə filtr (məs: 12.2026)"
                aria-label="Tarix üzrə filtr"
                className="flex-1 h-11 px-3.5 rounded-xl bg-[#F0F1F3] text-[14px] text-[#15171C] placeholder:text-[#737B89] focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
              />
              {historyDateFilter && (
                <button
                  type="button"
                  onClick={() => setHistoryDateFilter('')}
                  className="h-11 px-3.5 rounded-xl bg-[#E7E9ED] text-[13px] font-semibold text-[#15171C]"
                >
                  Sıfırla
                </button>
              )}
            </div>

            {pagedHistory.items.length === 0 ? (
              <div className="py-10 text-center text-[14px] text-[#737B89]">
                Seçilmiş filtrə uyğun əməliyyat tapılmadı.
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
                {pagedHistory.items.map((tx) => {
                  const statusMeta = getTxStatusMeta(tx.status);
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setSelectedTx(tx);
                        pushView('history_detail');
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#E7E9ED]/70 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0">
                          {getTxIcon(tx.type)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold text-[#15171C] truncate">
                            {tx.title}
                          </div>
                          <div className="text-[12px] text-[#737B89] tabular-nums mt-0.5">
                            {tx.date} · {tx.time}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[14px] font-bold text-[#15171C] tabular-nums">
                          {formatVirtualAmount(tx.amount, tx.currency)}
                        </div>
                        <div className={`text-[12px] font-semibold mt-0.5 ${statusMeta.className}`}>
                          {statusMeta.label}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {pagedHistory.totalPages > 1 && (
              <div className="flex items-center justify-between pt-1 text-[13px] text-[#737B89]">
                <span>
                  {pagedHistory.safePage} / {pagedHistory.totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={pagedHistory.safePage <= 1}
                    onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                    aria-label="Əvvəlki səhifə"
                    className="w-9 h-9 rounded-lg bg-[#F0F1F3] disabled:opacity-40 flex items-center justify-center text-[#15171C]"
                  >
                    <CaretLeft strokeWidth={2.5} className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={pagedHistory.safePage >= pagedHistory.totalPages}
                    onClick={() =>
                      setHistoryPage((p) => Math.min(pagedHistory.totalPages, p + 1))
                    }
                    aria-label="Növbəti səhifə"
                    className="w-9 h-9 rounded-lg bg-[#F0F1F3] disabled:opacity-40 flex items-center justify-center text-[#15171C]"
                  >
                    <CaretRight strokeWidth={2.5} className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );

      case 'history_detail':
        if (!selectedTx) return null;
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {selectedTx.title}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                
                <span
                  className={`text-[13px] font-semibold ${getTxStatusMeta(selectedTx.status).className}`}
                >
                  {getTxStatusMeta(selectedTx.status).label}
                </span>
              </div>
              <div className="text-[28px] font-extrabold text-[#15171C] tabular-nums">
                {formatVirtualAmount(selectedTx.amount, selectedTx.currency)}
              </div>
            </div>

            <div className="rounded-2xl bg-[#F0F1F3] p-4 space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#737B89]">Tarix</span>
                <span className="font-semibold text-[#15171C] tabular-nums">
                  {selectedTx.date} · {selectedTx.time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737B89]">Referans</span>
                <span className="font-mono font-semibold text-[#15171C]">
                  {selectedTx.referenceCode}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#E2E5EC] text-[#606875] text-[13px] leading-relaxed">
                {selectedTx.note}
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-5">
            <h2 className="text-[26px] sm:text-[28px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.menuSettings}
            </h2>

            {/* Group 1: Main Info */}
            <div className="space-y-2">
              <div className="px-1 text-[13px] font-semibold text-[#737B89]">
                {t.profileModal.groupMainInfo}
              </div>
              <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
                <ProfileMenuRow
                  icon={<User className="w-[24px] h-[24px] text-[#3E4654]" />}
                  title={user.fullName}
                  subtitle={t.profileModal.fieldFullName}
                  onClick={() => pushView('edit_full_name')}
                />
                <ProfileMenuRow
                  icon={
                    <UserCircle className="w-[24px] h-[24px] text-[#087BFF]" />
                  }
                  title={user.username}
                  subtitle={t.profileModal.fieldUsername}
                  onClick={() => pushView('edit_username')}
                />
                <ProfileMenuRow
                  icon={
                    <CalendarBlank className="w-[24px] h-[24px] text-[#3E4654]" />
                  }
                  title={user.birthDate}
                  subtitle={t.profileModal.fieldBirthDate}
                  onClick={() => pushView('edit_birth_date')}
                />
                <ProfileMenuRow
                  icon={<FlagIcon code={user.countryCode} className="w-6 h-6" />}
                  title={currentCountryMeta.names[user.language]}
                  subtitle={t.profileModal.fieldCountry}
                  onClick={() => pushView('edit_country')}
                />
              </div>
            </div>

            {/* Group 2: Contact Info */}
            <div className="space-y-2">
              <div className="px-1 text-[13px] font-semibold text-[#737B89]">
                {t.profileModal.groupContactInfo}
              </div>
              <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
                <ProfileMenuRow
                  icon={<Phone className="w-[24px] h-[24px] text-[#3E4654]" />}
                  title={user.phone}
                  subtitle={
                    user.phoneVerified
                      ? `${t.profileModal.fieldPhone} · ${t.profileModal.verified}`
                      : `${t.profileModal.fieldPhone} · ${t.profileModal.unverified}`
                  }
                  statusIcon={
                    user.phoneVerified ? (
                      <CheckCircle className="w-5 h-5 text-[#00B84F]" />
                    ) : (
                      <WarningCircle className="w-5 h-5 text-[#F59E0B]" />
                    )
                  }
                  onClick={() => pushView('edit_phone')}
                />
                <ProfileMenuRow
                  icon={
                    <EnvelopeSimple
                     
                      className="w-[24px] h-[24px] text-[#087BFF]"
                    />
                  }
                  title={user.email}
                  subtitle={
                    user.emailVerified
                      ? `${t.profileModal.fieldEmail} · ${t.profileModal.verified}`
                      : `${t.profileModal.fieldEmail} · ${t.profileModal.unverified}`
                  }
                  statusIcon={
                    user.emailVerified ? (
                      <CheckCircle className="w-5 h-5 text-[#00B84F]" />
                    ) : (
                      <WarningCircle className="w-5 h-5 text-[#F59E0B]" />
                    )
                  }
                  onClick={() => pushView('edit_email')}
                />
              </div>
            </div>

            {import.meta.env.DEV && <div className="space-y-2">
              <div className="px-1 text-[13px] font-semibold text-[#737B89]">
                {t.profileModal.groupSecurity}
              </div>
              <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
                <ProfileMenuRow
                  icon={<LockKey className="w-[24px] h-[24px] text-[#3E4654]" />}
                  title={t.profileModal.fieldPassword}
                  subtitle="••••••••"
                  onClick={() => pushView('edit_password')}
                />
                <ProfileMenuRow
                  icon={
                    <ShieldCheck className="w-[24px] h-[24px] text-[#087BFF]" />
                  }
                  title={t.profileModal.field2FA}
                  subtitle={
                    user.twoFactorEnabled ? t.profileModal.enabled : t.profileModal.disabled
                  }
                  onClick={() => pushView('two_factor')}
                />
                <ProfileMenuRow
                  icon={<Laptop className="w-[24px] h-[24px] text-[#3E4654]" />}
                  title={t.profileModal.fieldSessions}
                  subtitle={`${sessions.length} ${t.profileModal.sessionsCountSuffix}`}
                  onClick={() => pushView('sessions')}
                />
              </div>
            </div>}

            {/* Group 4: Other Settings */}
            <div className="space-y-2">
              <div className="px-1 text-[13px] font-semibold text-[#737B89]">
                {t.profileModal.groupOther}
              </div>
              <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
                <ProfileMenuRow
                  icon={<Globe className="w-[24px] h-[24px] text-[#087BFF]" />}
                  title={t.profileModal.fieldLanguage}
                  subtitle={currentLangMeta.nativeName}
                  onClick={() => pushView('language')}
                />
                <ProfileMenuRow
                  icon={<Bell className="w-[24px] h-[24px] text-[#3E4654]" />}
                  title={t.profileModal.fieldNotifications}
                  onClick={() => pushView('notifications')}
                />
                <ProfileMenuRow
                  icon={<EyeSlash className="w-[24px] h-[24px] text-[#3E4654]" />}
                  title={t.profileModal.fieldPrivacy}
                  onClick={() => pushView('privacy')}
                />
              </div>
            </div>
          </div>
        );

      case 'security':
        if (import.meta.env.PROD) {
          return <p className="text-sm text-[#606875]">Hesab təhlükəsizliyi xidməti hazırda əlçatan deyil.</p>;
        }
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.menuSecurity}
            </h2>

            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              <ProfileMenuRow
                icon={<LockKey className="w-[24px] h-[24px] text-[#3E4654]" />}
                title={t.profileModal.fieldPassword}
                subtitle="••••••••"
                onClick={() => pushView('edit_password')}
              />
              <ProfileMenuRow
                icon={
                  <ShieldCheck className="w-[24px] h-[24px] text-[#087BFF]" />
                }
                title={t.profileModal.field2FA}
                subtitle={
                  user.twoFactorEnabled ? t.profileModal.enabled : t.profileModal.disabled
                }
                onClick={() => pushView('two_factor')}
              />
              <ProfileMenuRow
                icon={<Laptop className="w-[24px] h-[24px] text-[#3E4654]" />}
                title={t.profileModal.fieldSessions}
                subtitle={`${sessions.length} ${t.profileModal.sessionsCountSuffix}`}
                onClick={() => pushView('sessions')}
              />
            </div>
          </div>
        );

      case 'edit_full_name':
        return renderFieldEditView('fullName', t.profileModal.fieldFullName, 'text');

      case 'edit_username':
        return renderFieldEditView('username', t.profileModal.fieldUsername, 'text');

      case 'edit_birth_date':
        return renderFieldEditView(
          'birthDate',
          t.profileModal.fieldBirthDate,
          'text',
          t.profileModal.editPlaceholderDate
        );

      case 'edit_phone':
        return renderFieldEditView('phone', t.profileModal.fieldPhone, 'tel', '+994 50 000 00 00');

      case 'edit_email':
        return renderFieldEditView('email', t.profileModal.fieldEmail, 'email');

      case 'edit_country':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.fieldCountry}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              {COUNTRY_OPTIONS.map((country) => {
                const active = user.countryCode === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      updateUser({ countryCode: country.code as CountryCode });
                      showToast(t.profileModal.updatedToast, 'success');
                      popView();
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between gap-3 text-left transition-colors ${
                      active ? 'bg-white/70' : 'hover:bg-[#E7E9ED]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <FlagIcon code={country.code} className="w-7 h-7" />
                      <span className="text-[16px] font-semibold text-[#15171C] truncate">
                        {country.names[user.language]}
                      </span>
                    </div>
                    {active && (
                      <span className="w-7 h-7 rounded-full bg-[#087BFF]/15 flex items-center justify-center shrink-0">
                        <Check strokeWidth={2.5} className="w-4 h-4 text-[#087BFF]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'edit_password':
        return (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.fieldPassword}
            </h2>
            <div className="space-y-3">
              <input
                type="password"
                value={currentPass}
                onChange={(e) => {
                  setCurrentPass(e.target.value);
                  if (passError) setPassError(null);
                }}
                placeholder={t.profileModal.passwordCurrent}
                className="w-full h-12 px-4 rounded-xl bg-[#F0F1F3] border border-[#DCE0E6] focus:bg-white text-[15px] text-[#15171C] placeholder:text-[#737B89] focus:outline-none focus:border-[#087BFF]"
              />
              <input
                type="password"
                value={newPass}
                onChange={(e) => {
                  setNewPass(e.target.value);
                  if (passError) setPassError(null);
                }}
                placeholder={t.profileModal.passwordNew}
                className="w-full h-12 px-4 rounded-xl bg-[#F0F1F3] border border-[#DCE0E6] focus:bg-white text-[15px] text-[#15171C] placeholder:text-[#737B89] focus:outline-none focus:border-[#087BFF]"
              />
              <input
                type="password"
                value={confirmPass}
                onChange={(e) => {
                  setConfirmPass(e.target.value);
                  if (passError) setPassError(null);
                }}
                placeholder={t.profileModal.passwordConfirm}
                className="w-full h-12 px-4 rounded-xl bg-[#F0F1F3] border border-[#DCE0E6] focus:bg-white text-[15px] text-[#15171C] placeholder:text-[#737B89] focus:outline-none focus:border-[#087BFF]"
              />
            </div>

            {passError && (
              <p className="text-[13px] font-medium text-[#EF4444]">{passError}</p>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-[13px] bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
            >
              {t.common.save}
            </button>
          </form>
        );

      case 'two_factor':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.field2FA}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] px-4 py-2">
              <CustomToggle
                variant="light"
                checked={user.twoFactorEnabled}
                onChange={(checked) => {
                  updateUser({ twoFactorEnabled: checked });
                  showToast(t.profileModal.updatedToast, 'success');
                }}
                label={t.profileModal.field2FA}
                description={t.profileModal.demoNoteShort}
              />
            </div>
          </div>
        );

      case 'sessions':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.fieldSessions}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              {sessions.map((s) => (
                <div key={s.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 text-[#3E4654]">
                      <Laptop className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#15171C] truncate">
                        {s.device}
                      </div>
                      <div className="text-[12px] text-[#737B89]">
                        {s.location} · {s.lastActive}
                      </div>
                    </div>
                  </div>
                  {s.current ? (
                    <span className="text-[12px] font-semibold text-[#00B84F] shrink-0">
                      {t.profileModal.sessionCurrent}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => terminateSession(s.id)}
                      className="text-[13px] font-semibold text-[#EF4444] hover:underline shrink-0"
                    >
                      {t.profileModal.sessionTerminate}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'language':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.fieldLanguage}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              {LANGUAGE_OPTIONS.map((lang) => {
                const active = user.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      popView();
                    }}
                    className={`w-full px-4 py-4 flex items-center justify-between gap-3 text-left transition-colors ${
                      active ? 'bg-white/70' : 'hover:bg-[#E7E9ED]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <FlagIcon code={lang.code} className="w-7 h-7" />
                      <span className="text-[16px] font-semibold text-[#15171C] truncate">
                        {lang.nativeName}
                      </span>
                    </div>
                    {active && (
                      <span className="w-7 h-7 rounded-full bg-[#087BFF]/15 flex items-center justify-center shrink-0">
                        <Check strokeWidth={2.5} className="w-4 h-4 text-[#087BFF]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.fieldNotifications}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] px-4 py-1 divide-y divide-[#E2E5EC]">
              {(
                [
                  ['system', t.profileModal.notifSystem],
                  ['security', t.profileModal.notifSecurity],
                  ['bonuses', t.profileModal.notifBonuses],
                  ['newGames', t.profileModal.notifNewGames],
                ] as const
              ).map(([key, label]) => (
                <CustomToggle
                  key={key}
                  variant="light"
                  checked={user.notificationPrefs[key]}
                  onChange={(checked) => {
                    updateUser({
                      notificationPrefs: { ...user.notificationPrefs, [key]: checked },
                    });
                    showToast(t.profileModal.updatedToast, 'success');
                  }}
                  label={label}
                />
              ))}
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.fieldPrivacy}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] px-4 py-1 divide-y divide-[#E2E5EC]">
              <CustomToggle
                variant="light"
                checked={user.privacyPrefs.hideOnlineStatus}
                onChange={(checked) => {
                  updateUser({
                    privacyPrefs: { ...user.privacyPrefs, hideOnlineStatus: checked },
                  });
                  showToast(t.profileModal.updatedToast, 'success');
                }}
                label={t.profileModal.privacyHideOnline}
                description={t.profileModal.privacyHideOnlineDesc}
              />
              <CustomToggle
                variant="light"
                checked={user.privacyPrefs.analyticsConsent}
                onChange={(checked) => {
                  updateUser({
                    privacyPrefs: { ...user.privacyPrefs, analyticsConsent: checked },
                  });
                  showToast(t.profileModal.updatedToast, 'success');
                }}
                label={t.profileModal.privacyAnalytics}
                description={t.profileModal.privacyAnalyticsDesc}
              />
            </div>
          </div>
        );

      case 'support':
        return (
          <div className="space-y-4">
            <h2 className="text-[24px] sm:text-[26px] font-bold text-[#15171C] tracking-tight">
              {t.profileModal.menuSupport}
            </h2>
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E2E5EC] overflow-hidden">
              <ProfileMenuRow
                icon={<Headset className="w-[25px] h-[25px] text-[#087BFF]" />}
                title={t.liveSupport.siteChatTitle}
                subtitle={t.liveSupport.siteChatDesc}
                onClick={() => pushView('support_chat')}
              />
              <ProfileMenuRow
                icon={<WhatsAppBrandIcon className="w-7 h-7" />}
                title={t.liveSupport.whatsappTitle}
                subtitle={t.liveSupport.whatsappDesc}
                onClick={() => {
                  const url = brandConfig.socialLinks.whatsapp;
                  if (!url) {
                    showToast(t.liveSupport.whatsappUnconfigured, 'info');
                    return;
                  }
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
              />
            </div>
            <div className="rounded-2xl bg-[#F0F1F3] p-4 flex items-start gap-3 text-[13px] text-[#606875]">
              <Info className="w-5 h-5 text-[#087BFF] shrink-0 mt-0.5" />
              <span>{t.liveSupport.description}</span>
            </div>
          </div>
        );

      case 'support_chat':
        return (
          <div className="space-y-3">
            <h2 className="text-[22px] sm:text-[24px] font-bold text-[#15171C] tracking-tight">
              {t.liveSupport.siteChatTitle}
            </h2>
            <SupportChatBody variant="light" />
          </div>
        );
    }
  };

  return (
    <ModalShell
      open={profileModalOpen}
      onClose={handleClose}
      title={t.profileModal.title}
      variant="light"
      maxWidthClass="max-w-[500px]"
      headerLeft={headerBackButton}
      hideTitleOnSubView={currentView !== 'root'}
    >
      <div key={currentView} className="modal-view-enter">
        {renderCurrentView()}
      </div>
    </ModalShell>
  );
};

interface ProfileMenuRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  rightBadge?: string;
  statusIcon?: React.ReactNode;
  danger?: boolean;
  onClick: () => void;
}

const ProfileMenuRow: React.FC<ProfileMenuRowProps> = ({
  icon,
  title,
  subtitle,
  rightBadge,
  statusIcon,
  danger = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full min-h-[72px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#E7E9ED]/65 transition-colors"
  >
    <div className="flex items-center gap-3.5 min-w-0">
      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {icon}
      </div>
      <div className="min-w-0">
        <div
          className={`text-[16px] sm:text-[17px] font-bold leading-snug truncate ${
            danger ? 'text-[#EF4444]' : 'text-[#15171C]'
          }`}
        >
          {title}
        </div>
        {subtitle && (
          <div className="text-[13px] sm:text-[14px] text-[#737B89] mt-0.5 truncate">
            {subtitle}
          </div>
        )}
      </div>
    </div>

    <div className="flex items-center gap-2 shrink-0">
      {statusIcon}
      {rightBadge && (
        <span className="px-2.5 py-1 rounded-lg bg-white text-[12px] font-bold text-[#15171C]">
          {rightBadge}
        </span>
      )}
      <CaretRight strokeWidth={2.5} className="w-[18px] h-[18px] text-[#737B89]" />
    </div>
  </button>
);
