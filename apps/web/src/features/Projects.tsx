import { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import type { Platform, Project, PublishStatus } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import {
  Badge, Btn, Card, ConfirmDialog, EmptyState, Field, Modal, SectionHeader, statusTone,
} from '../components/ui';
import { formatDate, isValidUrl, nowIso, slugify, uid } from '../utils';
import { ImageUploadField } from '../components/ImageUploadField';

const PLATFORMS: Platform[] = ['Android', 'Windows', 'Web', 'Other'];

const blankProject = (): Project => ({
  id: uid(), name: '', slug: '', shortDescription: '', fullDescription: '',
  logoUrl: '', thumbnailUrl: '', categoryId: '', technologyIds: [],
  supportedPlatforms: ['Android'], status: 'draft', featured: false,
  githubUrl: '', documentationUrl: '', websiteUrl: '', features: '',
  installationInstructions: '', latestVersion: '',
  createdAt: nowIso(), updatedAt: nowIso(),
});

export function Projects({ createSignal }: { createSignal: number }) {
  const { state, update, log, notify, toast } = useAdminStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<Project | null>(null);
  const [preview, setPreview] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (createSignal > 0) setEditing(blankProject());
  }, [createSignal]);

  const filtered = useMemo(
    () =>
      state.projects.filter(
        (p) =>
          (statusFilter === 'all' || p.status === statusFilter) &&
          p.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [state.projects, query, statusFilter],
  );

  const categoryName = (id: string) =>
    state.categories.find((c) => c.id === id)?.name ?? 'Uncategorised';

  const save = (project: Project, status: PublishStatus) => {
    const slug = slugify(project.slug || project.name);
    if (!project.name.trim()) return setError('Project name is required.');
    if (!slug) return setError('A valid slug is required.');
    if (state.projects.some((p) => p.id !== project.id && p.slug === slug))
      return setError(`Slug “${slug}” is already used by another project.`);
    for (const [label, url] of [
      ['GitHub URL', project.githubUrl],
      ['Documentation URL', project.documentationUrl],
      ['Website URL', project.websiteUrl],
      ['Logo URL', project.logoUrl],
      ['Thumbnail URL', project.thumbnailUrl],
    ] as const) {
      if (!isValidUrl(url)) return setError(`${label} must be a valid http(s) URL or empty.`);
    }
    const isNew = !state.projects.some((p) => p.id === project.id);
    const saved: Project = { ...project, slug, status, updatedAt: nowIso() };
    update({
      projects: isNew
        ? [saved, ...state.projects]
        : state.projects.map((p) => (p.id === saved.id ? saved : p)),
    });
    const verb =
      status === 'published' ? 'Project published' : status === 'archived' ? 'Project archived' : isNew ? 'Project created (draft)' : 'Project updated';
    log(verb, saved.name);
    if (status === 'published')
      notify('Project published', `“${saved.name}” is now live in the app and website.`, 'projects');
    toast(`${saved.name} ${status === 'published' ? 'published' : status === 'archived' ? 'archived' : 'saved as draft'}`);
    setError('');
    setEditing(null);
  };

  const remove = (project: Project) => {
    const relatedReleases = state.releases.filter((r) => r.projectId === project.id).length;
    update({ projects: state.projects.filter((p) => p.id !== project.id) });
    log('Project deleted', project.name, relatedReleases ? `${relatedReleases} release(s) kept` : '');
    toast(`${project.name} deleted`);
    setDeleting(null);
  };

  const toggleFeatured = (project: Project) => {
    update({
      projects: state.projects.map((p) =>
        p.id === project.id ? { ...p, featured: !p.featured, updatedAt: nowIso() } : p,
      ),
    });
    log(project.featured ? 'Project unfeatured' : 'Project featured', project.name);
  };

  return (
    <>
      <SectionHeader
        title="Projects"
        subtitle="Manage your projects and releases. Only published projects appear in the app."
        action={
          <Btn variant="primary" onClick={() => setEditing(blankProject())}>
            <Plus size={16} /> New Project
          </Btn>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
          <input
            className="field pl-9"
            placeholder="Search projects…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {(['all', 'published', 'draft', 'archived'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium capitalize transition ${
              statusFilter === s ? 'taj-gradient text-white shadow' : 'bg-white/70 text-taj-muted hover:bg-white'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {state.projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          body="Create your first TAJ LABS project. Save it as a draft, preview it, then publish — it will appear in the Android app and website through the shared backend."
          action={
            <Btn variant="primary" onClick={() => setEditing(blankProject())}>
              <Plus size={16} /> Create Project
            </Btn>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matches" body="No projects match that search and filter." />
      ) : (
        <Card className="overflow-x-auto !p-2">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="text-xs tracking-wide text-taj-muted uppercase">
                <th className="px-3 py-2.5 font-semibold">Project</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">Platforms</th>
                <th className="px-3 py-2.5 font-semibold">Latest Version</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Last Updated</th>
                <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-white/70 transition hover:bg-white/50">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      {p.logoUrl ? (
                        <img src={p.logoUrl} alt="" className="h-10 w-10 rounded-xl object-cover" />
                      ) : (
                        <img src="/images/logo.png" alt="TAJ LABS logo" className="taj-logo-img h-10 w-10 rounded-xl object-contain" />
                      )}
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-taj-muted">/{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-taj-muted">{categoryName(p.categoryId)}</td>
                  <td className="px-3 py-3">
                    <span className="flex flex-wrap gap-1">
                      {p.supportedPlatforms.map((pl) => (
                        <Badge key={pl} tone="blue">{pl}</Badge>
                      ))}
                    </span>
                  </td>
                  <td className="px-3 py-3">{p.latestVersion ? `v${p.latestVersion}` : '—'}</td>
                  <td className="px-3 py-3">
                    <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                  </td>
                  <td className="px-3 py-3 text-taj-muted">{formatDate(p.updatedAt)}</td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-1">
                      <button aria-label="Toggle featured" title="Featured" onClick={() => toggleFeatured(p)}
                        className={`rounded-lg p-2 transition hover:bg-white ${p.featured ? 'text-taj-violet' : 'text-taj-muted'}`}>
                        <Star size={16} fill={p.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button aria-label="Preview" title="Preview" onClick={() => setPreview(p)}
                        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-white hover:text-taj-ink">
                        <Eye size={16} />
                      </button>
                      <button aria-label="Edit" title="Edit" onClick={() => setEditing({ ...p })}
                        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-white hover:text-taj-ink">
                        <Pencil size={16} />
                      </button>
                      <button aria-label="Delete" title="Delete" onClick={() => setDeleting(p)}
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

      {/* Create / edit */}
      <Modal
        open={Boolean(editing)}
        title={editing && state.projects.some((p) => p.id === editing.id) ? 'Edit Project' : 'Create Project'}
        onClose={() => setEditing(null)}
        wide
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Project name *">
                <input className="field" value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) })}
                  placeholder="e.g. My Android App" />
              </Field>
              <Field label="Slug *" hint="Unique URL identifier.">
                <input className="field" value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} />
              </Field>
              <Field label="Category">
                <select className="field" value={editing.categoryId}
                  onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                  <option value="">Uncategorised</option>
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Latest version">
                <input className="field" value={editing.latestVersion}
                  onChange={(e) => setEditing({ ...editing, latestVersion: e.target.value })}
                  placeholder="e.g. 1.0.0" />
              </Field>
            </div>

            <Field label="Short description">
              <input className="field" value={editing.shortDescription}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} />
            </Field>
            <Field label="Full description">
              <textarea className="field" rows={3} value={editing.fullDescription}
                onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })} />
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
              <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">
                Technologies
              </span>
              <div className="flex flex-wrap gap-2">
                {state.technologies.map((t) => {
                  const on = editing.technologyIds.includes(t.id);
                  return (
                    <button key={t.id} type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          technologyIds: on
                            ? editing.technologyIds.filter((x) => x !== t.id)
                            : [...editing.technologyIds, t.id],
                        })
                      }
                      className={`rounded-full px-3 py-1 text-[13px] font-medium transition ${
                        on ? 'bg-taj-lavender text-taj-violet' : 'bg-white/70 text-taj-muted hover:bg-white'
                      }`}>
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <ImageUploadField label="Logo" value={editing.logoUrl}
                onChange={(logoUrl) => setEditing({ ...editing, logoUrl })} />
              <ImageUploadField label="Thumbnail" value={editing.thumbnailUrl}
                onChange={(thumbnailUrl) => setEditing({ ...editing, thumbnailUrl })} />
              <Field label="GitHub repository URL"><input className="field" value={editing.githubUrl} onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })} placeholder="https://github.com/…" /></Field>
              <Field label="Documentation URL"><input className="field" value={editing.documentationUrl} onChange={(e) => setEditing({ ...editing, documentationUrl: e.target.value })} placeholder="https://…" /></Field>
              <Field label="Website URL"><input className="field" value={editing.websiteUrl} onChange={(e) => setEditing({ ...editing, websiteUrl: e.target.value })} placeholder="https://…" /></Field>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#0b5ed7]" />
                Featured project
              </label>
            </div>

            <Field label="Features" hint="One feature per line.">
              <textarea className="field" rows={3} value={editing.features}
                onChange={(e) => setEditing({ ...editing, features: e.target.value })} />
            </Field>
            <Field label="Installation instructions">
              <textarea className="field" rows={2} value={editing.installationInstructions}
                onChange={(e) => setEditing({ ...editing, installationInstructions: e.target.value })} />
            </Field>

            {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn onClick={() => setPreview(editing)}><Eye size={15} /> Preview</Btn>
              <Btn onClick={() => save(editing, 'archived')}>Archive</Btn>
              <Btn onClick={() => save(editing, 'draft')}>Save as Draft</Btn>
              <Btn variant="primary" onClick={() => save(editing, 'published')}>Publish</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Preview (how it will look publicly once published) */}
      <Modal open={Boolean(preview)} title="Project Preview" onClose={() => setPreview(null)}>
        {preview && (
          <div>
            <img
              src={preview.thumbnailUrl || '/images/brand-ecosystem.jpg'}
              alt=""
              className="mb-4 h-40 w-full rounded-2xl object-cover"
            />
            <div className="flex items-center gap-3">
              {preview.logoUrl ? (
                <img src={preview.logoUrl} alt="" className="h-12 w-12 rounded-2xl object-cover" />
              ) : (
                <img src="/images/logo.png" alt="TAJ LABS logo" className="taj-logo-img h-12 w-12 rounded-2xl object-contain" />
              )}
              <div>
                <div className="font-bold">{preview.name || 'Untitled project'}</div>
                <div className="text-xs text-taj-muted">
                  {categoryName(preview.categoryId)}
                  {preview.latestVersion && ` · v${preview.latestVersion}`}
                </div>
              </div>
              <Badge tone={statusTone(preview.status)}>{preview.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-taj-muted">{preview.shortDescription || 'No short description yet.'}</p>
            {preview.fullDescription && <p className="mt-2 text-sm">{preview.fullDescription}</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {preview.supportedPlatforms.map((pl) => <Badge key={pl} tone="blue">{pl}</Badge>)}
              {preview.technologyIds.map((id) => (
                <Badge key={id}>{state.technologies.find((t) => t.id === id)?.name ?? ''}</Badge>
              ))}
            </div>
            {preview.features && (
              <ul className="mt-3 list-inside list-disc text-sm text-taj-muted">
                {preview.features.split('\n').filter(Boolean).map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            )}
            <p className="mt-4 text-xs text-taj-muted">
              {preview.status === 'published'
                ? 'This project is published and visible in the app and website.'
                : 'Draft/archived projects stay private until published.'}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete project?"
        body={
          deleting
            ? `“${deleting.name}” will be removed. Its releases and media are kept and can be reassigned or deleted separately — nothing related is deleted automatically.`
            : ''
        }
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove(deleting)}
      />
    </>
  );
}
