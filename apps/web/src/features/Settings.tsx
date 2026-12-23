import { useState, type FormEvent } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAdminStore } from '../hooks/useAdminStore';
import { Badge, Btn, Card, Field, SectionHeader } from '../components/ui';
import { isValidUrl } from '../utils';
import { integrationStatus, isAppwriteConfigured } from '../services/appwrite/config';
import { changeEmail, changePassword } from '../services/appwrite/auth';
import { changeLocalPassword, hasLocalAdmin } from '../services/localAuth';
import { ContentSync } from './ContentSync';

export function Settings({
  userEmail,
  onLogout,
}: {
  userEmail: string;
  onLogout: () => void;
}) {
  const { state, update, log, toast } = useAdminStore();
  const [form, setForm] = useState(state.settings);
  const [error, setError] = useState('');

  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [securityNotice, setSecurityNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const savePlatform = (e: FormEvent) => {
    e.preventDefault();
    for (const [label, url] of [
      ['Website URL', form.websiteUrl],
      ['GitHub URL', form.githubUrl],
      ['Privacy policy URL', form.privacyPolicyUrl],
      ['Terms URL', form.termsUrl],
    ] as const) {
      if (!isValidUrl(url)) return setError(`${label} must be a valid http(s) URL or empty.`);
    }
    setError('');
    update({ settings: form });
    log('Settings updated', 'Platform settings');
    toast('Settings saved');
  };

  const requireLive = (): boolean => {
    if (!isAppwriteConfigured) {
      setSecurityError(
        'Account changes activate once Appwrite Authentication is configured. Nothing was changed.',
      );
      return false;
    }
    return true;
  };

  const submitEmail = async (e: FormEvent) => {
    e.preventDefault();
    setSecurityError('');
    setSecurityNotice('');
    if (!requireLive()) return;
    setBusy(true);
    try {
      await changeEmail(newEmail.trim(), emailPassword);
      log('Admin email change requested', 'Account & Security');
      setSecurityNotice(
        'Email change requested. Verify the new address from the message Appwrite sends before it takes effect.',
      );
      setNewEmail('');
      setEmailPassword('');
    } catch (err) {
      setSecurityError(err instanceof Error ? err.message : 'Could not change email.');
    } finally {
      setBusy(false);
    }
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    setSecurityError('');
    setSecurityNotice('');
    if (newPassword.length < 10)
      return setSecurityError('Use a password of at least 10 characters.');
    if (newPassword !== confirmPassword)
      return setSecurityError('New password and confirmation do not match.');
    if (!isAppwriteConfigured) {
      // Local Super Admin: verify + re-hash in this browser.
      if (!hasLocalAdmin()) return setSecurityError('No local Super Admin account exists on this browser yet.');
      setBusy(true);
      try {
        await changeLocalPassword(currentPassword, newPassword);
        log('Admin password changed', 'Account & Security (local)');
        setSecurityNotice('Password changed for this browser. Use the new password next time you sign in here.');
        setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      } catch (err) {
        setSecurityError(err instanceof Error ? err.message : 'Could not change password.');
      } finally { setBusy(false); }
      return;
    }
    setBusy(true);
    try {
      await changePassword(newPassword, currentPassword);
      log('Admin password changed', 'Account & Security');
      setSecurityNotice('Password changed. Other sessions should be signed out for safety.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setSecurityError(err instanceof Error ? err.message : 'Could not change password.');
    } finally {
      setBusy(false);
    }
  };

  const integrations = [
    { name: 'Appwrite (shared backend)', ok: integrationStatus.appwrite, note: 'Auth + TablesDB source of truth' },
    { name: 'Cloudflare R2 (media)', ok: integrationStatus.r2PublicDelivery, note: 'Public media delivery URL' },
    { name: 'GitHub Releases (binaries)', ok: integrationStatus.github, note: 'Release asset distribution' },
  ];

  return (
    <>
      <SectionHeader
        title="Settings"
        subtitle="Configure your platform, branding, integrations and account security."
      />

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">Platform Settings</h2>
          <form onSubmit={savePlatform} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Platform name">
                <input className="field" value={form.platformName}
                  onChange={(e) => setForm({ ...form, platformName: e.target.value })} />
              </Field>
              <Field label="Tagline">
                <input className="field" value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
              </Field>
              <Field label="Website URL">
                <input className="field" value={form.websiteUrl} placeholder="https://…"
                  onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} />
              </Field>
              <Field label="GitHub URL">
                <input className="field" value={form.githubUrl} placeholder="https://github.com/…"
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
              </Field>
              <Field label="Contact email">
                <input className="field" type="email" value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
              </Field>
              <Field label="Privacy policy URL">
                <input className="field" value={form.privacyPolicyUrl} placeholder="https://…"
                  onChange={(e) => setForm({ ...form, privacyPolicyUrl: e.target.value })} />
              </Field>
              <Field label="Terms of service URL">
                <input className="field" value={form.termsUrl} placeholder="https://…"
                  onChange={(e) => setForm({ ...form, termsUrl: e.target.value })} />
              </Field>
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">
                Brand accent
              </span>
              <div className="flex gap-2" aria-label="Brand accent colours">
                {['#1296e8', '#0b5ed7', '#073b7a', '#e3f0ff'].map((c) => (
                  <span key={c} title={c} className="h-7 w-7 rounded-full border border-white shadow"
                    style={{ background: c }} />
                ))}
              </div>
            </div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</p>}
            <div className="flex justify-end">
              <Btn variant="primary" type="submit">Save Settings</Btn>
            </div>
          </form>

          <h2 className="mt-8 mb-3 font-semibold">Integrations</h2>
          <ul className="space-y-2">
            {integrations.map((i) => (
              <li key={i.name} className="flex items-center justify-between gap-3 rounded-2xl bg-white/60 px-4 py-3 text-sm">
                <span>
                  <span className="font-medium">{i.name}</span>
                  <span className="block text-xs text-taj-muted">{i.note}</span>
                </span>
                <Badge tone={i.ok ? 'green' : 'amber'}>
                  {i.ok ? 'Configured' : 'Not configured'}
                </Badge>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-taj-muted">
            Configuration comes from environment variables only. Secret keys are never shown or
            stored in this frontend.
          </p>
        </Card>

        <Card>
          <h2 className="mb-1 flex items-center gap-2 font-semibold">
            <ShieldCheck size={18} className="text-taj-violet" /> Account &amp; Security
          </h2>
          <p className="mb-4 text-sm text-taj-muted">
            Signed in as <span className="font-medium break-all text-taj-ink">{userEmail || 'Administrator'}</span>.
            There is no public registration; only authorised administrators can access this
            dashboard, enforced by Appwrite backend permissions.
          </p>

          {securityError && (
            <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{securityError}</p>
          )}
          {securityNotice && (
            <p className="mb-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">{securityNotice}</p>
          )}

          <form onSubmit={submitEmail} className="space-y-3">
            <h3 className="text-sm font-semibold">Change Email</h3>
            <Field label="Current email">
              <input className="field" value={userEmail} disabled placeholder="Administrator email" />
            </Field>
            <Field label="New email">
              <input className="field" type="email" value={newEmail} required
                onChange={(e) => setNewEmail(e.target.value)} />
            </Field>
            <Field label="Current password (confirmation)">
              <input className="field" type="password" autoComplete="current-password"
                value={emailPassword} required
                onChange={(e) => setEmailPassword(e.target.value)} />
            </Field>
            <div className="flex justify-end">
              <Btn type="submit" disabled={busy}>Change Email</Btn>
            </div>
          </form>

          <form onSubmit={submitPassword} className="mt-7 space-y-3">
            <h3 className="text-sm font-semibold">Change Password</h3>
            <Field label="Current password">
              <input className="field" type="password" autoComplete="current-password"
                value={currentPassword} required
                onChange={(e) => setCurrentPassword(e.target.value)} />
            </Field>
            <Field label="New password" hint="At least 10 characters.">
              <input className="field" type="password" autoComplete="new-password"
                value={newPassword} required
                onChange={(e) => setNewPassword(e.target.value)} />
            </Field>
            <Field label="Confirm new password">
              <input className="field" type="password" autoComplete="new-password"
                value={confirmPassword} required
                onChange={(e) => setConfirmPassword(e.target.value)} />
            </Field>
            <div className="flex justify-end">
              <Btn variant="primary" type="submit" disabled={busy}>Change Password</Btn>
            </div>
          </form>

          <div className="mt-7 rounded-2xl bg-white/60 p-4 text-sm">
            <div className="font-semibold">Session Management</div>
            <p className="mt-1 text-taj-muted">
              {isAppwriteConfigured
                ? 'Sessions are managed by Appwrite Authentication and expire automatically. Changing your email or password should invalidate other sessions.'
                : 'Local mode: your session and salted password hash live only in this browser. Export your content JSON regularly (below) — clearing site data removes both. Appwrite Auth takes over once configured.'}
            </p>
            <Btn variant="danger" className="mt-3" onClick={onLogout}>
              <LogOut size={15} /> Log out
            </Btn>
          </div>
        </Card>

        <ContentSync />
      </div>
    </>
  );
}
