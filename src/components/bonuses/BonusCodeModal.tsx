import React, { useState } from 'react';
import { CheckCircle, Ticket } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { validateBonusCode } from '../../utils/platformLogic';
import { ModalShell } from '../ui/ModalShell';

export const BonusCodeModal: React.FC = () => {
  const {
    bonusCodeModalOpen,
    setBonusCodeModalOpen,
    adjustDemoBalance,
    addDemoSpins,
    showToast,
  } = usePlatform();

  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateBonusCode(code);
    setFeedback({ ok: res.valid, msg: res.message });
    if (res.valid) {
      if (res.rewardAmount > 0) {
        adjustDemoBalance(res.rewardAmount, `Promo kod: ${code.trim().toUpperCase()}`, true);
      }
      if (res.rewardSpins > 0) {
        addDemoSpins(res.rewardSpins, `Promo kod: ${code.trim().toUpperCase()}`);
      }
      showToast(res.message, 'success');
      setCode('');
    }
  };

  return (
    <ModalShell
      open={bonusCodeModalOpen}
      onClose={() => {
        setFeedback(null);
        setBonusCodeModalOpen(false);
      }}
      title="Bonus kodu daxil et"
      variant="light"
      maxWidthClass="max-w-[460px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
            htmlFor="bonus-code-input"
            className="text-[13px] font-semibold text-[#606875] block mb-1.5"
          >
            Promo / Bonus kodu
          </label>
          <input
            id="bonus-code-input"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Bonus kodu"
            className="w-full h-12 px-4 rounded-xl bg-[#F0F1F3] border border-[#DCE0E6] focus:bg-white text-[15px] font-mono uppercase text-[#15171C] placeholder:normal-case placeholder:font-sans placeholder:text-[#737B89] focus:outline-none focus:border-[#087BFF]"
          />
        </div>

        {feedback && (
          <div
            className={`rounded-xl p-3.5 text-[13px] font-medium flex items-center gap-2 ${
              feedback.ok
                ? 'bg-[#00B84F]/10 text-[#00A344]'
                : 'bg-[#EF4444]/10 text-[#EF4444]'
            }`}
          >
            {feedback.ok && <CheckCircle className="w-5 h-5 shrink-0" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        <button
          type="submit"
          className="w-full h-12 rounded-[13px] bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold transition-colors"
        >
          Kodu aktivləşdir
        </button>
      </form>
    </ModalShell>
  );
};
