import React from 'react';
import {
  Gift,
  Headset,
  Sparkles as Sparkle,
  Wallet,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatVirtualAmount } from '../../utils/platformLogic';
import { ModalShell } from '../ui/ModalShell';

export const WalletModal: React.FC = () => {
  const {
    walletModalOpen,
    setWalletModalOpen,
    user,
    openHistoryModal,
    setSupportDrawerOpen,
    navigate,
    t,
  } = usePlatform();

  return (
    <ModalShell
      open={walletModalOpen}
      onClose={() => setWalletModalOpen(false)}
      title={t.profileModal.accountLabel}
      variant="light"
      maxWidthClass="max-w-[490px]"
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F0F1F3] p-5 space-y-3">
          <div className="flex items-center justify-between text-[13px] text-[#737B89]">
            <span className="font-medium">{t.profileModal.accountLabel}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#00B84F]/15 text-[#00B84F] flex items-center justify-center shrink-0">
              <Wallet className="w-[26px] h-[26px]" />
            </div>
            <div className="text-[26px] sm:text-[28px] font-extrabold text-[#15171C] tabular-nums tracking-tight">
              {formatVirtualAmount(user.virtualBalance, user.currency)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setWalletModalOpen(false);
                navigate('/free-money');
              }}
              className="h-12 rounded-[13px] bg-[#00B84F] hover:bg-[#00A344] text-white text-[15px] font-semibold transition-colors"
            >
              {t.nav.freeMoney}
            </button>
            <button
              type="button"
              onClick={() => {
                setWalletModalOpen(false);
                openHistoryModal('all');
              }}
              className="h-12 rounded-[13px] bg-white hover:bg-[#FAFAFB] border border-[#E2E5EC] text-[#17191D] text-[15px] font-semibold transition-colors"
            >
              {t.profileModal.menuHistory}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#F0F1F3] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[13px] text-[#737B89]">
              <Gift className="w-[18px] h-[18px] text-[#087BFF]" />
              <span>Bonus balansı</span>
            </div>
            <div className="text-[17px] font-bold text-[#15171C] tabular-nums">
              {formatVirtualAmount(user.bonusBalance, user.currency)}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F0F1F3] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[13px] text-[#737B89]">
              <Sparkle className="w-[18px] h-[18px] text-[#00B84F]" />
              <span>Pulsuz fırlatma</span>
            </div>
            <div className="text-[17px] font-bold text-[#15171C] tabular-nums">
              {user.demoFreeSpins} ədəd
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setWalletModalOpen(false);
            setSupportDrawerOpen(true);
          }}
          className="w-full h-11 rounded-[13px] bg-[#F0F1F3] hover:bg-[#E7E9ED] text-[#15171C] text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Headset className="w-[18px] h-[18px] text-[#087BFF]" />
          <span>{t.nav.support}</span>
        </button>
      </div>
    </ModalShell>
  );
};
