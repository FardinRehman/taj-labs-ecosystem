import {
  FolderKanban, Globe, Image as ImageIcon, Megaphone, MessageSquare, PenLine,
  Rocket, Star,
} from 'lucide-react';
import type { SectionId } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import { Badge, Btn, Card, SectionHeader, statusTone } from '../components/ui';
import { formatDateTime } from '../utils';

export function Dashboard({
  onNavigate,
  onQuickCreate,
}: {
  onNavigate: (s: SectionId) => void;
  onQuickCreate: (s: SectionId) => void;
}) {
  const { state } = useAdminStore();
  const published = state.projects.filter((p) => p.status === 'published');
  const drafts = state.projects.filter((p) => p.status === 'draft');
  const pendingFeedback = state.feedback.filter((f) => f.status === 'New');
  const downloads = state.analyticsEvents.filter((e) => e.type === 'download_completed').length;

  const stats = [
    { label: 'Total Projects', value: state.projects.length, icon: FolderKanban },
    { label: 'Published Projects', value: published.length, icon: Globe },
    { label: 'Draft Projects', value: drafts.length, icon: PenLine },
    { label: 'Total Releases', value: state.releases.length, icon: Rocket },
    { label: 'Total Downloads', value: downloads, icon: Star },
    { label: 'Pending Feedback', value: pendingFeedback.length, icon: MessageSquare },
  ];

  const recentProjects = [...state.projects]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);
  const featured = state.projects.filter((p) => p.featured);

  const quickActions: { label: string; section: SectionId; icon: typeof FolderKanban }[] = [
    { label: 'Create Project', section: 'projects', icon: FolderKanban },
    { label: 'Publish Release', section: 'releases', icon: Rocket },
    { label: 'Upload Media', section: 'media', icon: ImageIcon },
    { label: 'Create Announcement', section: 'announcements', icon: Megaphone },
    { label: 'Review Feedback', section: 'feedback', icon: MessageSquare },
  ];

  return (
    <>
      <SectionHeader
        title="Welcome back, Administrator"
        subtitle="Manage your projects, releases and Taj Labs ecosystem."
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="!p-4">
            <div className="taj-gradient mb-3 flex h-9 w-9 items-center justify-center rounded-xl text-white shadow">
              <Icon size={17} />
            </div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-xs font-medium text-taj-muted">{label}</div>
          </Card>
        ))}
      </div>
      <p className="mt-2 text-xs text-taj-muted">
        Counts come from your actual records. Downloads count only recorded completed-download
        events — none are invented.
      </p>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent Activity</h2>
            <Btn variant="ghost" onClick={() => onNavigate('audit')}>
              View audit logs
            </Btn>
          </div>
          {state.auditLogs.length === 0 ? (
            <p className="py-8 text-center text-sm text-taj-muted">
              Nothing yet. Create your first project and activity will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-white/70">
              {state.auditLogs.slice(0, 6).map((log) => (
                <li key={log.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 py-2.5 text-sm">
                  <span>
                    <span className="font-medium">{log.action}</span>{' '}
                    <span className="text-taj-muted">· {log.recordLabel}</span>
                  </span>
                  <span className="shrink-0 text-xs text-taj-muted">
                    {formatDateTime(log.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-6 mb-3 font-semibold">Recently Updated Projects</h2>
          {recentProjects.length === 0 ? (
            <p className="py-4 text-sm text-taj-muted">No projects yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentProjects.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white/60 px-4 py-3 text-sm"
                >
                  <span className="min-w-0 truncate font-medium">
                    {p.name}
                    {p.featured && <Star size={13} className="ml-1.5 inline text-taj-violet" />}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {p.latestVersion && <Badge tone="blue">v{p.latestVersion}</Badge>}
                    <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {featured.length > 0 && (
            <p className="mt-3 text-xs text-taj-muted">
              {featured.length} featured project{featured.length === 1 ? '' : 's'} shown first in
              the app.
            </p>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Quick Actions</h2>
          <div className="space-y-2">
            {quickActions.map(({ label, section, icon: Icon }) => (
              <button
                key={label}
                onClick={() => onQuickCreate(section)}
                className="flex w-full items-center gap-3 rounded-2xl bg-white/60 px-4 py-3 text-left text-sm font-medium transition hover:bg-white"
              >
                <span className="taj-gradient flex h-8 w-8 items-center justify-center rounded-lg text-white">
                  <Icon size={15} />
                </span>
                {label}
              </button>
            ))}
          </div>
          <div className="mt-5 rounded-2xl bg-taj-lavender/60 p-4 text-sm">
            <div className="font-semibold">Manage once. Publish everywhere.</div>
            <p className="mt-1 text-taj-muted">
              Published projects, releases and announcements flow to the Android app and website
              through the shared Appwrite backend — no new APK needed for content updates.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
