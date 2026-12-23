import { useMemo, useState, type ReactNode } from 'react';
import {
  BarChart3, Bell, ChevronDown, FolderKanban, Image as ImageIcon, LayoutDashboard,
  Lightbulb, LogOut, Megaphone, Menu, MessageSquare, Plus, Rocket, ScrollText,
  Search, Settings, Shapes, Wrench, X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SectionId } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import { LogoLockup } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { Badge, Btn } from './ui';
import { formatDateTime } from '../utils';
import { isAppwriteConfigured } from '../services/appwrite/config';

export const NAV: { id: SectionId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'releases', label: 'Releases', icon: Rocket },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'categories', label: 'Categories', icon: Shapes },
  { id: 'technologies', label: 'Technologies', icon: Wrench },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'suggestions', label: 'Suggestions', icon: Lightbulb },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'audit', label: 'Audit Logs', icon: ScrollText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const QUICK_CREATE: { label: string; section: SectionId }[] = [
  { label: 'Create Project', section: 'projects' },
  { label: 'Publish Release', section: 'releases' },
  { label: 'Upload Media', section: 'media' },
  { label: 'Create Announcement', section: 'announcements' },
  { label: 'Review Feedback', section: 'feedback' },
];

export function Shell({
  section,
  onNavigate,
  onQuickCreate,
  userLabel,
  onLogout,
  children,
}: {
  section: SectionId;
  onNavigate: (s: SectionId) => void;
  onQuickCreate: (s: SectionId) => void;
  userLabel: string;
  onLogout: () => void;
  children: ReactNode;
}) {
  const { state, update, toasts } = useAdminStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [query, setQuery] = useState('');

  const unread = state.notifications.filter((n) => !n.read).length;
  const pendingFeedback = state.feedback.filter((f) => f.status === 'New').length;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: { label: string; kind: string; section: SectionId }[] = [];
    state.projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q)) hits.push({ label: p.name, kind: 'Project', section: 'projects' });
    });
    state.releases.forEach((r) => {
      if (`${r.version} ${r.releaseTitle}`.toLowerCase().includes(q))
        hits.push({ label: `v${r.version} — ${r.releaseTitle}`, kind: 'Release', section: 'releases' });
    });
    state.announcements.forEach((a) => {
      if (a.title.toLowerCase().includes(q)) hits.push({ label: a.title, kind: 'Announcement', section: 'announcements' });
    });
    state.media.forEach((m) => {
      if (m.fileName.toLowerCase().includes(q)) hits.push({ label: m.fileName, kind: 'Media', section: 'media' });
    });
    return hits.slice(0, 8);
  }, [query, state]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pt-5 pb-4">
        {collapsed ? (
          <button onClick={() => setCollapsed(false)} aria-label="Expand sidebar" className="mx-auto">
            <LogoLockup compact />
          </button>
        ) : (
          <>
            <LogoLockup />
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-taj-muted hover:bg-white lg:hidden"
            >
              <X size={18} />
            </button>
          </>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Admin sections">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = section === id;
          return (
            <button
              key={id}
              title={collapsed ? label : undefined}
              onClick={() => {
                onNavigate(id);
                setDrawerOpen(false);
              }}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'taj-gradient text-white shadow-[0_8px_20px_rgba(11, 94, 215,0.35)]'
                  : 'text-taj-muted hover:bg-white/70 hover:text-taj-ink'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="flex-1 text-left">{label}</span>}
              {!collapsed && id === 'feedback' && pendingFeedback > 0 && (
                <Badge tone={active ? 'lavender' : 'blue'}>{pendingFeedback}</Badge>
              )}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="mx-3 mb-4 rounded-2xl bg-white/55 p-3.5 text-xs text-taj-muted">
          <div className="font-semibold text-taj-ink">TAJ LABS Ecosystem</div>
          <p className="mt-0.5">Manage once. Publish everywhere.</p>
          <p className="mt-2">
            {isAppwriteConfigured ? (
              <Badge tone="green">Appwrite connected</Badge>
            ) : (
              <>
                <Badge tone="amber">Local mode</Badge>
                <span className="mt-1 block">Appwrite sync not configured yet.</span>
              </>
            )}
          </p>
          <button
            onClick={() => setCollapsed(true)}
            className="mt-3 hidden font-medium text-taj-violet hover:underline lg:block"
          >
            Collapse sidebar
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="taj-atmosphere flex h-full">
      {/* Desktop sidebar */}
      <aside
        className={`glass m-3 mr-0 hidden shrink-0 rounded-[1.75rem] transition-all lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {sidebar}
      </aside>

      {/* Mobile / tablet drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-[#202132]/25 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="glass fixed inset-y-3 left-3 z-50 w-[min(16rem,calc(100vw-2rem))] rounded-[1.75rem] lg:hidden"
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="glass-soft relative z-30 m-2 mb-0 flex flex-wrap items-center gap-2 rounded-3xl px-3 py-2.5 sm:m-3 sm:mb-0 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-3">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl p-2 text-taj-muted hover:bg-white lg:hidden"
          >
            <Menu size={20} />
          </button>

          <div className="relative order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1 sm:max-w-md">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
            <input
              className="field pl-9"
              placeholder="Search projects, releases, media…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Global search"
            />
            {searchResults.length > 0 && (
              <div className="glass absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl p-1.5">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onNavigate(r.section);
                      setQuery('');
                    }}
                    className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-white"
                  >
                    <span className="truncate">{r.label}</span>
                    <Badge>{r.kind}</Badge>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <div className="relative">
              <Btn variant="primary" onClick={() => setQuickOpen((o) => !o)}>
                <Plus size={16} /> <span className="hidden sm:inline">Quick Create</span>
                <ChevronDown size={14} />
              </Btn>
              {quickOpen && (
                <div className="glass absolute right-0 mt-2 w-52 rounded-2xl p-1.5">
                  {QUICK_CREATE.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onQuickCreate(item.section);
                        setQuickOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center rounded-xl px-3 py-2 text-left text-sm hover:bg-white"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                aria-label="Notifications"
                onClick={() => setBellOpen((o) => !o)}
                className="relative flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-white/75 text-taj-muted shadow-sm transition hover:bg-white hover:text-taj-ink"
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-taj-violet px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="glass absolute right-0 mt-2 max-h-[min(24rem,70dvh)] w-[min(20rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl p-2">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-semibold">Notifications</span>
                    {state.notifications.length > 0 && (
                      <button
                        className="text-xs font-medium text-taj-violet hover:underline"
                        onClick={() =>
                          update({
                            notifications: state.notifications.map((n) => ({ ...n, read: true })),
                          })
                        }
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {state.notifications.length === 0 ? (
                    <p className="px-2 py-6 text-center text-sm text-taj-muted">
                      No notifications yet. Real events — new feedback, publishes, uploads — will
                      appear here.
                    </p>
                  ) : (
                    state.notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          update({
                            notifications: state.notifications.map((x) =>
                              x.id === n.id ? { ...x, read: true } : x,
                            ),
                          });
                          onNavigate(n.section);
                          setBellOpen(false);
                        }}
                        className={`w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-white ${
                          n.read ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="text-sm font-medium">{n.title}</div>
                        <div className="text-xs text-taj-muted">{n.body}</div>
                        <div className="mt-0.5 text-[11px] text-taj-muted">
                          {formatDateTime(n.createdAt)}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setAvatarOpen((o) => !o)}
                className="flex min-h-11 items-center gap-2 rounded-xl bg-white/75 py-1.5 pr-2.5 pl-1.5 shadow-sm transition hover:bg-white"
                aria-label="Account menu"
              >
                <span className="taj-gradient flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white">
                  {userLabel.trim().charAt(0).toUpperCase() || 'A'}
                </span>
                <span className="hidden max-w-36 truncate text-sm font-medium md:block">
                  {userLabel}
                </span>
                <ChevronDown size={14} className="text-taj-muted" />
              </button>
              {avatarOpen && (
                <div className="glass absolute right-0 mt-2 w-52 rounded-2xl p-1.5">
                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setAvatarOpen(false);
                    }}
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-white"
                  >
                    <Settings size={16} /> Account &amp; Settings
                  </button>
                  <button
                    onClick={onLogout}
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-h-0 min-w-0 flex-1 overflow-x-clip overflow-y-auto p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-5">
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Toasts */}
      <div className="pointer-events-none fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[60] space-y-2 sm:left-auto">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="glass rounded-2xl px-4 py-3 text-sm font-medium shadow-xl"
            >
              ✓ {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
