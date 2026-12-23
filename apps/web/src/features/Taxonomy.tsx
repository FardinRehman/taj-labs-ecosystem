import { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Category, Technology } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import {
  Badge, Btn, Card, ConfirmDialog, Field, Modal, SectionHeader,
} from '../components/ui';
import { nowIso, uid } from '../utils';

/** Categories management (seeded with the spec's example categories, editable). */
export function Categories() {
  const { state, update, log, toast } = useAdminStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [error, setError] = useState('');

  const save = (cat: Category) => {
    if (!cat.name.trim()) return setError('Category name is required.');
    if (state.categories.some((c) => c.id !== cat.id && c.name.toLowerCase() === cat.name.trim().toLowerCase()))
      return setError('A category with that name already exists.');
    const isNew = !state.categories.some((c) => c.id === cat.id);
    const saved = { ...cat, name: cat.name.trim(), updatedAt: nowIso() };
    update({
      categories: isNew
        ? [...state.categories, saved]
        : state.categories.map((c) => (c.id === saved.id ? saved : c)),
    });
    log(isNew ? 'Category created' : 'Category updated', saved.name);
    toast(`Category ${isNew ? 'created' : 'updated'}`);
    setError('');
    setEditing(null);
  };

  return (
    <>
      <SectionHeader
        title="Categories"
        subtitle="Organise projects by category. The app and website read the same list."
        action={
          <Btn variant="primary"
            onClick={() => setEditing({ id: uid(), name: '', description: '', icon: '', visible: true, createdAt: nowIso(), updatedAt: nowIso() })}>
            <Plus size={16} /> New Category
          </Btn>
        }
      />
      <Card className="!p-2">
        <ul className="divide-y divide-white/70">
          {state.categories.map((c) => {
            const count = state.projects.filter((p) => p.categoryId === c.id).length;
            return (
              <li key={c.id} className="flex items-center gap-3 px-3 py-3.5">
                <span className="taj-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white">
                  {c.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{c.name}</div>
                  <div className="truncate text-xs text-taj-muted">
                    {c.description || 'No description'} · {count} project{count === 1 ? '' : 's'}
                  </div>
                </div>
                <Badge tone={c.visible ? 'green' : 'grey'}>{c.visible ? 'Visible' : 'Hidden'}</Badge>
                <button aria-label="Toggle visibility" title="Toggle visibility"
                  onClick={() => {
                    update({ categories: state.categories.map((x) => x.id === c.id ? { ...x, visible: !x.visible, updatedAt: nowIso() } : x) });
                    log(c.visible ? 'Category hidden' : 'Category shown', c.name);
                  }}
                  className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-white hover:text-taj-ink">
                  {c.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button aria-label="Edit category" onClick={() => setEditing({ ...c })}
                  className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-white hover:text-taj-ink">
                  <Pencil size={16} />
                </button>
                <button aria-label="Delete category" onClick={() => setDeleting(c)}
                  className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Modal open={Boolean(editing)} title="Category" onClose={() => setEditing(null)}>
        {editing && (
          <div className="space-y-4">
            <Field label="Name *">
              <input className="field" value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Field>
            <Field label="Description">
              <textarea className="field" rows={2} value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.visible}
                onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                className="h-4 w-4 accent-[#0b5ed7]" />
              Visible in the app and website
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setEditing(null)}>Cancel</Btn>
              <Btn variant="primary" onClick={() => save(editing)}>Save Category</Btn>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete category?"
        body={deleting ? `“${deleting.name}” will be removed. Projects in it become uncategorised — they are not deleted.` : ''}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          update({
            categories: state.categories.filter((c) => c.id !== deleting.id),
            projects: state.projects.map((p) =>
              p.categoryId === deleting.id ? { ...p, categoryId: '' } : p,
            ),
          });
          log('Category deleted', deleting.name);
          toast('Category deleted');
          setDeleting(null);
        }}
      />
    </>
  );
}

/** Technologies management (seeded with the spec's examples, editable). */
export function Technologies() {
  const { state, update, log, toast } = useAdminStore();
  const [editing, setEditing] = useState<Technology | null>(null);
  const [deleting, setDeleting] = useState<Technology | null>(null);
  const [quickAdd, setQuickAdd] = useState('');
  const [error, setError] = useState('');

  const save = (tech: Technology) => {
    if (!tech.name.trim()) return setError('Technology name is required.');
    if (state.technologies.some((t) => t.id !== tech.id && t.name.toLowerCase() === tech.name.trim().toLowerCase()))
      return setError('That technology already exists.');
    const isNew = !state.technologies.some((t) => t.id === tech.id);
    const saved = { ...tech, name: tech.name.trim(), updatedAt: nowIso() };
    update({
      technologies: isNew
        ? [...state.technologies, saved]
        : state.technologies.map((t) => (t.id === saved.id ? saved : t)),
    });
    log(isNew ? 'Technology added' : 'Technology updated', saved.name);
    toast(`Technology ${isNew ? 'added' : 'updated'}`);
    setError('');
    setEditing(null);
  };

  return (
    <>
      <SectionHeader
        title="Technologies"
        subtitle="Technology tags shown on project pages across the ecosystem."
        action={
          <Btn variant="primary"
            onClick={() => setEditing({ id: uid(), name: '', description: '', icon: '', createdAt: nowIso(), updatedAt: nowIso() })}>
            <Plus size={16} /> Add Technology
          </Btn>
        }
      />
      <Card>
        <div className="flex flex-wrap gap-2">
          {state.technologies.map((t) => (
            <span key={t.id}
              className="group inline-flex items-center gap-1 rounded-full bg-white/75 py-1 pr-1.5 pl-4 text-sm font-medium shadow-sm">
              {t.name}
              <button aria-label={`Edit ${t.name}`} onClick={() => setEditing({ ...t })}
                className="flex min-h-9 min-w-9 items-center justify-center rounded-full text-taj-muted transition hover:bg-taj-lavender hover:text-taj-violet">
                <Pencil size={13} />
              </button>
              <button aria-label={`Delete ${t.name}`} onClick={() => setDeleting(t)}
                className="flex min-h-9 min-w-9 items-center justify-center rounded-full text-taj-muted transition hover:bg-red-50 hover:text-red-600">
                <Trash2 size={13} />
              </button>
            </span>
          ))}
          {state.technologies.length === 0 && (
            <p className="text-sm text-taj-muted">No technologies yet. Add your first below.</p>
          )}
        </div>
        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (quickAdd.trim()) {
              save({ id: uid(), name: quickAdd, description: '', icon: '', createdAt: nowIso(), updatedAt: nowIso() });
              setQuickAdd('');
            }
          }}
        >
          <input className="field" placeholder="Add technology…" value={quickAdd}
            onChange={(e) => setQuickAdd(e.target.value)} />
          <Btn variant="primary" type="submit"><Plus size={15} /> Add</Btn>
        </form>
        {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</p>}
      </Card>

      <Modal open={Boolean(editing)} title="Technology" onClose={() => setEditing(null)}>
        {editing && (
          <div className="space-y-4">
            <Field label="Name *">
              <input className="field" value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Field>
            <Field label="Description">
              <textarea className="field" rows={2} value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setEditing(null)}>Cancel</Btn>
              <Btn variant="primary" onClick={() => save(editing)}>Save Technology</Btn>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete technology?"
        body={deleting ? `“${deleting.name}” will be removed from all projects that use it.` : ''}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          update({
            technologies: state.technologies.filter((t) => t.id !== deleting.id),
            projects: state.projects.map((p) => ({
              ...p,
              technologyIds: p.technologyIds.filter((id) => id !== deleting.id),
            })),
          });
          log('Technology deleted', deleting.name);
          toast('Technology deleted');
          setDeleting(null);
        }}
      />
    </>
  );
}
