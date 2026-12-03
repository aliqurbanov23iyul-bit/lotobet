import React from 'react';
import { CheckCircle, Info, TriangleAlert as Warning, CircleAlert as WarningCircle } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = usePlatform();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 w-max max-w-[90vw] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle
            : toast.tone === 'error'
            ? WarningCircle
            : toast.tone === 'warning'
            ? Warning
            : Info;
        const iconColor =
          toast.tone === 'success'
            ? 'text-[#00B84F]'
            : toast.tone === 'error'
            ? 'text-[#EF4444]'
            : toast.tone === 'warning'
            ? 'text-[#F59E0B]'
            : 'text-[#087BFF]';

        return (
          <div
            key={toast.id}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#24262A] border border-[#303238] text-[#F5F6F8] text-[14px] font-medium shadow-lg pointer-events-auto transition-all duration-200"
          >
            <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} />
            <span>{toast.text}</span>
          </div>
        );
      })}
    </div>
  );
};
