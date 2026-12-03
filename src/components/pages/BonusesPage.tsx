import React, { useMemo, useState } from 'react';
import { Gift, Ticket } from 'lucide-react';
import { BonusItem, BonusStatus } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { ModalShell } from '../ui/ModalShell';
import { SafeImage } from '../ui/SafeImage';

export const BonusesPage: React.FC = () => {
  const { bonuses, activateBonus, setBonusCodeModalOpen, t } = usePlatform();
  const [activeTab, setActiveTab] = useState<BonusStatus>(BonusStatus.AVAILABLE);
  const [termsBonus, setTermsBonus] = useState<BonusItem | null>(null);

  const filteredBonuses = useMemo(
    () => bonuses.filter((b) => b.status === activeTab),
    [bonuses, activeTab]
  );

  const tabs: Array<{ id: BonusStatus; label: string }> = [
    { id: BonusStatus.AVAILABLE, label: t.bonuses.tabAvailable },
    { id: BonusStatus.ACTIVE, label: t.bonuses.tabActive },
    { id: BonusStatus.USED, label: t.bonuses.tabUsed },
    { id: BonusStatus.EXPIRED, label: t.bonuses.tabExpired },
  ];

  const getStatusText = (status: BonusStatus) => {
    switch (status) {
      case BonusStatus.AVAILABLE:
        return t.bonuses.statusAvailable;
      case BonusStatus.ACTIVE:
        return t.bonuses.statusActive;
      case BonusStatus.USED:
        return t.bonuses.statusUsed;
      case BonusStatus.EXPIRED:
        return t.bonuses.statusExpired;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
            {t.bonuses.title}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">{t.bonuses.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setBonusCodeModalOpen(true)}
          className="h-11 px-5 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
        >
          <Ticket className="w-5 h-5" />
          <span>{t.bonuses.enterCode}</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`h-10 px-4 rounded-xl text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === tab.id
                ? 'bg-[#087BFF] text-white'
                : 'bg-[#24262A] text-[#B4BAC6] hover:text-[#F5F6F8] hover:bg-[#2C2E32]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bonus Cards with Realistic Studio Photography */}
      {filteredBonuses.length === 0 ? (
        <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] py-14 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#24262A] border border-[#303238] flex items-center justify-center text-[#087BFF] mx-auto mb-3">
            <Gift className="w-8 h-8" />
          </div>
          <div className="text-[18px] font-bold text-[#F5F6F8]">{t.bonuses.emptyTitle}</div>
          <p className="text-[14px] text-[#B4BAC6] mt-1.5">{t.bonuses.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredBonuses.map((bonus) => (
            <div
              key={bonus.id}
              className="rounded-2xl bg-[#1C1D20] border border-[#303238] overflow-hidden flex flex-col group"
            >
              {/* Photo Header (clean lighter overlay) */}
              <div className="relative aspect-[16/9] bg-[#24262A] overflow-hidden border-b border-[#303238]">
                <SafeImage
                  src={bonus.image}
                  alt={bonus.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1C1D20]/90 via-[#1C1D20]/30 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[12px] font-medium text-[#D6DBE5]">
                      {getStatusText(bonus.status)} · {bonus.validUntil} {t.bonuses.untilPrefix}
                    </div>
                    <div className="text-[22px] font-extrabold text-[#FFFFFF] tabular-nums mt-0.5 leading-tight">
                      {bonus.rewardLabel}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8] leading-snug">
                    {bonus.title}
                  </h2>
                  <p className="text-[14px] text-[#B4BAC6] mt-2 leading-relaxed">
                    {bonus.description}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  {bonus.status === BonusStatus.AVAILABLE && (
                    <button
                      type="button"
                      onClick={() => activateBonus(bonus.id)}
                      className="flex-1 h-11 rounded-xl bg-[#00B84F] hover:bg-[#00A344] text-white text-[14px] font-semibold transition-colors"
                    >
                      {t.bonuses.activateDemo}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTermsBonus(bonus)}
                    className="flex-1 h-11 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[14px] font-semibold text-[#F5F6F8] transition-colors"
                  >
                    {t.bonuses.viewTerms}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Terms Modal */}
      <ModalShell
        open={Boolean(termsBonus)}
        onClose={() => setTermsBonus(null)}
        title={termsBonus ? termsBonus.title : ''}
        variant="dark"
        maxWidthClass="max-w-[480px]"
      >
        {termsBonus && (
          <div className="space-y-4 text-[14px]">
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#303238]">
              <SafeImage
                src={termsBonus.image}
                alt={termsBonus.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl bg-[#24262A] border border-[#303238] p-4 space-y-1.5">
              <div className="text-[13px] text-[#B4BAC6]">{t.bonuses.rewardLabel}</div>
              <div className="text-[20px] font-bold text-[#F5F6F8]">{termsBonus.rewardLabel}</div>
              <div className="text-[13px] text-[#858D9B]">
                {t.bonuses.deadlineLabel}: {termsBonus.validUntil}
              </div>
            </div>
            <p className="text-[14px] text-[#C2C8D3] leading-relaxed">{termsBonus.terms}</p>
            <button
              type="button"
              onClick={() => setTermsBonus(null)}
              className="w-full h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold"
            >
              {t.bonuses.close}
            </button>
          </div>
        )}
      </ModalShell>
    </div>
  );
};
