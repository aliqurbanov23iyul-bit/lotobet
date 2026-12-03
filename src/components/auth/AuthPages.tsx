import React, { useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { Logo } from '../ui/Logo';
import { platformRequest, PlatformRequestError, type AccountSession } from '../../services/platform';

const fieldStyle = 'mt-1.5 h-11 w-full rounded-xl border border-[#303238] bg-[#17181A] px-3 text-[#F5F6F8] focus-visible:outline-2 focus-visible:outline-[#087BFF]';

const AuthPage: React.FC<{ register?: boolean; admin?: boolean }> = ({ register = false, admin = false }) => {
  const { navigate, setAccount } = usePlatform();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email') ?? '');
    const password = String(fields.get('password') ?? '');
    setBusy(true);
    setError('');
    try {
      const result = await platformRequest<{ user?: AccountSession; pending?: boolean }>('/api/auth/session', 'POST', {
        action: register ? 'register' : 'login', email, password,
        ...(register && { username: fields.get('username'), acceptTerms: fields.has('terms'), confirmAge18: fields.has('adult') }),
      });
      if (result.user) {
        setAccount(result.user);
        navigate(admin && result.user.role === 'admin' ? '/admin' : '/');
      } else if (result.pending) setPending(true);
    } catch (reason) {
      const status = reason instanceof PlatformRequestError ? reason.status : 0;
      setError(status === 503 ? 'Hesab xidməti hazırda əlçatan deyil.' : status === 429 ? 'Çox cəhd etdin. Bir az sonra yenidən yoxla.'
        : register ? 'Qeydiyyat alınmadı. Məlumatları yoxla.' : 'E-poçt və şifrəni yoxla. Hesabın e-poçtla təsdiqlənməlidir.');
    } finally {
      setBusy(false);
    }
  };
  const heading = admin ? 'Admin panelinə giriş' : register ? 'Hesab yarat' : 'Daxil ol';

  return (
    <main className="min-h-dvh grid place-items-center bg-[#141414] p-4 text-[#F5F6F8]">
      <section className="w-full max-w-md rounded-2xl border border-[#303238] bg-[#1C1D20] p-6 sm:p-8">
        <Logo />
        <h1 className="mt-6 mb-5 text-2xl font-bold flex items-center gap-2">
          <LockKeyhole className="size-6 text-[#087BFF]" aria-hidden="true" /> {heading}
        </h1>
        {pending ? (
          <p role="status" className="text-sm text-[#D0D5DF]">E-poçt ünvanına göndərilən təsdiq linkini aç, sonra hesabına daxil ol.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {register && <label className="block text-sm">İstifadəçi adı<input required name="username" pattern="[a-zA-Z0-9_]{3,20}" autoComplete="username" className={fieldStyle} /></label>}
            <label className="block text-sm">E-poçt<input required name="email" type="email" autoComplete="email" className={fieldStyle} /></label>
            <label className="block text-sm">Şifrə
              <span className="relative block">
                <input required name="password" type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'}
                  minLength={register ? 10 : undefined} maxLength={72} className={fieldStyle + ' pr-12'} />
                <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
                  className="absolute right-2 top-2.5 grid size-8 place-items-center text-[#A0A6B2]">
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </span>
            </label>
            {register && <div className="space-y-2 text-sm text-[#D0D5DF]">
              <label className="flex gap-2"><input required type="checkbox" name="adult" /> 18 və ya daha çox yaşım var.</label>
              <label className="flex gap-2"><input required type="checkbox" name="terms" /><span><a className="underline" href="/terms">İstifadə şərtləri</a> ilə razıyam.</span></label>
            </div>}
            {error && <p role="alert" className="text-sm text-[#FCA5A5]">{error}</p>}
            <button disabled={busy} className="h-11 w-full rounded-xl bg-[#087BFF] font-semibold disabled:opacity-50">
              {busy ? 'Gözlə…' : heading}
            </button>
          </form>
        )}
        {!admin && <button type="button" className="mt-5 text-sm font-semibold text-[#9ACDFF]" onClick={() => navigate(register ? '/login' : '/register')}>
          {register ? 'Daxil ol' : 'Yeni hesab yarat'}
        </button>}
      </section>
    </main>
  );
};

export const LoginPage: React.FC<{ admin?: boolean }> = ({ admin }) => <AuthPage admin={admin} />;
export const RegisterPage: React.FC = () => <AuthPage register />;

