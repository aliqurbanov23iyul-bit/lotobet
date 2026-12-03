import React, { useEffect, useState } from 'react';
import {
  ChevronRight as CaretRight,
  MessageCircleMore as ChatCircleDots,
  Copy,
  Headset,
  Paperclip,
  Send as PaperPlaneTilt,
  X,
} from 'lucide-react';
import { SupportCategory } from '../../types';
import { usePlatform } from '../../context/PlatformContext';
import { CustomSelect } from '../ui/CustomControls';
import { TelegramBrandIcon, WhatsAppBrandIcon } from '../ui/SocialIcons';

export const SupportChatBody: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'dark',
}) => {
  const { user, tickets, sendSupportMessage, brandConfig, copyPublicId } = usePlatform();
  const [category, setCategory] = useState<SupportCategory>(SupportCategory.TECHNICAL);
  const [messageText, setMessageText] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);

  if (import.meta.env.PROD) {
    return <p className="p-4 text-sm opacity-80">Saytdaxili dəstək hazırda əlçatan deyil.</p>;
  }

  const activeTicket = tickets[0];
  const isLight = variant === 'light';

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendSupportMessage(category, messageText.trim(), attachmentName);
    setMessageText('');
    setAttachmentName(undefined);
  };

  const categoryOptions = Object.values(SupportCategory).map((c) => ({
    value: c,
    label: c,
  }));

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* User ID + Ticket status */}
      <div
        className={`rounded-xl p-3.5 flex items-center justify-between gap-2 text-[13px] ${
          isLight
            ? 'bg-[#F0F1F3] border border-[#E7E9ED]'
            : 'bg-[#24262A] border border-[#303238]'
        }`}
      >
        <div
          className={`flex items-center gap-2 font-mono tabular-nums ${
            isLight ? 'text-[#606875]' : 'text-[#B4BAC6]'
          }`}
        >
          <span>ID {user.publicId}</span>
          <button
            type="button"
            onClick={() => copyPublicId(user.publicId)}
            aria-label="ID-ni kopyala"
            className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
              isLight
                ? 'hover:bg-[#E7E9ED] text-[#606875] hover:text-[#15171C]'
                : 'hover:bg-[#2C2E32] text-[#B4BAC6] hover:text-white'
            }`}
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
        {activeTicket && (
          <span className="font-semibold text-[#087BFF]">
            {activeTicket.id} · {activeTicket.status}
          </span>
        )}
      </div>

      {/* Category (Custom Select) */}
      <div>
        <span
          className={`text-[13px] font-medium block mb-1.5 ${
            isLight ? 'text-[#606875]' : 'text-[#B4BAC6]'
          }`}
        >
          Müraciət kateqoriyası
        </span>
        <CustomSelect
          options={categoryOptions}
          value={category}
          onChange={(val) => setCategory(val as SupportCategory)}
          ariaLabel="Müraciət kateqoriyası"
          variant={variant}
        />
      </div>

      {/* Message History */}
      <div
        className={`flex-1 min-h-[190px] max-h-[300px] overflow-y-auto space-y-2.5 p-3.5 rounded-xl border ${
          isLight
            ? 'bg-[#F0F1F3] border-[#E7E9ED] custom-scrollbar-light'
            : 'bg-[#141414] border-[#303238] custom-scrollbar'
        }`}
      >
        {!activeTicket || activeTicket.messages.length === 0 ? (
          <div className="text-center text-[13px] text-[#858D9B] py-10">
            Hələ mesaj tarixçəsi yoxdur. Sualınızı aşağıdan göndərə bilərsiniz.
          </div>
        ) : (
          activeTicket.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#087BFF] text-white'
                    : isLight
                    ? 'bg-white border border-[#E7E9ED] text-[#15171C]'
                    : 'bg-[#24262A] border border-[#303238] text-[#F5F6F8]'
                }`}
              >
                <p>{msg.text}</p>
                {msg.attachmentName && (
                  <div className="mt-1.5 pt-1 border-t border-white/15 text-[11px] opacity-90">
                    Fayl: {msg.attachmentName}
                  </div>
                )}
              </div>
              <span className="text-[11px] text-[#858D9B] mt-1 tabular-nums">
                {msg.timestamp}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="space-y-2">
        {attachmentName && (
          <div
            className={`flex items-center justify-between text-xs px-3 py-1.5 rounded-lg border ${
              isLight
                ? 'bg-[#F0F1F3] border-[#E7E9ED]'
                : 'bg-[#24262A] border-[#303238]'
            }`}
          >
            <span className={`truncate ${isLight ? 'text-[#606875]' : 'text-[#B4BAC6]'}`}>
              {attachmentName}
            </span>
            <button
              type="button"
              onClick={() => setAttachmentName(undefined)}
              aria-label="Remove file"
              className="text-[#EF4444]"
            >
              <X strokeWidth={2.5} className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <label
            aria-label="Fayl əlavə et"
            className={`w-11 h-11 rounded-xl border flex items-center justify-center cursor-pointer shrink-0 ${
              isLight
                ? 'bg-[#F0F1F3] hover:bg-[#E7E9ED] border-[#E7E9ED] text-[#606875]'
                : 'bg-[#24262A] hover:bg-[#2C2E32] border-[#303238] text-[#B4BAC6]'
            }`}
          >
            <Paperclip strokeWidth={2.5} className="w-[18px] h-[18px]" />
            <input
              type="file"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setAttachmentName(file.name);
              }}
            />
          </label>
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Mesajınızı yazın..."
            className={`flex-1 h-11 px-3.5 rounded-xl border text-[14px] focus:outline-none focus:border-[#087BFF] ${
              isLight
                ? 'bg-[#F0F1F3] border-[#E7E9ED] text-[#15171C] placeholder:text-[#737B89] focus:bg-white'
                : 'bg-[#24262A] border-[#303238] text-[#F5F6F8] placeholder:text-[#858D9B]'
            }`}
          />
          <button
            type="submit"
            aria-label="Mesajı göndər"
            className="w-11 h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white flex items-center justify-center shrink-0"
          >
            <PaperPlaneTilt className="w-[18px] h-[18px]" />
          </button>
        </div>
      </form>

      {/* Configurable Telegram & WhatsApp channels (No fake numbers) */}
      <div
        className={`grid grid-cols-2 gap-2.5 pt-2 border-t ${
          isLight ? 'border-[#E7E9ED]' : 'border-[#303238]'
        }`}
      >
        <div
          className={`rounded-xl p-3 text-[12px] border ${
            isLight
              ? 'bg-[#F0F1F3] border-[#E7E9ED]'
              : 'bg-[#24262A] border-[#303238]'
          }`}
        >
          <div
            className={`font-semibold flex items-center gap-2 ${
              isLight ? 'text-[#15171C]' : 'text-[#F5F6F8]'
            }`}
          >
            <TelegramBrandIcon className="w-5 h-5" />
            <span>Telegram</span>
          </div>
          <div className={`mt-1 truncate ${isLight ? 'text-[#737B89]' : 'text-[#858D9B]'}`}>
            {brandConfig.supportContact.telegramHandle || 'Konfiqurasiya edilməyib'}
          </div>
        </div>
        <div
          className={`rounded-xl p-3 text-[12px] border ${
            isLight
              ? 'bg-[#F0F1F3] border-[#E7E9ED]'
              : 'bg-[#24262A] border-[#303238]'
          }`}
        >
          <div
            className={`font-semibold flex items-center gap-2 ${
              isLight ? 'text-[#15171C]' : 'text-[#F5F6F8]'
            }`}
          >
            <WhatsAppBrandIcon className="w-5 h-5" />
            <span>WhatsApp</span>
          </div>
          <div className={`mt-1 truncate ${isLight ? 'text-[#737B89]' : 'text-[#858D9B]'}`}>
            {brandConfig.supportContact.whatsappNumber || 'Konfiqurasiya edilməyib'}
          </div>
        </div>
      </div>
    </div>
  );
};

export const SupportChoiceModal: React.FC = () => {
  const {
    supportChoiceModalOpen,
    setSupportChoiceModalOpen,
    setSupportDrawerOpen,
    brandConfig,
    showToast,
    t,
  } = usePlatform();

  useEffect(() => {
    if (!supportChoiceModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSupportChoiceModalOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [supportChoiceModalOpen, setSupportChoiceModalOpen]);

  if (!supportChoiceModalOpen) return null;

  const handleWhatsApp = () => {
    const whatsappUrl = brandConfig.socialLinks.whatsapp;
    if (!whatsappUrl) {
      showToast(t.liveSupport.whatsappUnconfigured, 'info');
      return;
    }
    setSupportChoiceModalOpen(false);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[3px] p-4 transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSupportChoiceModalOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.liveSupport.modalTitle}
    >
      <div className="w-full max-w-[440px] rounded-[28px] bg-white text-[#15171C] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#F0F1F3]">
          <div>
            <h2 className="text-[20px] font-bold text-[#15171C] tracking-tight">
              {t.liveSupport.modalTitle}
            </h2>
            <p className="text-[13px] text-[#737B89] mt-0.5">{t.liveSupport.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setSupportChoiceModalOpen(false)}
            aria-label={t.common.close}
            className="w-10 h-10 rounded-full bg-[#F0F1F3] flex items-center justify-center text-[#606875] hover:bg-[#E7E9ED] hover:text-[#15171C] transition-colors shrink-0"
          >
            <X strokeWidth={2.5} className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {/* Option 1: In-site chat */}
          <button
            type="button"
            onClick={() => {
              setSupportChoiceModalOpen(false);
              setSupportDrawerOpen(true);
            }}
            className="w-full p-4 rounded-2xl bg-[#F0F1F3] hover:bg-[#E7E9ED] flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#087BFF] text-white flex items-center justify-center shrink-0">
                <ChatCircleDots className="w-[26px] h-[26px]" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] font-bold text-[#15171C]">
                  {t.liveSupport.siteChatTitle}
                </div>
                <div className="text-[13px] text-[#737B89] mt-0.5">{t.liveSupport.siteChatDesc}</div>
              </div>
            </div>
            <CaretRight strokeWidth={2.5} className="w-[18px] h-[18px] text-[#737B89] shrink-0" />
          </button>

          {/* Option 2: WhatsApp */}
          <button
            type="button"
            onClick={handleWhatsApp}
            className="w-full p-4 rounded-2xl bg-[#F0F1F3] hover:bg-[#E7E9ED] flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-white border border-[#E7E9ED] flex items-center justify-center shrink-0">
                <WhatsAppBrandIcon className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] font-bold text-[#15171C]">
                  {t.liveSupport.whatsappTitle}
                </div>
                <div className="text-[13px] text-[#737B89] mt-0.5">{t.liveSupport.whatsappDesc}</div>
              </div>
            </div>
            <CaretRight strokeWidth={2.5} className="w-[18px] h-[18px] text-[#737B89] shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const FloatingSupportWidget: React.FC = () => {
  const { supportDrawerOpen, setSupportDrawerOpen, setSupportChoiceModalOpen, t } = usePlatform();

  return (
    <>
      <button
        type="button"
        onClick={() => setSupportChoiceModalOpen(true)}
        aria-label={t.liveSupport.title}
        className="hidden lg:flex fixed bottom-6 right-6 z-40 w-13 h-13 rounded-full bg-[#087BFF] hover:bg-[#006BE6] text-white items-center justify-center shadow-lg transition-transform duration-150 hover:scale-105"
      >
        <Headset className="w-[26px] h-[26px]" />
      </button>

      {supportDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSupportDrawerOpen(false);
          }}
        >
          <div className="w-full max-w-[400px] h-full bg-[#1C1D20] border-l border-[#303238] p-5 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#303238] mb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#087BFF]/15 text-[#087BFF] flex items-center justify-center">
                  <Headset className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold text-[#F5F6F8]">{t.liveSupport.title}</h2>
                  <p className="text-[12px] text-[#B4BAC6]">{t.liveSupport.siteChatTitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSupportDrawerOpen(false)}
                aria-label={t.common.close}
                className="w-9 h-9 rounded-full bg-[#24262A] hover:bg-[#2C2E32] flex items-center justify-center text-[#B4BAC6] hover:text-white"
              >
                <X strokeWidth={2.5} className="w-[18px] h-[18px]" />
              </button>
            </div>

            <div className="flex-1 min-h-0">
              <SupportChatBody />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const SupportPage: React.FC = () => {
  const { t } = usePlatform();
  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#F5F6F8] tracking-tight leading-tight">
          {t.liveSupport.title}
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[#B4BAC6] mt-1.5">
          {t.liveSupport.description}
        </p>
      </div>
      <div className="rounded-2xl bg-[#1C1D20] border border-[#303238] p-5 sm:p-6">
        <SupportChatBody />
      </div>
    </div>
  );
};
