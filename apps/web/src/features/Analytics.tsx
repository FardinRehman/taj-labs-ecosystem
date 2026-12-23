import { useMemo, useState } from 'react';
import { useAdminStore } from '../hooks/useAdminStore';
import { Card, EmptyState, SectionHeader } from '../components/ui';

const RANGES = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
] as const;

/**
 * Analytics from real recorded events only. Download link clicks are never
 * presented as completed downloads, and no historical data is invented —
 * until the app/website record events into Appwrite, this shows an honest
 * empty state plus content counts derived from your actual records.
 */
export function Analytics() {
  const { state } = useAdminStore();
  const [days, setDays] = useState<number>(30);

  const events = useMemo(() => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return state.analyticsEvents.filter((e) => new Date(e.createdAt).getTime() >= cutoff);
  }, [state.analyticsEvents, days]);

  const views = events.filter((e) => e.type === 'project_view').length;
  const clicks = events.filter((e) => e.type === 'download_click').length;
  const downloads = events.filter((e) => e.type === 'download_completed').length;

  const byProject = useMemo(() => {
    const counts = new Map<string, number>();
    events
      .filter((e) => e.type === 'download_completed')
      .forEach((e) => counts.set(e.projectId, (counts.get(e.projectId) ?? 0) + 1));
    return [...counts.entries()]
      .map(([id, count]) => ({
        name: state.projects.find((p) => p.id === id)?.name ?? 'Unknown project',
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [events, state.projects]);

  const platformCounts = useMemo(() => {
    const counts = new Map<string, number>();
    state.projects.forEach((p) =>
      p.supportedPlatforms.forEach((pl) => counts.set(pl, (counts.get(pl) ?? 0) + 1)),
    );
    return [...counts.entries()].map(([name, count]) => ({ name, count }));
  }, [state.projects]);

  const maxProject = Math.max(1, ...byProject.map((p) => p.count));
  const maxPlatform = Math.max(1, ...platformCounts.map((p) => p.count));

  // Downloads per day (real events) as an SVG area chart.
  const series = useMemo(() => {
    const buckets = new Array(Math.min(days, 30)).fill(0) as number[];
    const span = buckets.length;
    events
      .filter((e) => e.type === 'download_completed')
      .forEach((e) => {
        const ageDays = Math.floor((Date.now() - new Date(e.createdAt).getTime()) / 86400000);
        const idx = span - 1 - ageDays;
        if (idx >= 0 && idx < span) buckets[idx] += 1;
      });
    return buckets;
  }, [events, days]);
  const maxSeries = Math.max(1, ...series);
  const points = series
    .map((v, i) => `${(i / Math.max(1, series.length - 1)) * 560},${150 - (v / maxSeries) * 130}`)
    .join(' ');

  return (
    <>
      <SectionHeader
        title="Analytics"
        subtitle="Insights across your ecosystem, from real recorded events only."
        action={
          <div className="flex gap-1.5">
            {RANGES.map((r) => (
              <button key={r.days} onClick={() => setDays(r.days)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  days === r.days ? 'taj-gradient text-white shadow' : 'bg-white/70 text-taj-muted hover:bg-white'
                }`}>
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
        {[
          { label: 'Project views', value: views },
          { label: 'Download link clicks', value: clicks },
          { label: 'Completed downloads', value: downloads },
        ].map((s) => (
          <Card key={s.label} className="!p-4">
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs font-medium text-taj-muted">{s.label}</div>
          </Card>
        ))}
      </div>

      {state.analyticsEvents.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No analytics events recorded yet"
            body="Once the Android app and website record project views and download events into the shared Appwrite backend, real charts will appear here. Nothing is fabricated in the meantime — the platform distribution below is derived from your actual project records."
          />
        </div>
      ) : (
        <Card className="mt-4">
          <h2 className="mb-3 font-semibold">Downloads Over Time</h2>
          <svg viewBox="0 0 560 160" className="w-full" role="img" aria-label="Downloads over time chart">
            <defs>
              <linearGradient id="taj-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1296e8" stopOpacity="0.55" />
                <stop offset="1" stopColor="#1296e8" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <polygon points={`0,160 ${points} 560,160`} fill="url(#taj-area)" />
            <polyline points={points} fill="none" stroke="#1296e8" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
        </Card>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Most Downloaded Projects</h2>
          {byProject.length === 0 ? (
            <p className="py-6 text-center text-sm text-taj-muted">
              No completed downloads recorded in this period.
            </p>
          ) : (
            <ul className="space-y-3">
              {byProject.map((p) => (
                <li key={p.name}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{p.name}</span>
                    <span className="text-taj-muted">{p.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-taj-surface-2">
                    <div className="taj-gradient h-full rounded-full"
                      style={{ width: `${(p.count / maxProject) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Platform Distribution</h2>
          <p className="mb-3 text-xs text-taj-muted">Derived from your project records.</p>
          {platformCounts.length === 0 ? (
            <p className="py-6 text-center text-sm text-taj-muted">No projects yet.</p>
          ) : (
            <ul className="space-y-3">
              {platformCounts.map((p) => (
                <li key={p.name}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{p.name}</span>
                    <span className="text-taj-muted">
                      {p.count} project{p.count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-taj-surface-2">
                    <div className="taj-gradient h-full rounded-full"
                      style={{ width: `${(p.count / maxPlatform) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

export function AuditLogs() {
  const { state } = useAdminStore();
  return (
    <>
      <SectionHeader
        title="Audit Logs"
        subtitle="Important administrative actions, recorded automatically. No credentials are ever logged."
      />
      {state.auditLogs.length === 0 ? (
        <EmptyState
          title="No activity recorded yet"
          body="Project, release, media, announcement, feedback and settings changes will be logged here with the administrator and timestamp."
        />
      ) : (
        <Card className="overflow-x-auto !p-2">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-xs tracking-wide text-taj-muted uppercase">
                <th className="px-3 py-2.5 font-semibold">Action</th>
                <th className="px-3 py-2.5 font-semibold">Record</th>
                <th className="px-3 py-2.5 font-semibold">Administrator</th>
                <th className="px-3 py-2.5 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {state.auditLogs.map((log) => (
                <tr key={log.id} className="border-t border-white/70">
                  <td className="px-3 py-3 font-medium">{log.action}</td>
                  <td className="px-3 py-3 text-taj-muted">
                    {log.recordLabel}
                    {log.metadata && <span className="block text-xs">{log.metadata}</span>}
                  </td>
                  <td className="px-3 py-3 text-taj-muted">{log.actor}</td>
                  <td className="px-3 py-3 text-taj-muted">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
