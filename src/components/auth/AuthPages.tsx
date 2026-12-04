import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle, LockKeyhole, Mail, MailCheck, UserRound, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { Logo } from '../ui/Logo';
import { authModeForPath, platformRequest, PlatformRequestError, type AccountSession, type AuthMode } from '../../services/platform';
import { evaluatePasswordStrength } from '../../utils/platformLogic';
import './auth.css';

const headings: Record<AuthMode, string> = {
  login: 'Hesabına daxil ol',
  register: 'Hesab yarat',
  recover: 'Şifrəni bərpa et',
  reset: 'Yeni şifrə seç',
  verify: 'E-poçt təsdiqi',
};

function Field({ label, icon: Icon, revealable = false, ...input }: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: typeof Mail;
  revealable?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <span className="auth-input">
        <Icon aria-hidden="true" size={18} />
        <input {...input} id={id} type={revealable ? (visible ? 'text' : 'password') : input.type} />
        {revealable && (
          <button type="button" onClick={() => setVisible(!visible)}
            aria-label={label + (visible ? ' — gizlət' : ' — göstər')} aria-pressed={visible} className="auth-icon">
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </span>
    </div>
  );
}

function AuthForm({ mode: requestedMode, admin, code, onMode, onClose }: {
  mode: AuthMode;
  admin: boolean;
  code: string | null;
  onMode: (mode: AuthMode) => void;
  onClose: () => void;
}) {
  const { setAccount } = usePlatform();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [password, setPassword] = useState('');
  const [expired, setExpired] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [initialChange, setInitialChange] = useState(false);
  const mode = initialChange ? 'reset' : requestedMode;
  const requestInFlight = useRef(false);
  const newPassword = mode === 'register' || mode === 'reset';
  const strength = evaluatePasswordStrength(password);
  const level = password ? Math.min(4, strength.score) : 0;
  const invalidLink = mode === 'reset' && !initialChange && (!code || expired);
  const hasForm = mode !== 'verify' && !done && !invalidLink;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestInFlight.current) return;
    setError('');
    const fields = new FormData(event.currentTarget);
    const identifier = String(fields.get('identifier') ?? '').trim();
    const email = String(fields.get('email') ?? (identifier.includes('@') ? identifier : '')).trim();
    const secret = String(fields.get('password') ?? '');
    const username = String(fields.get('username') ?? (!identifier.includes('@') ? identifier : '')).trim();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
    const validUsername = /^[a-zA-Z0-9_]{3,20}$/.test(username);
    if (mode !== 'reset' && (admin ? username.toLowerCase() !== 'admin'
      : mode === 'recover' ? !validEmail
      : mode === 'register' ? Boolean(email) && !validEmail
      : !validEmail && !validUsername)) {
      setError(admin ? 'Administrator istifadəçi adı admin olmalıdır.' : 'İstifadəçi adını və ya e-poçt ünvanını yoxla.');
      return;
    }
    if (mode === 'register' && !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError('İstifadəçi adı 3–20 latın hərfi, rəqəm və ya alt xətdən ibarət olmalıdır.');
      return;
    }
    const minimum = initialChange ? 14 : 10;
    if (mode !== 'recover' && (!secret || new TextEncoder().encode(secret).length > 72 || (newPassword && [...secret].length < minimum))) {
      setError(newPassword ? `Şifrə ən azı ${minimum} simvoldan ibarət olmalı və 72 baytı keçməməlidir.` : 'Şifrəni düzgün daxil et.');
      return;
    }
    if (newPassword && secret !== fields.get('repeat')) {
      setError('Daxil etdiyin şifrələr eyni olmalıdır.');
      return;
    }
    if (mode === 'register' && (!fields.has('terms') || !fields.has('adult'))) {
      setError('Yaşını və istifadə şərtlərini təsdiqlə.');
      return;
    }
    requestInFlight.current = true;
    setBusy(true);
    try {
      const payload = mode === 'reset' ? { code, password: secret }
        : mode === 'recover' ? { email }
        : admin ? { username, password: secret, admin: true }
        : { email, password: secret, ...(mode === 'login' && !validEmail && { username }),
          ...(mode === 'register' && { username, acceptTerms: true, confirmAge18: true }) };
      const result = await platformRequest<{ user?: AccountSession; pending?: boolean; registered?: boolean; reset?: boolean; passwordChangeRequired?: boolean }>(
        '/api/auth/session', 'POST', { action: initialChange ? 'change-initial' : mode, ...payload });
      if (result.passwordChangeRequired && admin) {
        setInitialChange(true);
      } else if (mode === 'login' && result.user) {
        setAccount(result.user);
        if (!admin) onClose();
      } else if ((mode === 'register' || mode === 'recover') && (result.pending || result.registered)) {
        setRegistered(result.registered === true);
        setDone(true);
      } else if (mode === 'reset' && result.reset) {
        setAccount(null);
        setDone(true);
        if (!initialChange) window.history.replaceState(window.history.state, '', '/reset-password');
      } else {
        setError('Hesab xidməti sorğunu tamamlaya bilmədi.');
      }
    } catch (reason) {
      const status = reason instanceof PlatformRequestError ? reason.status : 0;
      if (mode === 'reset' && status === 400) {
        setExpired(true);
      } else {
        setError(status === 503 || status === 0 ? 'Hesab xidməti hazırda əlçatan deyil. Bir az sonra yenidən yoxla.'
          : status === 429 ? 'Çox cəhd edildi. Bir az sonra yenidən yoxla.'
          : status === 403 ? 'Bu hesabın giriş icazəsi yoxdur.'
          : mode === 'register' ? 'Qeydiyyat alınmadı. Məlumatları yoxla.'
          : mode === 'recover' ? 'Bərpa sorğusu tamamlanmadı. Bir az sonra yenidən yoxla.'
          : mode === 'reset' ? 'Bu şifrə qəbul edilmədi. Başqa şifrə seç.'
          : 'Giriş məlumatlarını və şifrəni yoxla.');
      }
    } finally {
      requestInFlight.current = false;
      setBusy(false);
    }
  }

  if (!hasForm) {
    const message = invalidLink ? 'Bərpa keçidi etibarsızdır və ya müddəti bitib. Yeni keçid ala bilərsən.'
      : mode === 'recover' ? 'Bu ünvana hesab bağlıdırsa, şifrəni bərpa etmək üçün e-poçt göndəriləcək. Keçidi bu brauzerdə aç.'
      : mode === 'reset' ? 'Şifrən yeniləndi. Yeni şifrən ilə hesabına daxil ola bilərsən.'
      : mode === 'verify' ? 'E-poçt təsdiqindən sonra hesabına daxil ola bilərsən.'
      : registered ? 'Hesab yaradıldı. İndi daxil ola bilərsən.' : 'Qeydiyyatı tamamlamaq üçün e-poçtuna gələn təsdiq keçidini aç.';
    return <div className="auth-result">
      <p role="status"><MailCheck size={22} aria-hidden="true" />{message}</p>
      <button type="button" className="auth-submit" onClick={() => {
        if (initialChange) { setInitialChange(false); setDone(false); setPassword(''); }
        else onMode(invalidLink ? 'recover' : 'login');
      }}>
        {invalidLink ? 'Yeni keçid al' : 'Girişə qayıt'}<ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>;
  }

  return (
    <form className="auth-form" noValidate onSubmit={submit} aria-busy={busy}>
      {mode === 'register' && <Field required name="username" label="İstifadəçi adı" icon={UserRound} autoComplete="username" maxLength={20} />}
      {initialChange && <p className="auth-intro">İlk giriş üçün müvəqqəti şifrəni dəyiş.</p>}
      {mode === 'login' && <Field required name={admin ? 'username' : 'identifier'}
        label={admin ? 'İstifadəçi adı' : 'İstifadəçi adı və ya e-poçt'} icon={UserRound} autoComplete="username" maxLength={254} />}
      {(mode === 'register' || mode === 'recover') && <Field required={mode === 'recover'} name="email"
        label={mode === 'register' ? 'E-poçt ünvanı (istəyə bağlı)' : 'E-poçt ünvanı'}
        icon={Mail} type="email" autoComplete="email" maxLength={254} />}
      {mode !== 'recover' && <Field required name="password" label={mode === 'reset' ? 'Yeni şifrə' : 'Şifrə'} icon={LockKeyhole} revealable
        autoComplete={newPassword ? 'new-password' : 'current-password'} maxLength={72}
        {...(newPassword && { onChange: (event: React.ChangeEvent<HTMLInputElement>) => setPassword(event.target.value), 'aria-describedby': 'auth-strength' })} />}
      {newPassword && (
        <div className="auth-strength" id="auth-strength" aria-live="polite">
          <div className="auth-meter" data-level={level} aria-hidden="true">
            {[1, 2, 3, 4].map(index => <i key={index} data-active={index <= level} />)}
          </div>
          <span>{password ? 'Şifrə gücü · ' + (level < 2 ? 'Zəif' : level < 4 ? 'Orta' : 'Güclü') : initialChange ? 'Ən azı 14 simvol' : 'Ən azı 10 simvol'}</span>
        </div>
      )}
      {newPassword && <Field required name="repeat" label="Şifrəni təsdiqlə" icon={KeyRound} revealable autoComplete="new-password" maxLength={72} />}
      {mode === 'login' && !admin && <button type="button" className="auth-link auth-forgot" disabled={busy} onClick={() => onMode('recover')}>Şifrəni unutdum</button>}
      {mode === 'register' && (
        <div className="auth-consent">
          <label><input required type="checkbox" name="terms" />
            <span><a href="/terms" target="_blank" rel="noopener noreferrer">İstifadə şərtləri</a> və <a href="/privacy" target="_blank" rel="noopener noreferrer">məxfilik siyasəti</a> ilə razıyam.</span>
          </label>
          <label><input required type="checkbox" name="adult" /><span>18 yaşım tamam olub.</span></label>
        </div>
      )}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button type="submit" className="auth-submit" disabled={busy}>
        {busy ? 'Gözlə…' : mode === 'register' ? 'Hesab yarat' : mode === 'recover' ? 'Bərpa keçidini göndər' : mode === 'reset' ? 'Şifrəni yenilə' : 'Daxil ol'}
        {busy ? <LoaderCircle className="auth-spinner" size={19} aria-hidden="true" /> : <ArrowRight size={19} aria-hidden="true" />}
      </button>
      {mode === 'register' && <p className="auth-switch">Artıq hesabın var? <button type="button" className="auth-link" disabled={busy} onClick={() => onMode('login')}>Daxil ol</button></p>}
      {mode === 'login' && !admin && <p className="auth-switch">Hesabın yoxdur? <button type="button" className="auth-link" disabled={busy} onClick={() => onMode('register')}>Qeydiyyatdan keç</button></p>}
    </form>
  );
}

export function AuthDialog({ mode, admin = false, onMode = () => {}, onClose }: {
  mode: AuthMode;
  admin?: boolean;
  onMode?: (mode: AuthMode) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const backdropPress = useRef(false);
  const [code] = useState(() => new URLSearchParams(window.location.search).get('code'));
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo(0, 0);
  }, [mode]);

  return (
    <dialog ref={dialog} className="auth-dialog" aria-labelledby="auth-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onPointerDown={event => { backdropPress.current = event.target === dialog.current; }}
      onClick={event => { if (backdropPress.current && event.target === dialog.current) onClose(); }}>
      <section className="auth-content">
          <div className="auth-header"><Logo lightSurface onClick={onClose} /><button type="button" className="auth-icon auth-close" aria-label="Pəncərəni bağla" onClick={onClose}><X size={20} aria-hidden="true" /></button></div>
          <h1 ref={title} id="auth-title" tabIndex={-1}>{admin ? 'İdarəetmə panelinə giriş' : headings[mode]}</h1>
          {!admin && (mode === 'login' || mode === 'register') && (
            <div className="auth-tabs" role="group" aria-label="Hesab əməliyyatları">
              <button type="button" aria-pressed={mode === 'login'} onClick={() => onMode('login')}>Giriş</button>
              <button type="button" aria-pressed={mode === 'register'} onClick={() => onMode('register')}>Qeydiyyat</button>
            </div>
          )}
          {!admin && mode !== 'login' && mode !== 'register' && (
            <button type="button" className="auth-link auth-back" onClick={() => onMode('login')}><ArrowLeft size={16} aria-hidden="true" /> Girişə qayıt</button>
          )}
          {mode === 'recover' && <p className="auth-intro">Hesabına bağlı e-poçt ünvanını daxil et.</p>}
          <AuthForm key={mode} mode={mode} admin={admin} code={code} onMode={onMode} onClose={onClose} />
      </section>
    </dialog>
  );
}

export function AuthOverlay() {
  const { authMode, setAuthMode, currentPath } = usePlatform();
  useEffect(() => {
    if (window.location.pathname === '/verify-email' && window.location.hash) {
      window.history.replaceState(window.history.state, '', '/verify-email');
    }
  }, []);
  if (!authMode || currentPath === '/admin') return null;

  function setMode(mode: AuthMode | null) {
    if (authModeForPath(window.location.pathname) && mode !== authMode) {
      window.history.replaceState(window.history.state, '', currentPath);
    }
    setAuthMode(mode);
  }

  return <AuthDialog mode={authMode} onMode={setMode} onClose={() => setMode(null)} />;
}
