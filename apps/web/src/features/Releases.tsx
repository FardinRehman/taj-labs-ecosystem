import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Platform, Release, ReleaseFile, ReleaseFileType } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import {
  Badge, Btn, Card, ConfirmDialog, EmptyState, Field, Modal, SectionHeader,
} from '../components/ui';
import { formatDate, isValidUrl, nowIso, uid } from '../utils';

const PLATFORMS: Platform[] = ['Android', 'Windows', 'Web', 'Other'];
const FILE_TYPES: ReleaseFileType[] = ['APK', 'AAB', 'EXE', 'MSI', 'ZIP', 'Other'];

const blankFile = (releaseId: string): ReleaseFile => ({
  id: uid(), releaseId, platform: 'Android', fileName: '', fileSize: '',
  fileType: 'APK', downloadUrl: '', checksum: '', downloadSource: 'GitHub Releases',
});

const blankRelease = (): Release => ({
  id: uid(), projectId: '', version: '', releaseTitle: '', changelog: '',
  releaseDate: new Date().toISOString().slice(0, 10), supportedPlatforms: ['Android'],
  isLatest: true, published: false, files: [], createdAt: nowIso(), updatedAt: nowIso(),
});

export function Releases({ createSignal }: { createSignal: number }) {
  const { state, update, log, notify, toast } = useAdminStore();
  const [editing, setEditing] = useState<Release | null>(null);
  const [deleting, setDeleting] = useState<Release | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (createSignal > 0) setEditing(blankRelease());
  }, [createSignal]);

  const projectName = (id: string) =>
    state.projects.find((p) => p.id === id)?.name ?? 'Unknown project';

  const save = (release: Release) => {
    if (!release.projectId) return setError('Select a project for this release.');
    if (!release.version.trim()) return setError('Version number is required.');
    if (!release.releaseTitle.trim()) return setError('Release title is required.');
    for (const f of release.files) {
      if (!f.fileName.trim()) return setError('Every release file needs a file name.');
      if (!isValidUrl(f.downloadUrl) || !f.downloadUrl.trim())
        return setError(`File “${f.fileName}” needs a valid download URL (e.g. its GitHub Releases asset URL). Never invent one.`);
    }
    const isNew = !state.releases.some((r) => r.id === release.id);
    const saved: Release = {
      ...release,
      files: release.files.map((f) => ({ ...f, releaseId: release.id })),
      updatedAt: nowIso(),
    };
    // Only one latest release per project.
    let releases = state.releases.map((r) =>
      saved.isLatest && r.projectId === saved.projectId && r.id !== saved.id
        ? { ...r, isLatest: false }
        : r,
    );
    releases = isNew ? [saved, ...releases] : releases.map((r) => (r.id === saved.id ? saved : r));

    // Keep the project's latestVersion in sync when this is the latest release.
    const projects = saved.isLatest
      ? state.projects.map((p) =>
          p.id === saved.projectId ? { ...p, latestVersion: saved.version, updatedAt: nowIso() } : p,
        )
      : state.projects;

    update({ releases, projects });
    log(
      saved.published ? 'Release published' : isNew ? 'Release created (draft)' : 'Release updated',
      `${projectName(saved.projectId)} v${saved.version}`,
    );
    if (saved.published)
      notify('Release published', `${projectName(saved.projectId)} v${saved.version} is now available.`, 'releases');
    toast(`Release v${saved.version} ${saved.published ? 'published' : 'saved'}`);
    setError('');
    setEditing(null);
  };

  return (
    <>
      <SectionHeader
        title="Releases"
        subtitle="Manage project releases and downloads. Binaries live on GitHub Releases."
        action={
          <Btn variant="primary" onClick={() => setEditing(blankRelease())} disabled={state.projects.length === 0}>
            <Plus size={16} /> Create Release
          </Btn>
        }
      />

      {state.projects.length === 0 ? (
        <EmptyState
          title="Create a project first"
          body="Releases belong to a project. Add a project in the Projects section, then publish its first release here."
        />
      ) : state.releases.length === 0 ? (
        <EmptyState
          title="No releases yet"
          body="Create a release, register its GitHub Releases files (APK, AAB, EXE, MSI, ZIP…), mark it latest and publish."
          action={
            <Btn variant="primary" onClick={() => setEditing(blankRelease())}>
              <Plus size={16} /> Create Release
            </Btn>
          }
        />
      ) : (
        <Card className="overflow-x-auto !p-2">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="text-xs tracking-wide text-taj-muted uppercase">
                <th className="px-3 py-2.5 font-semibold">Project</th>
                <th className="px-3 py-2.5 font-semibold">Version</th>
                <th className="px-3 py-2.5 font-semibold">Release Title</th>
                <th className="px-3 py-2.5 font-semibold">Date</th>
                <th className="px-3 py-2.5 font-semibold">Platforms</th>
                <th className="px-3 py-2.5 font-semibold">Files</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {[...state.releases]
                .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
                .map((r) => (
                  <tr key={r.id} className="border-t border-white/70 transition hover:bg-white/50">
                    <td className="px-3 py-3 font-medium">{projectName(r.projectId)}</td>
                    <td className="px-3 py-3">
                      v{r.version} {r.isLatest && <Badge>Latest</Badge>}
                    </td>
                    <td className="px-3 py-3 text-taj-muted">{r.releaseTitle}</td>
                    <td className="px-3 py-3 text-taj-muted">{formatDate(r.releaseDate)}</td>
                    <td className="px-3 py-3">
                      <span className="flex flex-wrap gap-1">
                        {r.supportedPlatforms.map((pl) => (
                          <Badge key={pl} tone="blue">{pl}</Badge>
                        ))}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-taj-muted">
                      {r.files.length === 0 ? '—' : r.files.map((f) => f.fileType).join(', ')}
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={r.published ? 'green' : 'amber'}>
                        {r.published ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-1">
                        <button aria-label="Edit release" onClick={() => setEditing(structuredClone(r))}
                          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-white hover:text-taj-ink">
                          <Pencil size={16} />
                        </button>
                        <button aria-label="Delete release" onClick={() => setDeleting(r)}
                          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing && state.releases.some((r) => r.id === editing.id) ? 'Edit Release' : 'Create Release'}
        onClose={() => setEditing(null)}
        wide
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Project *">
                <select className="field" value={editing.projectId}
                  onChange={(e) => setEditing({ ...editing, projectId: e.target.value })}>
                  <option value="">Select a project…</option>
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Version *">
                <input className="field" value={editing.version} placeholder="e.g. 1.2.0"
                  onChange={(e) => setEditing({ ...editing, version: e.target.value })} />
              </Field>
              <Field label="Release title *">
                <input className="field" value={editing.releaseTitle}
                  onChange={(e) => setEditing({ ...editing, releaseTitle: e.target.value })} />
              </Field>
              <Field label="Release date">
                <input className="field" type="date" value={editing.releaseDate}
                  onChange={(e) => setEditing({ ...editing, releaseDate: e.target.value })} />
              </Field>
            </div>

            <Field label="Changelog">
              <textarea className="field" rows={3} value={editing.changelog}
                onChange={(e) => setEditing({ ...editing, changelog: e.target.value })}
                placeholder="What changed in this version…" />
            </Field>

            <div>
              <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">
                Supported platforms
              </span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((pl) => {
                  const on = editing.supportedPlatforms.includes(pl);
                  return (
                    <button key={pl} type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          supportedPlatforms: on
                            ? editing.supportedPlatforms.filter((x) => x !== pl)
                            : [...editing.supportedPlatforms, pl],
                        })
                      }
                      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                        on ? 'taj-gradient text-white shadow' : 'bg-white/70 text-taj-muted hover:bg-white'
                      }`}>
                      {pl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-taj-muted uppercase">
                  Release files
                </span>
                <Btn onClick={() => setEditing({ ...editing, files: [...editing.files, blankFile(editing.id)] })}>
                  <Plus size={14} /> Add file
                </Btn>
              </div>
              {editing.files.length === 0 && (
                <p className="rounded-2xl bg-white/55 px-4 py-3 text-sm text-taj-muted">
                  No files registered yet. Add the real GitHub Releases asset for each platform —
                  download links are never invented.
                </p>
              )}
              <div className="space-y-3">
                {editing.files.map((f, idx) => {
                  const patch = (p: Partial<ReleaseFile>) =>
                    setEditing({
                      ...editing,
                      files: editing.files.map((x, i) => (i === idx ? { ...x, ...p } : x)),
                    });
                  return (
                    <div key={f.id} className="rounded-2xl bg-white/55 p-3.5">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Field label="File name *">
                          <input className="field" value={f.fileName} placeholder="app-v1.2.0.apk"
                            onChange={(e) => patch({ fileName: e.target.value })} />
                        </Field>
                        <Field label="Type">
                          <select className="field" value={f.fileType}
                            onChange={(e) => patch({ fileType: e.target.value as ReleaseFileType })}>
                            {FILE_TYPES.map((t) => <option key={t}>{t}</option>)}
                          </select>
                        </Field>
                        <Field label="Platform">
                          <select className="field" value={f.platform}
                            onChange={(e) => patch({ platform: e.target.value as Platform })}>
                            {PLATFORMS.map((t) => <option key={t}>{t}</option>)}
                          </select>
                        </Field>
                        <Field label="File size">
                          <input className="field" value={f.fileSize} placeholder="e.g. 24 MB"
                            onChange={(e) => patch({ fileSize: e.target.value })} />
                        </Field>
                        <Field label="Download URL *">
                          <input className="field" value={f.downloadUrl} placeholder="https://github.com/…/releases/download/…"
                            onChange={(e) => patch({ downloadUrl: e.target.value })} />
                        </Field>
                        <Field label="Checksum (optional)">
                          <input className="field" value={f.checksum}
                            onChange={(e) => patch({ checksum: e.target.value })} />
                        </Field>
                      </div>
                      <div className="mt-2 text-right">
                        <Btn variant="danger"
                          onClick={() => setEditing({ ...editing, files: editing.files.filter((_, i) => i !== idx) })}>
                          <Trash2 size={14} /> Remove file
                        </Btn>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={editing.isLatest}
                  onChange={(e) => setEditing({ ...editing, isLatest: e.target.checked })}
                  className="h-4 w-4 accent-[#0b5ed7]" />
                Latest release for this project
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  className="h-4 w-4 accent-[#0b5ed7]" />
                Published (visible in the app)
              </label>
            </div>

            {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-2">
              <Btn onClick={() => setEditing(null)}>Cancel</Btn>
              <Btn variant="primary" onClick={() => save(editing)}>
                {editing.published ? 'Publish Release' : 'Save Release'}
              </Btn>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete release?"
        body={deleting ? `Release v${deleting.version} of ${projectName(deleting.projectId)} will be removed from the catalogue. Files on GitHub Releases are not touched.` : ''}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          update({ releases: state.releases.filter((r) => r.id !== deleting.id) });
          log('Release deleted', `${projectName(deleting.projectId)} v${deleting.version}`);
          toast('Release deleted');
          setDeleting(null);
        }}
      />
    </>
  );
}
