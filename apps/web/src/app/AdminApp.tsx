import { useEffect, useState } from 'react';
import type { SectionId } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import { Login } from '../components/Login';
import { Shell } from '../components/Shell';
import { Dashboard } from '../features/Dashboard';
import { Projects } from '../features/Projects';
import { Releases } from '../features/Releases';
import { Media } from '../features/Media';
import { Categories, Technologies } from '../features/Taxonomy';
import { Announcements } from '../features/Announcements';
import { FeedbackInbox, SuggestionsInbox } from '../features/Inbox';
import { Analytics, AuditLogs } from '../features/Analytics';
import { Settings } from '../features/Settings';
import { isAppwriteConfigured } from '../services/appwrite/config';
import { logout, restoreSession } from '../services/appwrite/auth';
import { endLocalSession, localSessionEmail } from '../services/localAuth';
import { useDocumentTitle, useRouter } from './router';

const SECTIONS: SectionId[] = [
  'dashboard', 'projects', 'releases', 'media', 'categories', 'technologies',
  'announcements', 'feedback', 'suggestions', 'analytics', 'audit', 'settings',
];

export default function AdminApp() {
  useDocumentTitle('Admin Control Center — TAJ LABS');
  const { path, navigate } = useRouter();
  const segment = path.replace(/^\/admin\/?/, '').split('/')[0] as SectionId;
  const section: SectionId = SECTIONS.includes(segment) ? segment : 'dashboard';

  const [auth, setAuth] = useState<
    { kind: 'checking' } | { kind: 'signed-out' } | { kind: 'admin'; email: string }
  >(() => {
    if (isAppwriteConfigured) return { kind: 'checking' };
    const email = localSessionEmail();
    return email ? { kind: 'admin', email } : { kind: 'signed-out' };
  });
  const [createSignal, setCreateSignal] = useState(0);
  const { setActor, setLiveAdmin } = useAdminStore();

  useEffect(() => {
    if (auth.kind === 'admin') {
      setActor(auth.email);
      // Appwrite session is live: pull remote content and diff-sync edits.
      if (isAppwriteConfigured) setLiveAdmin(true);
    } else if (auth.kind === 'signed-out') {
      setLiveAdmin(false);
    }
  }, [auth, setActor, setLiveAdmin]);

  useEffect(() => {
    if (!isAppwriteConfigured) return;
    restoreSession().then((user) => {
      setAuth(user ? { kind: 'admin', email: user.email } : { kind: 'signed-out' });
    });
  }, []);

  const goSection = (target: SectionId) =>
    navigate(target === 'dashboard' ? '/admin' : `/admin/${target}`);

  const quickCreate = (target: SectionId) => {
    goSection(target);
    if (['projects', 'releases', 'announcements'].includes(target)) {
      setCreateSignal((n) => n + 1);
    }
  };

  const handleLogout = async () => {
    if (isAppwriteConfigured) await logout().catch(() => undefined);
    endLocalSession();
    setActor('Administrator');
    setLiveAdmin(false);
    setAuth({ kind: 'signed-out' });
    navigate('/admin');
  };

  if (auth.kind === 'checking') {
    return (
      <div className="taj-atmosphere flex h-full items-center justify-center text-sm text-taj-muted">
        Checking your administrator session…
      </div>
    );
  }

  // Protected: nothing of the dashboard renders until the Super Admin has
  // signed in (Appwrite when configured, local hashed-password otherwise).
  if (auth.kind === 'signed-out') {
    return (
      <div className="h-full">
        <Login onAuthenticated={(email) => setAuth({ kind: 'admin', email })} />
      </div>
    );
  }

  return (
    <Shell
      section={section}
      onNavigate={goSection}
      onQuickCreate={quickCreate}
      userLabel={auth.email}
      onLogout={handleLogout}
    >
      {section === 'dashboard' && (
        <Dashboard onNavigate={goSection} onQuickCreate={quickCreate} />
      )}
      {section === 'projects' && <Projects createSignal={createSignal} />}
      {section === 'releases' && <Releases createSignal={createSignal} />}
      {section === 'media' && <Media />}
      {section === 'categories' && <Categories />}
      {section === 'technologies' && <Technologies />}
      {section === 'announcements' && <Announcements createSignal={createSignal} />}
      {section === 'feedback' && <FeedbackInbox />}
      {section === 'suggestions' && <SuggestionsInbox />}
      {section === 'analytics' && <Analytics />}
      {section === 'audit' && <AuditLogs />}
      {section === 'settings' && <Settings userEmail={auth.email} onLogout={handleLogout} />}
    </Shell>
  );
}

