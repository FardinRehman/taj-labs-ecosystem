import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Info, KeyRound, Loader2, Lock, Mail, ShieldCheck, TriangleAlert } from 'lucide-react';
import { LogoMark } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { Btn, Field } from './ui';
import { Link } from '../app/router';
import { OWNER_EMAIL } from '../data/content';
import { isAppwriteConfigured } from '../services/appwrite/config';
import { login, requestPasswordRecovery } from '../services/appwrite/auth';
import {
  hasLocalAdmin,
  localAdminEmail,
  setupLocalAdmin,
  startLocalSession,
  verifyLocalLogin,
} from '../services/localAuth';

/**
 * Admin sign-in.
 * - Appwrite configured  → real Appwrite Authentication (admin label required).
 * - Appwrite absent, no local admin yet → first-run Super Admin setup for the
 *   owner email; he sets the password, only a salted hash is stored locally.
 * - Appwrite absent, local admin exists → local sign-in against that hash.
 * No public registration in any mode.
 */
export function Login({ onAuthenticated }: { onAuthenticated: (email: string) => void }) {
  const firstRun = !isAppwriteConfigured && !hasLocalAdmin();
  const [email, setEmail] = useState(isAppwriteConfigured ? 'fardinrehman63@gmail.com' : localAdminEmail());
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const mismatch = firstRun && confirm.length > 0 && password !== confirm;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (isAppwriteConfigured) {
        const user = await login(email.trim(), password);
        onAuthenticated(user.email);
        return;
      }
      if (firstRun) {
        if (password !== confirm) throw new Error('Password and confirmation do not match.');
        await setupLocalAdmin(email, password);
        startLocalSession(OWNER_EMAIL, remember);
        onAuthenticated(OWNER_EMAIL);
        return;
      }
      const ok = await verifyLocalLogin(email, password);
      if (!ok) throw new Error('Incorrect email or password for the Super Admin account on this browser.');
      startLocalSession(email.trim().toLowerCase(), remember);
      onAuthenticated(email.trim().toLowerCase());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError('');
    setNotice('');
    if (!isAppwriteConfigured) {
      setNotice(
        'Local mode has no email recovery: the password hash lives only in this browser. If it is lost, clear this site’s data in your browser to run first-time setup again (admin content stored locally will also be cleared — export it first from Settings when you can).',
      );
      return;
    }
    if (!email.trim()) {
      setError('Enter your administrator email first, then choose “Forgot password?”.');
      return;
    }
    try {
      await requestPasswordRecovery(email.trim());
      setNotice('If that email belongs to an administrator account, a recovery link is on its way.');
    } catch {
      setError('Could not start password recovery. Please try again shortly.');
    }
  };

  const eyeToggle = (
    <button
      type="button"
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      aria-pressed={showPassword}
      onClick={() => setShowPassword((v) => !v)}
      className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-taj-muted transition hover:bg-taj-lavender hover:text-taj-ink focus-visible:ring-2 focus-visible:ring-taj-blue focus-visible:outline-none"
    >
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  return (
    <div className="taj-atmosphere relative min-h-full overflow-x-clip px-4 py-5 sm:py-10">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          className="absolute inset-x-0 bottom-0 h-56 w-full opacity-50 sm:h-72"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path d="M0,224 C240,120 480,320 720,224 C960,128 1200,288 1440,176 L1440,320 L0,320 Z" fill="rgba(18, 150, 232,0.22)" />
          <path d="M0,272 C260,192 520,336 780,256 C1040,176 1240,304 1440,240 L1440,320 L0,320 Z" fill="rgba(11, 94, 215,0.15)" />
        </svg>
      </div>

      <div className="relative mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-[26rem] flex-col justify-center sm:min-h-[calc(100dvh-5rem)]">
        {/* Top row lives outside the card so nothing overlaps it on phones */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="glass-soft inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-taj-muted transition hover:text-taj-ink"
          >
            <ArrowLeft size={16} /> Public website
          </Link>
          <ThemeToggle />
        </div>

        <form
          onSubmit={submit}
          noValidate={false}
          className="glass w-full rounded-[1.75rem] p-6 sm:p-8"
          aria-labelledby="admin-login-title"
        >
          <div className="flex flex-col items-center text-center">
            <LogoMark size={72} />
            <p className="mt-4 text-[11px] font-bold tracking-[0.3em] text-taj-violet uppercase">
              TAJ LABS
            </p>
            <h1 id="admin-login-title" className="mt-1.5 text-[1.65rem] leading-tight font-bold tracking-tight text-taj-ink">
              {firstRun ? 'Set up Super Admin' : 'Admin Control Center'}
            </h1>
            <p className="mt-2 max-w-[19rem] text-sm leading-relaxed text-taj-muted">
              {firstRun
                ? 'Create your Super Admin password to take control of the ecosystem.'
                : 'Sign in to manage your projects, releases and ecosystem.'}
            </p>
          </div>

          {!isAppwriteConfigured && (
            <div className="mt-6 flex gap-2.5 rounded-2xl border border-taj-blue/20 bg-taj-lavender/60 p-3.5 text-[13px] leading-relaxed text-taj-ink">
              <Info size={17} className="mt-0.5 shrink-0 text-taj-violet" aria-hidden />
              <span>
                <strong className="font-semibold">{firstRun ? 'First-time local setup. ' : 'Local mode. '}</strong>
                Appwrite live sync is pending, so access and content stay in this browser for now.
                Your password is stored only as a salted hash — never in plain text.
              </span>
            </div>
          )}

          <div className="mt-6 space-y-4">
            <Field
              label={firstRun ? 'Super Admin email' : 'Email'}
              hint={!isAppwriteConfigured ? 'Owner account — fixed, no public registration.' : undefined}
            >
              <div className="relative">
                <Mail size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-taj-muted" aria-hidden />
                <input
                  className="field pl-10"
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  readOnly={!isAppwriteConfigured}
                  required
                />
              </div>
            </Field>

            <Field
              label={firstRun ? 'Create password' : 'Password'}
              hint={firstRun ? 'At least 10 characters — you will use this to sign in on this browser.' : undefined}
            >
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-taj-muted" aria-hidden />
                <input
                  className="field pr-12 pl-10"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={firstRun ? 'new-password' : 'current-password'}
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={firstRun ? 'Choose a strong password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={firstRun ? 10 : undefined}
                  required
                />
                {eyeToggle}
              </div>
            </Field>

            {firstRun && (
              <Field label="Confirm password">
                <div className="relative">
                  <KeyRound size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-taj-muted" aria-hidden />
                  <input
                    className={`field pr-12 pl-10 ${mismatch ? 'border-red-400 focus:border-red-500' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    name="confirm-password"
                    autoComplete="new-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="Repeat your password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    aria-invalid={mismatch}
                    aria-describedby={mismatch ? 'confirm-mismatch' : undefined}
                    required
                  />
                  {eyeToggle}
                </div>
                {mismatch && (
                  <span id="confirm-mismatch" className="mt-1.5 block text-xs font-medium text-red-600">
                    Passwords do not match yet.
                  </span>
                )}
              </Field>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-taj-muted select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-5 w-5 shrink-0 rounded accent-[#0b5ed7]"
              />
              Remember session
            </label>
            {!firstRun && (
              <button
                type="button"
                onClick={forgot}
                className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-taj-violet hover:underline"
              >
                Forgot password?
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-3 flex gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-relaxed text-red-700">
              <TriangleAlert size={17} className="mt-0.5 shrink-0" aria-hidden />
              <span>{error}</span>
            </p>
          )}
          {notice && (
            <p role="status" className="mt-3 flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm leading-relaxed text-emerald-800">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden />
              <span>{notice}</span>
            </p>
          )}

          <Btn
            variant="primary"
            type="submit"
            disabled={busy || mismatch}
            aria-busy={busy}
            className="mt-5 min-h-12 w-full justify-center rounded-2xl text-[15px] font-semibold"
          >
            {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
            {busy
              ? firstRun
                ? 'Creating Super Admin…'
                : 'Signing in…'
              : firstRun
                ? 'Create Super Admin & enter'
                : 'Secure Login'}
          </Btn>
        </form>

        <p className="mt-5 flex items-center justify-center gap-1.5 px-2 text-center text-xs text-taj-muted">
          <ShieldCheck size={14} className="shrink-0" aria-hidden />
          Protected admin access · No public registration
          {!isAppwriteConfigured && ' · Local mode until Appwrite is configured'}
        </p>
      </div>
    </div>
  );
}
