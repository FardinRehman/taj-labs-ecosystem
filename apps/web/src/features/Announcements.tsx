import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Announcement, AnnouncementType, PublishStatus } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import {
  Badge, Btn, Card, ConfirmDialog, EmptyState, Field, Modal, SectionHeader, statusTone,
} from '../components/ui';
import { formatDate, isValidUrl, nowIso, uid } from '../utils';

const TYPES: AnnouncementType[] = ['General', 'New Release', 'Update', 'Maintenance', 'Important Notice'];

const blank = (): Announcement => ({
  id: uid(), title: '', description: '', type: 'General', imageUrl: '',
  relatedProjectId: '', publicationDate: new Date().toISOString().slice(0, 10),
  status: 'draft', createdAt: nowIso(), updatedAt: nowIso(),
});

export function Announcements({ createSignal }: { createSignal: number }) {
  const { state, update, log, notify, toast } = useAdminStore();
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (createSignal > 0) setEditing(blank());
  }, [createSignal]);

  const save = (a: Announcement, status: PublishStatus) => {
    if (!a.title.trim()) return setError('Announcement title is required.');
    if (!a.description.trim()) return setError('Announcement description is required.');
    if (!isValidUrl(a.imageUrl)) return setError('Image URL must be a valid http(s) URL or empty.');
    const isNew = !state.announcements.some((x) => x.id === a.id);
    const saved = { ...a, status, updatedAt: nowIso() };
    update({
      announcements: isNew
        ? [saved, ...state.announcements]
        : state.announcements.map((x) => (x.id === saved.id ? saved : x)),
    });
    log(status === 'published' ? 'Announcement published' : isNew ? 'Announcement created (draft)' : 'Announcement updated', saved.title);
    if (status === 'published')
      notify('Announcement published', saved.title, 'announcements');
    toast(`Announcement ${status === 'published' ? 'published' : 'saved'}`);
    setError('');
    setEditing(null);
  };

  return (
    <>
      <SectionHeader
        title="Announcements"
        subtitle="Create and manage announcements. Only published ones appear in the app."
        action={
          <Btn variant="primary" onClick={() => setEditing(blank())}>
            <Plus size={16} /> Create Announcement
          </Btn>
        }
      />

      {state.announcements.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          body="Announce new releases, updates and important notices to everyone using TAJ LABS."
          action={
            <Btn variant="primary" onClick={() => setEditing(blank())}>
              <Plus size={16} /> Create Announcement
            </Btn>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {state.announcements.map((a) => (
            <Card key={a.id}>
              {a.imageUrl && (
                <img src={a.imageUrl} alt="" className="mb-3 h-32 w-full rounded-2xl object-cover" />
              )}
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 font-semibold break-words">{a.title}</h3>
                <Badge tone={statusTone(a.status)}>{a.status}</Badge>
              </div>
              <p className="mt-1 line-clamp-3 text-sm text-taj-muted">{a.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge>{a.type}</Badge>
                <span className="text-xs text-taj-muted">{formatDate(a.publicationDate)}</span>
                {a.relatedProjectId && (
                  <Badge tone="blue">
                    {state.projects.find((p) => p.id === a.relatedProjectId)?.name ?? 'Project'}
                  </Badge>
                )}
                <span className="ml-auto flex gap-1">
                  <button aria-label="Edit announcement" onClick={() => setEditing({ ...a })}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-white hover:text-taj-ink">
                    <Pencil size={15} />
                  </button>
                  <button aria-label="Delete announcement" onClick={() => setDeleting(a)}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title="Announcement" onClose={() => setEditing(null)}>
        {editing && (
          <div className="space-y-4">
            <Field label="Title *">
              <input className="field" value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Description *">
              <textarea className="field" rows={3} value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Type">
                <select className="field" value={editing.type}
                  onChange={(e) => setEditing({ ...editing, type: e.target.value as AnnouncementType })}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Publication date">
                <input className="field" type="date" value={editing.publicationDate}
                  onChange={(e) => setEditing({ ...editing, publicationDate: e.target.value })} />
              </Field>
              <Field label="Related project">
                <select className="field" value={editing.relatedProjectId}
                  onChange={(e) => setEditing({ ...editing, relatedProjectId: e.target.value })}>
                  <option value="">None</option>
                  {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
              <Field label="Image URL">
                <input className="field" value={editing.imageUrl} placeholder="https://…"
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} />
              </Field>
            </div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <Btn onClick={() => save(editing, 'archived')}>Archive</Btn>
              <Btn onClick={() => save(editing, 'draft')}>Save as Draft</Btn>
              <Btn variant="primary" onClick={() => save(editing, 'published')}>Publish</Btn>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete announcement?"
        body={deleting ? `“${deleting.title}” will be removed permanently.` : ''}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          update({ announcements: state.announcements.filter((a) => a.id !== deleting.id) });
          log('Announcement deleted', deleting.title);
          toast('Announcement deleted');
          setDeleting(null);
        }}
      />
    </>
  );
}
