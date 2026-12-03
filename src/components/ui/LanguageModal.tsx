import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';
import { FlagIcon } from './Flags';

export const LanguageModal: React.FC = () => {
  const { languageModalOpen, setLanguageModalOpen, user, setLanguage, t } = usePlatform();

  useEffect(() => {
    if (!languageModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLanguageModalOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [languageModalOpen, setLanguageModalOpen]);

  if (!languageModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[3px] p-4 transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setLanguageModalOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.languageModal.title}
    >
      <div className="w-full max-w-[400px] rounded-[28px] bg-white text-[#15171C] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#F0F1F3]">
          <h2 className="text-[22px] font-bold text-[#15171C] tracking-tight">
            {t.languageModal.title}
          </h2>
          <button
            type="button"
            onClick={() => setLanguageModalOpen(false)}
            aria-label={t.common.close}
            className="w-10 h-10 rounded-full bg-[#F0F1F3] flex items-center justify-center text-[#606875] hover:bg-[#E7E9ED] hover:text-[#15171C] transition-colors"
          >
            <X strokeWidth={2.5} className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div className="divide-y divide-[#E7E9ED]">
          {LANGUAGE_OPTIONS.map((lang) => {
            const active = user.language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code);
                  setLanguageModalOpen(false);
                }}
                className={`w-full px-6 py-4 flex items-center justify-between gap-3 text-left transition-colors ${
                  active ? 'bg-[#F0F1F3]/80' : 'hover:bg-[#F0F1F3]/50'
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
    </div>
  );
};
