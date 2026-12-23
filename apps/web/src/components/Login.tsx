import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, TriangleAlert } from 'lucide-react';
import { LogoFull } from './Logo';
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
  const [email, setEmail] = useState(isAppwriteConfigured ? '' : localAdminEmail());
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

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

  return (
    <div className="taj-atmosphere relative flex min-h-full items-center justify-center overflow-hidden p-4">
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-60"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0,224 C240,120 480,320 720,224 C960,128 1200,288 1440,176 L1440,320 L0,320 Z" fill="rgba(18, 150, 232,0.25)" />
        <path d="M0,272 C260,192 520,336 780,256 C1040,176 1240,304 1440,240 L1440,320 L0,320 Z" fill="rgba(11, 94, 215,0.18)" />
      </svg>

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <form onSubmit={submit} className="glass relative w-full max-w-md rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <LogoFull size={168} />
          <h1 className="sr-only">TAJ LABS Admin Control Center</h1>
          <p className="mt-1 text-[11px] font-semibold tracking-[0.28em] text-taj-muted uppercase">
            — Admin Control Center —
          </p>
          <p className="mt-3 text-sm text-taj-muted">
            {firstRun
              ? 'First-time setup: create your Super Admin password to take control of the ecosystem.'
              : 'Sign in to manage your projects, releases and ecosystem.'}
          </p>
        </div>

        {!isAppwriteConfigured && (
          <div className="mt-5 flex gap-2.5 rounded-2xl border border-amber-200/70 bg-amber-50/80 p-3.5 text-[13px] text-amber-800">
            <TriangleAlert size={17} className="mt-0.5 shrink-0" />
            <span>
              <strong>{firstRun ? 'Local Super Admin setup.' : 'Local mode.'}</strong> Appwrite live
              sync is not configured yet (add the <code className="font-mono text-xs">VITE_APPWRITE_*</code>{' '}
              values from <code className="font-mono text-xs">.env.example</code> to enable it). Until
              then, admin access and content live in this browser only — your password is stored
              solely as a salted hash, never in plain text.
            </span>
          </div>
        )}

        <div className="mt-6 space-y-4">
          <Field label={firstRun ? 'Super Admin email' : 'Email'}>
            <div className="relative">
              <Mail size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
              <input
                className="field pl-9"
                type="email"
                autoComplete="email"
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
            hint={firstRun ? 'At least 10 characters. You will use this to sign in on this browser.' : undefined}
          >
            <div className="relative">
              <Lock size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
              <input
                className="field pr-10 pl-9"
                type={showPassword ? 'text' : 'password'}
                autoComplete={firstRun ? 'new-password' : 'current-password'}
                placeholder={firstRun ? 'Choose a strong password' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-taj-muted hover:text-taj-ink"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </Field>
          {firstRun && (
            <Field label="Confirm password">
              <div className="relative">
                <KeyRound size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
                <input
                  className="field pl-9"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
            </Field>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-taj-muted">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0b5ed7]"
            />
            Remember session
          </label>
          {!firstRun && (
            <button type="button" onClick={forgot} className="font-medium text-taj-violet hover:underline">
              Forgot password?
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
            {error}
          </p>
        )}
        {notice && (
          <p className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
            {notice}
          </p>
        )}

        <Btn variant="primary" type="submit" disabled={busy} className="mt-6 w-full justify-center py-2.5">
          {busy
            ? firstRun
              ? 'Creating Super Admin…'
              : 'Signing in…'
            : firstRun
              ? 'Create Super Admin & enter'
              : 'Secure Login'}
        </Btn>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-taj-muted">
          <ShieldCheck size={14} /> Protected admin access · No public registration
        </p>
        <p className="mt-2 text-center text-xs text-taj-muted">
          <Link to="/" className="font-medium text-taj-violet hover:underline">
            ← Back to the public website
          </Link>
        </p>
      </form>
    </div>
  );
}
