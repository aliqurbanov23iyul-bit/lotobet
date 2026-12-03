import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Mail as Envelope,
  Eye,
  EyeOff as EyeSlash,
  ShieldAlert as ShieldWarning,
  TriangleAlert as Warning,
} from 'lucide-react';
import { AUTH_BACKDROP_IMAGE } from '../../config/seedData';
import { usePlatform } from '../../context/PlatformContext';
import { evaluatePasswordStrength, validateRegistrationInput } from '../../utils/platformLogic';
import { Logo } from '../ui/Logo';
import { CustomAccordion, CustomCheckbox } from '../ui/CustomControls';

const AuthShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { navigate } = usePlatform();
  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-4 py-10 bg-[#141414]">
      <img
        src={AUTH_BACKDROP_IMAGE}
        alt="Müasir oyun salonu"
        className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
        referrerPolicy="no-referrer"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#141414]/85 via-[#141414]/75 to-[#141414]/95 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="mb-5 flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A0A6B2] hover:text-[#F5F6F8] px-3 py-2 rounded-xl bg-[#1C1D20]/90 border border-[#303238] transition-colors"
          >
            <ArrowLeft strokeWidth={2.5} className="w-4 h-4" />
            <span>Ana səhifə</span>
          </button>
        </div>

        <div className="rounded-[24px] bg-[#1C1D20]/95 backdrop-blur-md border border-[#303238] p-6 sm:p-8 shadow-2xl">
          {children}
        </div>
      </div>
    </div>
  );
};

const GoogleOAuthButton: React.FC<{ label: string; onClick: () => void }> = ({
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full h-11 rounded-xl bg-white hover:bg-[#F0F1F3] text-[#15171C] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors border border-[#E7E9ED]"
  >
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
    <span>{label}</span>
  </button>
);

export const LoginPage: React.FC = () => {
  const { loginDemo, navigate, brandConfig, showToast } = usePlatform();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || password.length < 6) {
      setError('İstifadəçi adı/e-mail və ən azı 6 simvollu şifrə daxil edin.');
      return;
    }
    setError('');
    loginDemo(identifier.trim());
  };

  const handleGoogle = () => {
    if (!brandConfig.featureFlags.oauthConfigured) {
      showToast('Google OAuth bu prototipdə demo olaraq simulyasiya edilir', 'info');
    }
    loginDemo('google_istifadeci');
  };

  return (
    <AuthShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F6F8] tracking-tight">Daxil ol</h1>
          <p className="text-sm text-[#A0A6B2] mt-1">
            Hesab məlumatlarınızla platformaya keçid edin.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 px-3.5 py-2.5 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-id" className="text-xs font-medium text-[#A0A6B2] block">
              İstifadəçi adı və ya e-mail
            </label>
            <input
              id="login-id"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="məs: rashad_m"
              autoComplete="username"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] placeholder:text-[#747B87] focus:outline-none focus:border-[#087BFF]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-medium text-[#A0A6B2]">
                Şifrə
              </label>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-xs font-medium text-[#087BFF] hover:text-[#006BE6]"
              >
                Şifrəni unutmusunuz?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] placeholder:text-[#747B87] focus:outline-none focus:border-[#087BFF]"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[#A0A6B2] hover:text-white"
              >
                {showPass ? (
                  <EyeSlash className="w-[18px] h-[18px]" />
                ) : (
                  <Eye className="w-[18px] h-[18px]" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-sm font-semibold transition-colors"
          >
            Daxil ol
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-[#303238]" />
          <span className="px-3 text-xs text-[#747B87]">və ya</span>
          <div className="flex-1 border-t border-[#303238]" />
        </div>

        <GoogleOAuthButton label="Google ilə davam et" onClick={handleGoogle} />

        <div className="text-center text-xs text-[#A0A6B2] pt-1">
          Hesabınız yoxdur?{' '}
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="font-semibold text-[#087BFF] hover:text-[#006BE6]"
          >
            Qeydiyyatdan keçin
          </button>
        </div>
      </div>
    </AuthShell>
  );
};

export const RegisterPage: React.FC = () => {
  const { registerDemo, navigate, loginDemo } = usePlatform();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [confirmAge18, setConfirmAge18] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRegistrationInput({
      username,
      email,
      password,
      confirmPassword,
      acceptTerms,
      confirmAge18,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation as Record<string, string>);
      return;
    }
    setErrors({});
    registerDemo(username.trim(), email.trim());
  };

  return (
    <AuthShell>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F6F8] tracking-tight">Qeydiyyat</h1>
          <p className="text-sm text-[#A0A6B2] mt-1">
            Yeni hesab yaradın. Şifrələr serverdə hash edilmiş formada saxlanılmaq üçün nəzərdə tutulub.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="reg-user" className="text-xs font-medium text-[#A0A6B2] block mb-1">
              İstifadəçi adı
            </label>
            <input
              id="reg-user"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="istifadeci_adi"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
            />
            {errors.username && (
              <p className="text-[11px] text-[#EF4444] mt-1">{errors.username}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="text-xs font-medium text-[#A0A6B2] block mb-1">
              E-mail
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ad@numune.az"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
            />
            {errors.email && <p className="text-[11px] text-[#EF4444] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-pass" className="text-xs font-medium text-[#A0A6B2] block mb-1">
              Şifrə
            </label>
            <div className="relative">
              <input
                id="reg-pass"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ən azı 8 simvol"
                className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[#A0A6B2]"
              >
                {showPass ? (
                  <EyeSlash className="w-[18px] h-[18px]" />
                ) : (
                  <Eye className="w-[18px] h-[18px]" />
                )}
              </button>
            </div>
            {/* Password strength indicator */}
            <div className="mt-2 space-y-1">
              <div className="grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className="h-1 rounded-full transition-colors"
                    style={{
                      backgroundColor: strength.score >= step ? strength.color : '#303238',
                    }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[11px] text-[#A0A6B2]">
                <span>Şifrə gücü:</span>
                <span style={{ color: strength.color }}>{strength.label}</span>
              </div>
            </div>
            {errors.password && (
              <p className="text-[11px] text-[#EF4444] mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="text-xs font-medium text-[#A0A6B2] block mb-1">
              Şifrənin təkrarı
            </label>
            <input
              id="reg-confirm"
              type={showPass ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Şifrəni təkrarlayın"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
            />
            {errors.confirmPassword && (
              <p className="text-[11px] text-[#EF4444] mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            <CustomCheckbox
              checked={acceptTerms}
              onChange={setAcceptTerms}
              label={
                <span>
                  <button
                    type="button"
                    onClick={() => navigate('/terms')}
                    className="text-[#087BFF] hover:underline"
                  >
                    İstifadə şərtlərini
                  </button>{' '}
                  və{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/privacy')}
                    className="text-[#087BFF] hover:underline"
                  >
                    Məxfilik siyasətini
                  </button>{' '}
                  qəbul edirəm.
                </span>
              }
            />
            {errors.acceptTerms && (
              <p className="text-[11px] text-[#EF4444]">{errors.acceptTerms}</p>
            )}

            <CustomCheckbox
              checked={confirmAge18}
              onChange={setConfirmAge18}
              label="18 yaşdan yuxarı olduğumu təsdiqləyirəm."
            />
            {errors.confirmAge18 && (
              <p className="text-[11px] text-[#EF4444]">{errors.confirmAge18}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-sm font-semibold transition-colors"
          >
            Qeydiyyatdan keç
          </button>
        </form>

        <div className="relative flex items-center py-0.5">
          <div className="flex-1 border-t border-[#303238]" />
          <span className="px-3 text-xs text-[#747B87]">və ya</span>
          <div className="flex-1 border-t border-[#303238]" />
        </div>

        <GoogleOAuthButton
          label="Google ilə qeydiyyat"
          onClick={() => loginDemo('google_qeydiyyat')}
        />

        <div className="text-center text-xs text-[#A0A6B2]">
          Artıq hesabınız var?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="font-semibold text-[#087BFF] hover:text-[#006BE6]"
          >
            Daxil ol
          </button>
        </div>
      </div>
    </AuthShell>
  );
};

export const VerifyEmailPage: React.FC = () => {
  const { user, updateUser, navigate, brandConfig, showToast } = usePlatform();

  return (
    <AuthShell>
      <div className="space-y-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#087BFF]/15 border border-[#087BFF]/30 flex items-center justify-center text-[#087BFF] mx-auto">
          <Envelope className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#F5F6F8]">E-mail təsdiqləmə</h1>
        <p className="text-sm text-[#A0A6B2]">
          E-mail ünvanı: <span className="text-[#F5F6F8] font-medium">{user.email}</span>
        </p>

        {!brandConfig.featureFlags.emailServiceConfigured && (
          <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-3 text-xs text-[#F59E0B] text-left">
            Diqqət: Real SMTP / E-mail göndərmə xidməti bu prototipdə konfiqurasiya edilməyib.
            Aşağıdakı düymə demo təsdiq vəziyyətini yoxlamaq üçündür.
          </div>
        )}

        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              updateUser({ emailVerified: true });
              showToast('E-mail təsdiq statusu yeniləndi (Demo)', 'success');
              navigate('/');
            }}
            className="w-full h-11 rounded-xl bg-[#00B84F] hover:bg-[#00A344] text-white text-sm font-semibold"
          >
            Təsdiqi tamamla (Demo)
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full h-10 rounded-xl bg-[#24262A] hover:bg-[#2C2E32] border border-[#303238] text-xs font-medium text-[#A0A6B2]"
          >
            Ana səhifəyə qayıt
          </button>
        </div>
      </div>
    </AuthShell>
  );
};

export const PasswordResetFlowPage: React.FC<{ initialStep?: 'email' | 'new_password' }> = ({
  initialStep = 'email',
}) => {
  const { navigate, brandConfig } = usePlatform();
  const [step, setStep] = useState<
    'email' | 'sent' | 'new_password' | 'success' | 'expired' | 'invalid'
  >(initialStep);
  const [email, setEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<
    'welcome' | 'verify' | 'reset' | 'new_device' | 'security'
  >('reset');

  const emailTemplates: Record<
    typeof selectedTemplate,
    { title: string; subject: string; body: string }
  > = {
    welcome: {
      title: 'Xoş gəlmisiniz',
      subject: `${brandConfig.brandName} — Platformaya xoş gəlmisiniz`,
      body: 'Hesabınız yaradıldı. İctimai 8 rəqəmli ID nömrənizi profil bölməsində görə bilərsiniz.',
    },
    verify: {
      title: 'E-mail təsdiqləmə',
      subject: 'E-mail ünvanınızı təsdiqləyin',
      body: 'Hesabınızın təhlükəsizliyi üçün e-mail ünvanınızı təsdiq bağlantısı ilə aktivləşdirin.',
    },
    reset: {
      title: 'Şifrə sıfırlama',
      subject: 'Şifrə yeniləmə sorğusu',
      body: 'Şifrənizi sıfırlamaq üçün 15 dəqiqə qüvvədə olan təhlükəsiz keçiddən istifadə edin.',
    },
    new_device: {
      title: 'Yeni cihazdan giriş',
      subject: 'Hesabınıza yeni cihazdan giriş qeydə alındı',
      body: 'Yeni cihaz və ya brauzerdən giriş aşkarlandı. Bu siz deyilsinizsə, dərhal şifrənizi dəyişin.',
    },
    security: {
      title: 'Təhlükəsizlik bildirişi',
      subject: 'Hesab təhlükəsizliyi məlumatı',
      body: 'Hesab parametrlərinizdə təhlükəsizlik dəyişikliyi qeydə alındı.',
    },
  };

  return (
    <AuthShell>
      <div className="space-y-4">
        {/* State inspector strip for all 6 requested password-reset states */}
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#24262A] border border-[#303238]">
          {(
            [
              ['email', 'E-mail'],
              ['sent', 'Göndərildi'],
              ['new_password', 'Yeni şifrə'],
              ['success', 'Uğurlu'],
              ['expired', 'Müddəti bitib'],
              ['invalid', 'Etibarsız'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setError('');
                setStep(key);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                step === key ? 'bg-[#087BFF] text-white' : 'text-[#A0A6B2] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {step === 'email' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setError('Düzgün e-mail ünvanı daxil edin.');
                return;
              }
              setError('');
              setStep('sent');
            }}
            className="space-y-4"
          >
            <div>
              <h1 className="text-xl font-bold text-[#F5F6F8]">Şifrəni sıfırla</h1>
              <p className="text-xs text-[#A0A6B2] mt-1">
                Qeydiyyatdan keçmiş e-mail ünvanınızı daxil edin.
              </p>
            </div>
            {error && <p className="text-xs text-[#EF4444]">{error}</p>}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ad@numune.az"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8] focus:outline-none focus:border-[#087BFF]"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#087BFF] hover:bg-[#006BE6] text-white text-sm font-semibold"
            >
              Sıfırlama linkini hazırla
            </button>
          </form>
        )}

        {step === 'sent' && (
          <div className="space-y-3 text-center py-2">
            <Envelope className="w-10 h-10 text-[#087BFF] mx-auto" />
            <h2 className="text-lg font-bold text-[#F5F6F8]">Sıfırlama mərhələsi hazırdır</h2>
            <p className="text-xs text-[#A0A6B2]">
              {brandConfig.featureFlags.emailServiceConfigured
                ? 'Sıfırlama bağlantısı e-mail ünvanınıza göndərildi.'
                : 'Qeyd: Xarici e-mail xidməti qoşulmadığı üçün real məktub göndərilmədi. Növbəti mərhələni yuxarıdakı "Yeni şifrə" düyməsi ilə sınaqdan keçirə bilərsiniz.'}
            </p>
            <button
              type="button"
              onClick={() => setStep('new_password')}
              className="w-full h-10 rounded-xl bg-[#087BFF] text-white text-xs font-semibold"
            >
              Yeni şifrə ekranına keç
            </button>
          </div>
        )}

        {step === 'new_password' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPass.length < 8 || newPass !== confirmPass) {
                setError('Şifrələr ən azı 8 simvol olmalı və eyni olmalıdır.');
                return;
              }
              setError('');
              setStep('success');
            }}
            className="space-y-3.5"
          >
            <h2 className="text-xl font-bold text-[#F5F6F8]">Yeni şifrə yarat</h2>
            {error && <p className="text-xs text-[#EF4444]">{error}</p>}
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Yeni şifrə (min 8 simvol)"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8]"
            />
            <input
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Yeni şifrənin təkrarı"
              className="w-full h-11 px-3.5 rounded-xl bg-[#24262A] border border-[#303238] text-sm text-[#F5F6F8]"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#087BFF] text-white text-sm font-semibold"
            >
              Şifrəni yenilə
            </button>
          </form>
        )}

        {step === 'success' && (
          <div className="space-y-3 text-center py-2">
            <CheckCircle className="w-10 h-10 text-[#00B84F] mx-auto" />
            <h2 className="text-lg font-bold text-[#F5F6F8]">Şifrə uğurla dəyişdirildi</h2>
            <p className="text-xs text-[#A0A6B2]">Yeni şifrənizlə hesabınıza daxil ola bilərsiniz.</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full h-10 rounded-xl bg-[#00B84F] text-white text-xs font-semibold"
            >
              Giriş səhifəsinə qayıt
            </button>
          </div>
        )}

        {step === 'expired' && (
          <div className="space-y-3 text-center py-2">
            <Clock className="w-10 h-10 text-[#F59E0B] mx-auto" />
            <h2 className="text-lg font-bold text-[#F5F6F8]">Linkin müddəti bitib</h2>
            <p className="text-xs text-[#A0A6B2]">
              Təhlükəsizlik səbəbilə şifrə sıfırlama keçidi 15 dəqiqədən sonra etibarsız olur.
            </p>
            <button
              type="button"
              onClick={() => setStep('email')}
              className="w-full h-10 rounded-xl bg-[#24262A] border border-[#303238] text-white text-xs font-semibold"
            >
              Yenidən sorğu göndər
            </button>
          </div>
        )}

        {step === 'invalid' && (
          <div className="space-y-3 text-center py-2">
            <ShieldWarning className="w-10 h-10 text-[#EF4444] mx-auto" />
            <h2 className="text-lg font-bold text-[#F5F6F8]">Etibarsız link</h2>
            <p className="text-xs text-[#A0A6B2]">
              Keçid tokeni düzgün deyil və ya artıq istifadə edilib.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full h-10 rounded-xl bg-[#24262A] border border-[#303238] text-white text-xs font-semibold"
            >
              Girişə qayıt
            </button>
          </div>
        )}

        {/* Standardized Email Templates Preview */}
        <div className="pt-2 border-t border-[#303238]">
          <CustomAccordion title="E-mail şablonları önizləməsi (5 şablon)">
            <div className="mt-2 space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {(Object.keys(emailTemplates) as Array<keyof typeof emailTemplates>).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSelectedTemplate(k)}
                    className={`px-2 py-1 rounded-md text-[11px] ${
                      selectedTemplate === k
                        ? 'bg-[#087BFF]/20 text-[#087BFF] border border-[#087BFF]/40'
                        : 'bg-[#24262A] text-[#A0A6B2]'
                    }`}
                  >
                    {emailTemplates[k].title}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-[#141414] border border-[#303238] p-3 space-y-1.5">
                <div className="text-[11px] text-[#747B87]">
                  Mövzu: <span className="text-[#F5F6F8]">{emailTemplates[selectedTemplate].subject}</span>
                </div>
                <p className="text-xs text-[#A0A6B2] leading-relaxed">
                  {emailTemplates[selectedTemplate].body}
                </p>
                <div className="pt-1 flex items-center gap-1.5 text-[11px] text-[#F59E0B]">
                  <Warning className="w-4 h-4 shrink-0" />
                  <span>Xarici SMTP xidməti qoşulmayıb — yalnız UI şablonu</span>
                </div>
              </div>
            </div>
          </CustomAccordion>
        </div>
      </div>
    </AuthShell>
  );
};
