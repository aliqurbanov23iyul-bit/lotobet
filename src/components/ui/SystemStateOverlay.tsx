import React from 'react';
import { Clock, Lock, WifiOff } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export const SystemStateOverlay: React.FC = () => {
  const { systemState, setSystemState, navigate } = usePlatform();

  if (systemState === 'ready') return null;

  const meta = {
    offline: {
      icon: <WifiOff className="w-7 h-7 text-[#F59E0B]" />,
      title: 'İnternet bağlantısı yoxdur',
      desc: 'Şəbəkə bağlantınız kəsilib. Bərpa olunduqda platforma avtomatik yenilənəcək.',
      cta: 'Yenidən yoxla',
      action: () => setSystemState(navigator.onLine ? 'ready' : 'offline'),
    },
    unauthorized: {
      icon: <Lock className="w-7 h-7 text-[#EF4444]" />,
      title: 'Giriş icazəsi yoxdur',
      desc: 'Bu bölməyə baxmaq üçün hesabınıza daxil olmalısınız.',
      cta: 'Daxil ol',
      action: () => {
        setSystemState('ready');
        navigate('/login');
      },
    },
    session_expired: {
      icon: <Clock className="w-7 h-7 text-[#087BFF]" />,
      title: 'Sessiya müddəti bitib',
      desc: 'Təhlükəsizlik səbəbilə sessiyanız başa çatıb. Zəhmət olmasa yenidən daxil olun.',
      cta: 'Yenidən daxil ol',
      action: () => {
        setSystemState('ready');
        navigate('/login');
      },
    },
  }[systemState];

  return (
    <div className="fixed inset-0 z-[80] bg-[#141414]/95 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl bg-[#1C1D20] border border-[#303238] p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#24262A] border border-[#303238] flex items-center justify-center mx-auto">
          {meta.icon}
        </div>
        <h2 className="text-lg font-bold text-[#F5F6F8]">{meta.title}</h2>
        <p className="text-sm text-[#A0A6B2]">{meta.desc}</p>
        <button
          type="button"
          onClick={meta.action}
          className="w-full h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-sm font-semibold transition-colors"
        >
          {meta.cta}
        </button>
      </div>
    </div>
  );
};
