import React from 'react';
import { Check, Crown, Diamond, Medal, ShieldCheck, Star } from 'lucide-react';
import { VIP_CLUB_HERO_IMAGE, VIP_TIERS } from '../../config/seedData';
import { usePlatform } from '../../context/PlatformContext';
import { VipTier } from '../../types';
import { SafeImage } from '../ui/SafeImage';

export const VipClubPage: React.FC = () => {
  const { user, t } = usePlatform();

  const getTierIcon = (id: VipTier['id'], color: string) => {
    const props = { weight: 'duotone' as const, className: 'w-7 h-7', style: { color } };
    switch (id) {
      case 'bronze':
        return <ShieldCheck {...props} />;
      case 'silver':
        return <Medal {...props} />;
      case 'gold':
        return <Star {...props} />;
      case 'platinum':
        return <Crown {...props} />;
      case 'diamond':
        return <Diamond {...props} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Large Realistic VIP Club Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-[#1C1D20] border border-[#303238] min-h-[220px] sm:min-h-[260px] flex items-end sm:items-center">
        <SafeImage
          src={VIP_CLUB_HERO_IMAGE}
          alt={t.vip.title}
          priority
          className="absolute inset-0 w-full h-full object-cover object-[center_22%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#141414]/88 via-[#141414]/48 to-transparent sm:bg-gradient-to-r sm:from-[#141414]/88 sm:via-[#141414]/48 sm:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-xl space-y-2.5">
            <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
              {t.vip.heroHeadline}
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#D2D7E2] leading-relaxed">
              {t.vip.heroDescription}
            </p>
          </div>

          <div className="rounded-2xl bg-[#1C1D20]/90 backdrop-blur-md border border-[#303238] px-5 py-3.5 shrink-0 self-start sm:self-center">
            <div className="text-[12px] text-[#B4BAC6]">{t.vip.currentTier}</div>
            <div className="text-[18px] font-bold text-[#F5F6F8] uppercase mt-0.5">
              {user.vipTier}
            </div>
          </div>
        </div>
      </div>

      {/* Five VIP Tier Cards with Distinct Photo Headers & Metallic Styling */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 sm:gap-5">
        {VIP_TIERS.map((tier) => {
          const isCurrent = user.vipTier === tier.id;
          return (
            <div
              key={tier.id}
              className={`rounded-2xl bg-[#1C1D20] border overflow-hidden flex flex-col transition-colors ${
                isCurrent ? 'border-[#087BFF]' : 'border-[#303238]'
              }`}
            >
              {/* Tier Visual Photo Header */}
              <div className="relative h-32 bg-[#24262A] overflow-hidden border-b border-[#303238]">
                <SafeImage
                  src={tier.image}
                  alt={tier.name}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1C1D20]/90 via-[#1C1D20]/30 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-3.5 flex items-center justify-between gap-2">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/15"
                    style={{ backgroundColor: tier.surfaceTint }}
                  >
                    {getTierIcon(tier.id, tier.accentColor)}
                  </div>
                  {isCurrent && (
                    <span className="text-[12px] font-semibold text-[#087BFF] bg-[#141414]/90 px-2.5 py-1 rounded-lg border border-[#087BFF]/40">
                      {t.vip.currentBadge}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col space-y-4">
                <div>
                  <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8]">
                    {tier.name}
                  </h2>
                  <div className="text-[13px] text-[#B4BAC6] mt-0.5">{tier.thresholdLabel}</div>
                </div>

                <ul className="space-y-2.5 pt-3 border-t border-[#303238]">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-[14px] text-[#C2C8D3]">
                      <Check
                        strokeWidth={2.5}
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: tier.accentColor }}
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
