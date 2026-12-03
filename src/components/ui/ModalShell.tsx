import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  variant?: 'light' | 'dark';
  maxWidthClass?: string;
  mobileBottomSheet?: boolean;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  hideTitleOnSubView?: boolean;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  onClose,
  title,
  children,
  variant = 'light',
  maxWidthClass = 'max-w-[500px]',
  mobileBottomSheet = true,
  headerLeft,
  headerRight,
  hideTitleOnSubView = false,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const isLight = variant === 'light';

  return (
    <div
      className={`fixed inset-0 z-50 flex ${
        mobileBottomSheet ? 'items-end sm:items-center' : 'items-center'
      } justify-center bg-black/70 backdrop-blur-[3px] p-0 sm:p-4 transition-opacity duration-200`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden transition-transform duration-200 ${
          mobileBottomSheet ? 'rounded-t-[28px] sm:rounded-[28px]' : 'rounded-[28px]'
        } ${
          isLight
            ? 'bg-white text-[#15171C] shadow-2xl'
            : 'bg-[#1C1D20] text-[#F5F6F8] border border-[#303238] shadow-2xl'
        }`}
      >
        {mobileBottomSheet && (
          <div className="sm:hidden flex justify-center pt-3 pb-1 shrink-0">
            <div
              className={`w-10 h-1 rounded-full ${
                isLight ? 'bg-[#E7E9ED]' : 'bg-[#303238]'
              }`}
            />
          </div>
        )}

        <div
          className={`flex items-center justify-between px-6 pt-5 pb-3 shrink-0 ${
            headerLeft || hideTitleOnSubView
              ? ''
              : isLight
              ? 'border-b border-[#F0F1F3]'
              : 'border-b border-[#303238]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
            {headerLeft ? (
              headerLeft
            ) : (
              <h2 className="text-[28px] sm:text-[30px] font-bold tracking-tight leading-tight truncate">
                {title}
              </h2>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              aria-label="Pəncərəni bağla"
              className={`w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] ${
                isLight
                  ? 'bg-[#F0F1F3] text-[#606875] hover:bg-[#E7E9ED] hover:text-[#15171C]'
                  : 'bg-[#24262A] text-[#B4BAC6] hover:bg-[#2C2E32] hover:text-[#F5F6F8]'
              }`}
            >
              <X strokeWidth={2.5} className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        <div
          className={`overflow-y-auto px-6 pb-6 pt-3 flex-1 ${
            isLight ? 'custom-scrollbar-light' : 'custom-scrollbar'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
