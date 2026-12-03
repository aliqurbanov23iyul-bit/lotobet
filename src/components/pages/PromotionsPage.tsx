import React, { useState } from 'react';
import { CalendarDays as CalendarBlank, Megaphone } from 'lucide-react';
import { PromotionItem } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { ModalShell } from '../ui/ModalShell';
import { SafeImage } from '../ui/SafeImage';

export const PromotionsPage: React.FC = () => {
  const { promotions, t } = usePlatform();
  const [filter, setFilter] = useState<'active' | 'inactive'>('active');
  const [selectedPromo, setSelectedPromo] = useState<PromotionItem | null>(null);

  const visiblePromos = promotions.filter((p) =>
    filter === 'active' ? p.active : !p.active
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
            {t.promotions.title}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">
            {t.promotions.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#1C1D20] border border-[#303238] w-fit">
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
              filter === 'active' ? 'bg-[#087BFF] text-white' : 'text-[#B4BAC6] hover:text-white'
            }`}
          >
            {t.promotions.activeTab}
          </button>
          <button
            type="button"
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
              filter === 'inactive' ? 'bg-[#087BFF] text-white' : 'text-[#B4BAC6] hover:text-white'
            }`}
          >
            {t.promotions.archiveTab}
          </button>
        </div>
      </div>

      {visiblePromos.length === 0 ? (
        <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] py-14 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#24262A] border border-[#303238] flex items-center justify-center text-[#087BFF] mx-auto mb-3">
            <Megaphone className="w-8 h-8" />
          </div>
          <div className="text-[18px] font-bold text-[#F5F6F8]">
            {filter === 'inactive' ? t.promotions.emptyArchive : t.promotions.emptyActive}
          </div>
          <p className="text-[14px] text-[#B4BAC6] mt-1.5">{t.promotions.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visiblePromos.map((promo) => (
            <div
              key={promo.id}
              className="rounded-2xl bg-[#1C1D20] border border-[#303238] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] bg-[#24262A] overflow-hidden relative">
                <SafeImage
                  src={promo.image}
                  alt={promo.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-[13px] text-[#B4BAC6]">
                    <span className="font-medium text-[#D6DBE5]">{promo.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <CalendarBlank className="w-4 h-4 text-[#087BFF]" />
                      {promo.startDate} — {promo.endDate}
                    </span>
                  </div>
                  <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8] mt-2 leading-snug">
                    {promo.title}
                  </h2>
                  <p className="text-[14px] text-[#B4BAC6] mt-2 line-clamp-2 leading-relaxed">
                    {promo.shortDescription}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPromo(promo)}
                  className="w-full h-11 rounded-xl bg-[#24262A] hover:bg-[#087BFF] border border-[#303238] hover:border-[#087BFF] text-[14px] font-semibold text-[#F5F6F8] transition-colors"
                >
                  {t.promotions.detailsBtn}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalShell
        open={Boolean(selectedPromo)}
        onClose={() => setSelectedPromo(null)}
        title={selectedPromo ? selectedPromo.title : ''}
        variant="dark"
        maxWidthClass="max-w-[520px]"
      >
        {selectedPromo && (
          <div className="space-y-4">
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#303238]">
              <SafeImage
                src={selectedPromo.image}
                alt={selectedPromo.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-[13px] text-[#B4BAC6] tabular-nums">
              {t.promotions.periodLabel}: {selectedPromo.startDate} — {selectedPromo.endDate}
            </div>
            <p className="text-[15px] text-[#F5F6F8] leading-relaxed">{selectedPromo.fullDetails}</p>
            <button
              type="button"
              onClick={() => setSelectedPromo(null)}
              className="w-full h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold"
            >
              {t.promotions.closeBtn}
            </button>
          </div>
        )}
      </ModalShell>
    </div>
  );
};
