import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft as CaretLeft,
  ChevronRight as CaretRight,
  Gift,
  Sparkles as Sparkle,
  Ticket,
  Wallet,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { TransactionItem, TransactionStatus, TransactionType } from '../../types';
import {
  filterTransactions,
  formatVirtualAmount,
  paginateItems,
  TransactionSegmentFilter,
} from '../../utils/platformLogic';
import { ModalShell } from '../ui/ModalShell';

export const TransactionHistoryModal: React.FC = () => {
  const { historyModalOpen, setHistoryModalOpen, historyInitialTab, transactions } =
    usePlatform();

  const [segment, setSegment] = useState<TransactionSegmentFilter>(historyInitialTab);
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  useEffect(() => {
    setSegment(historyInitialTab);
    setPage(1);
  }, [historyInitialTab, historyModalOpen]);

  const filtered = useMemo(
    () => filterTransactions(transactions, segment, dateFilter),
    [transactions, segment, dateFilter]
  );

  const paged = useMemo(() => paginateItems(filtered, page, 5), [filtered, page]);

  const getStatusMeta = (status: TransactionStatus) => {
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

  const getTypeIcon = (type: TransactionType) => {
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

  return (
    <ModalShell
      open={historyModalOpen}
      onClose={() => {
        setSelectedTx(null);
        setHistoryModalOpen(false);
      }}
      title={selectedTx ? 'Əməliyyat detalları' : 'Əməliyyat tarixçəsi'}
      variant="light"
      maxWidthClass="max-w-[520px]"
    >
      {selectedTx ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setSelectedTx(null)}
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#087BFF] hover:text-[#006BE6]"
          >
            <CaretLeft strokeWidth={2.5} className="w-[18px] h-[18px]" />
            <span>Siyahıya qayıt</span>
          </button>

          <div className="rounded-2xl bg-[#F0F1F3] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#737B89]">Məbləğ</span>
              <span className={`text-[13px] font-semibold ${getStatusMeta(selectedTx.status).className}`}>
                {getStatusMeta(selectedTx.status).label}
              </span>
            </div>
            <div className="text-[26px] font-extrabold text-[#15171C] tabular-nums">
              {formatVirtualAmount(selectedTx.amount, selectedTx.currency)}
            </div>
            <div className="text-[15px] font-semibold text-[#15171C]">{selectedTx.title}</div>
          </div>

          <div className="rounded-2xl bg-[#F0F1F3] p-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#737B89]">Tarix və saat</span>
              <span className="font-semibold text-[#15171C] tabular-nums">
                {selectedTx.date} · {selectedTx.time}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#737B89]">Referans kodu</span>
              <span className="font-mono font-semibold text-[#15171C]">
                {selectedTx.referenceCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#737B89]">Rejim</span>
              <span className="font-semibold text-[#15171C]">Virtual balans</span>
            </div>
            <div className="pt-2 border-t border-[#E7E9ED] text-[#606875] leading-relaxed">
              {selectedTx.note}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Segmented Control */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0F1F3]">
            {(
              [
                ['all', 'Hamısı'],
                ['balance', 'Balans dəyişiklikləri'],
                ['bonuses', 'Bonuslar'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSegment(key);
                  setPage(1);
                }}
                className={`py-2 px-2 rounded-lg text-[13px] font-semibold truncate transition-colors ${
                  segment === key
                    ? 'bg-white text-[#15171C] shadow-xs'
                    : 'text-[#606875] hover:text-[#15171C]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              placeholder="Tarix üzrə filtr (məs: 12.2026)"
              aria-label="Tarix üzrə filtr"
              className="flex-1 h-11 px-3.5 rounded-xl bg-[#F0F1F3] text-[14px] text-[#15171C] placeholder:text-[#737B89] focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="h-11 px-3.5 rounded-xl bg-[#E7E9ED] text-[13px] font-semibold text-[#15171C]"
              >
                Sıfırla
              </button>
            )}
          </div>

          {/* Rows */}
          {paged.items.length === 0 ? (
            <div className="py-10 text-center text-[14px] text-[#737B89]">
              Seçilmiş filtrə uyğun əməliyyat tapılmadı.
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F0F1F3] divide-y divide-[#E7E9ED] overflow-hidden">
              {paged.items.map((tx) => {
                const statusMeta = getStatusMeta(tx.status);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setSelectedTx(tx)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#E7E9ED]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0">
                        {getTypeIcon(tx.type)}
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

          {/* Pagination */}
          {paged.totalPages > 1 && (
            <div className="flex items-center justify-between pt-1 text-[13px] text-[#737B89]">
              <span>
                Səhifə {paged.safePage} / {paged.totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={paged.safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Əvvəlki səhifə"
                  className="w-9 h-9 rounded-lg bg-[#F0F1F3] disabled:opacity-40 flex items-center justify-center text-[#15171C]"
                >
                  <CaretLeft strokeWidth={2.5} className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={paged.safePage >= paged.totalPages}
                  onClick={() => setPage((p) => Math.min(paged.totalPages, p + 1))}
                  aria-label="Növbəti səhifə"
                  className="w-9 h-9 rounded-lg bg-[#F0F1F3] disabled:opacity-40 flex items-center justify-center text-[#15171C]"
                >
                  <CaretRight strokeWidth={2.5} className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </ModalShell>
  );
};
