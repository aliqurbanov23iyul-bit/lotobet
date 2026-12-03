import React from 'react';
import { ChevronDown as CaretDown } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { Logo } from '../ui/Logo';
import { FlagIcon } from '../ui/Flags';
import {
  InstagramBrandIcon,
  TelegramBrandIcon,
  WhatsAppBrandIcon,
} from '../ui/SocialIcons';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';

export const Footer: React.FC = () => {
  const {
    navigate,
    brandConfig,
    user,
    setLanguageModalOpen,
    setSupportChoiceModalOpen,
    showToast,
    t,
  } = usePlatform();

  const currentLangMeta =
    LANGUAGE_OPTIONS.find((l) => l.code === user.language) || LANGUAGE_OPTIONS[0];

  const handleSocialClick = (name: string, url: string | null) => {
    if (!url) {
      showToast(`${name} ${t.sidebar.socialUnconfigured}`, 'info');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <footer className="mt-12 pt-10 pb-8 lg:pb-12 lg:pr-20 border-t border-[#303238]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Brand & Tagline */}
        <div className="lg:col-span-4 space-y-3">
          <Logo />
          <p className="text-[14px] text-[#B4BAC6] leading-relaxed max-w-xs">
            {t.footer.tagline}
          </p>
        </div>

        {/* Platform Links */}
        <div className="lg:col-span-3 space-y-3">
          <div className="text-[13px] font-bold uppercase tracking-wider text-[#9BA2B0]">
            {t.footer.platformCol}
          </div>
          <ul className="space-y-2.5 text-[14px] text-[#C2C8D3]">
            <li>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.about}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/games')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.games}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/bonuses')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.bonuses}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/promotions')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.promotions}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setSupportChoiceModalOpen(true)}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.support}
              </button>
            </li>
          </ul>
        </div>

        {/* Info & Legal Links */}
        <div className="lg:col-span-3 space-y-3">
          <div className="text-[13px] font-bold uppercase tracking-wider text-[#9BA2B0]">
            {t.footer.infoCol}
          </div>
          <ul className="space-y-2.5 text-[14px] text-[#C2C8D3]">
            <li>
              <button
                type="button"
                onClick={() => navigate('/faq')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.faq}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/terms')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.terms}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/privacy')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.privacy}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/responsible-gaming')}
                className="hover:text-[#F5F6F8] transition-colors font-medium"
              >
                {t.nav.responsibleGaming}
              </button>
            </li>
          </ul>
        </div>

        {/* Socials & Language Switcher */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-[13px] font-bold uppercase tracking-wider text-[#9BA2B0]">
            {t.footer.communityCol}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSocialClick('Telegram', brandConfig.socialLinks.telegram)}
              aria-label="Telegram"
              className="w-10 h-10 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] flex items-center justify-center transition-transform duration-150 hover:scale-105"
            >
              <TelegramBrandIcon className="w-[22px] h-[22px]" />
            </button>
            <button
              type="button"
              onClick={() => handleSocialClick('Instagram', brandConfig.socialLinks.instagram)}
              aria-label="Instagram"
              className="w-10 h-10 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] flex items-center justify-center transition-transform duration-150 hover:scale-105"
            >
              <InstagramBrandIcon className="w-[22px] h-[22px]" />
            </button>
            <button
              type="button"
              onClick={() => handleSocialClick('WhatsApp', brandConfig.socialLinks.whatsapp)}
              aria-label="WhatsApp"
              className="w-10 h-10 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] flex items-center justify-center transition-transform duration-150 hover:scale-105"
            >
              <WhatsAppBrandIcon className="w-[22px] h-[22px]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLanguageModalOpen(true)}
            aria-label={t.sidebar.languageLabel}
            className="h-10 px-3 inline-flex items-center gap-2 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-[13px] font-semibold text-[#F5F6F8] transition-colors"
          >
            <FlagIcon code={user.language} className="w-4 h-4" />
            <span>{currentLangMeta.nativeName}</span>
            <CaretDown strokeWidth={2.5} className="w-3.5 h-3.5 text-[#B4BAC6]" />
          </button>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="mt-8 pt-5 border-t border-[#303238]/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[13px] text-[#8E96A4]">
        <div>
          © {new Date().getFullYear()} {brandConfig.brandName}. {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
};
