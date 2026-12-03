import React, { useRef, useState } from 'react';
import { CheckCircle, Info, Sparkles as Sparkle } from 'lucide-react';
import { WHEEL_SEGMENTS } from '../../config/seedData';
import { usePlatform } from '../../context/PlatformContext';
import { WheelSegment } from '../../types';
import { calculateWheelTargetAngle } from '../../utils/platformLogic';
import { ModalShell } from '../ui/ModalShell';
import { platformRequest, PlatformRequestError, type WheelEntry } from '../../services/platform';

export const FreeMoneyPage: React.FC = () => {
  const { account, setAccount, navigate, t } = usePlatform();
  const [message, setMessage] = useState('');
  const pendingSpin = useRef<string | null>(null);
  const running = useRef(false);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonSegment, setWonSegment] = useState<WheelSegment | null>(null);
  const [resultModalOpen, setResultModalOpen] = useState(false);

  const sliceAngle = 360 / WHEEL_SEGMENTS.length;

  const eligible = account?.wheelEligible === true;
  const handleSpin = async () => {
    if (!account || !eligible || running.current) return;
    running.current = true;
    setMessage('');
    pendingSpin.current ??= crypto.randomUUID();
    try {
      const result = await platformRequest<{
        segment: number; virtual_cents: number; bonus_cents: number; free_spins: number;
        wheel_eligible: boolean; wheel_history: WheelEntry[];
      }>('/api/wheel/spin', 'POST', { requestId: pendingSpin.current });
      const index = result.segment - 1;
      const segment = WHEEL_SEGMENTS[index];
      if (!segment) throw new Error('Invalid segment');
      pendingSpin.current = null;
      setSpinning(true);
      setRotation(calculateWheelTargetAngle(rotation, index, WHEEL_SEGMENTS.length, 5));
      setAccount({ ...account, virtualBalance: result.virtual_cents / 100, bonusBalance: result.bonus_cents / 100,
        freeSpins: result.free_spins, wheelEligible: result.wheel_eligible, wheelHistory: result.wheel_history });
      window.setTimeout(() => {
        setSpinning(false);
        setWonSegment(segment);
        setResultModalOpen(true);
        running.current = false;
      }, 3200);
    } catch (reason) {
      running.current = false;
      if (reason instanceof PlatformRequestError && reason.status === 403) {
        pendingSpin.current = null;
        setAccount({ ...account, wheelEligible: false });
      }
      setMessage('Çarx hazırda çevrilə bilmədi. Uyğun mədaxili və bağlantını yoxla.');
    }
  };

  const describeArc = (cx: number, cy: number, r: number, startDeg: number, endDeg: number) => {
    const startRad = ((startDeg - 90) * Math.PI) / 180;
    const endRad = ((endDeg - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
          {t.freeMoney.title}
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">Hər təsdiqlənmiş, ən azı 17 ₼ mədaxil bir çevirmə haqqı açır.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-2xl bg-[#1C1D20] border border-[#303238] p-6 sm:p-8 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="relative w-full max-w-72 sm:max-w-88 aspect-square flex items-center justify-center">
            <div
              className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#F5F6F8] drop-shadow"
              aria-hidden="true"
            />

            <div className="w-full h-full rounded-full p-2.5 bg-gradient-to-b from-[#2C2E32] to-[#17181A] border border-[#303238] shadow-2xl relative">
              <svg
                viewBox="0 0 320 320"
                className="w-full h-full rounded-full"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning
                    ? 'transform 3.1s cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
                }}
                aria-label={t.freeMoney.title}
              >
                {WHEEL_SEGMENTS.map((seg, i) => {
                  const start = i * sliceAngle;
                  const end = start + sliceAngle;
                  const mid = start + sliceAngle / 2;
                  const midRad = ((mid - 90) * Math.PI) / 180;
                  const tx = 160 + 96 * Math.cos(midRad);
                  const ty = 160 + 96 * Math.sin(midRad);

                  return (
                    <g key={seg.id}>
                      <path
                        d={describeArc(160, 160, 156, start, end)}
                        fill={seg.color}
                        stroke="#1C1D20"
                        strokeWidth="2"
                      />
                      <text
                        x={tx}
                        y={ty}
                        fill="#FFFFFF"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${mid}, ${tx}, ${ty})`}
                      >
                        {seg.label}
                      </text>
                    </g>
                  );
                })}
                <circle cx="160" cy="160" r="34" fill="#17181A" stroke="#303238" strokeWidth="3" />
              </svg>

              <button
                type="button"
                disabled={spinning || !eligible}
                onClick={handleSpin}
                aria-label={t.freeMoney.spinBtn}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#087BFF] hover:bg-[#006BE6] disabled:opacity-70 text-white text-[13px] font-bold shadow-lg border-2 border-[#1C1D20] flex items-center justify-center transition-colors"
              >
                {spinning ? '...' : t.freeMoney.spinShort}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={spinning || !eligible}
            onClick={handleSpin}
            className="mt-6 h-12 px-7 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] disabled:opacity-60 text-white text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Sparkle className="w-5 h-5" />
            <span>{spinning ? t.freeMoney.spinningBtn : t.freeMoney.spinBtn}</span>
          </button>
          {!eligible && <div className="mt-3 text-center text-sm text-[#B4BAC6]">
            {account ? 'Uyğun, təsdiqlənmiş mədaxil yoxdur.' : <button type="button" className="text-[#9ACDFF] underline" onClick={() => navigate('/login')}>Hesaba daxil ol</button>}
          </div>}
          {message && <p role="alert" className="mt-3 text-sm text-[#FCA5A5]">{message}</p>}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#1C1D20] border border-[#303238] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-[18px] sm:text-[20px] font-bold text-[#F5F6F8]">
              {t.freeMoney.oddsTitle}
            </h2>
            <p className="text-[14px] text-[#B4BAC6] mt-1">{t.freeMoney.oddsSubtitle}</p>
          </div>

          <div className="divide-y divide-[#303238] border border-[#303238] rounded-xl overflow-hidden bg-[#17181A]">
            {WHEEL_SEGMENTS.map((seg) => (
              <div
                key={seg.id}
                className="px-4 py-3 flex items-center justify-between text-[14px]"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-3.5 h-3.5 rounded-sm shrink-0"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-[#F5F6F8]">{seg.label}</span>
                </div>
                <span className="text-[14px] font-semibold text-[#B4BAC6] tabular-nums">
                  {seg.probability}%
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#24262A] border border-[#303238] p-4 flex items-start gap-3 text-[13px] text-[#B4BAC6] leading-relaxed">
            <Info className="w-5 h-5 text-[#087BFF] shrink-0 mt-0.5" />
            <span>Hesabın virtual balansı və bonusları mədaxil kimi sayılmır.</span>
          </div>
        </div>
      </div>

      <ModalShell
        open={resultModalOpen}
        onClose={() => setResultModalOpen(false)}
        title={t.freeMoney.modalTitle}
        variant="light"
        maxWidthClass="max-w-[420px]"
      >
        {wonSegment && (
          <div className="text-center space-y-4 py-2">
            <div className="w-14 h-14 rounded-2xl bg-[#00B84F]/15 text-[#00B84F] flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <div className="text-[13px] text-[#606875]">{t.freeMoney.wonLabel}</div>
              <div className="text-[26px] font-extrabold text-[#15171C] mt-1 tabular-nums">
                {wonSegment.label}
              </div>
              <p className="text-[14px] text-[#606875] mt-2">{t.freeMoney.wonDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => setResultModalOpen(false)}
              className="w-full h-12 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-[15px] font-semibold"
            >
              {t.freeMoney.continueBtn}
            </button>
          </div>
        )}
      </ModalShell>
    </div>
  );
};
