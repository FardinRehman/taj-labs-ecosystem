import { useRef, useState } from 'react';
import { Search, Trash2, UploadCloud } from 'lucide-react';
import type { MediaAsset } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import { Badge, Card, ConfirmDialog, EmptyState, SectionHeader } from '../components/ui';
import { formatBytes, formatDate, nowIso, uid } from '../utils';
import { integrationStatus } from '../services/appwrite/config';

const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;

export function Media() {
  const { state, update, log, notify, toast } = useAdminStore();
  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [deleting, setDeleting] = useState<MediaAsset | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = state.media.filter(
    (m) =>
      (projectFilter === 'all' || m.projectId === projectFilter) &&
      m.fileName.toLowerCase().includes(query.toLowerCase()),
  );

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    setError('');
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setError(`“${file.name}” is not an image. The media library accepts images (logos, thumbnails, screenshots).`);
        return;
      }
      if (file.size > MAX_PREVIEW_BYTES) {
        setError(
          `“${file.name}” is ${formatBytes(file.size)}. Local preview stores images up to 2 MB; larger files upload to Cloudflare R2 once live storage is configured.`,
        );
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const asset: MediaAsset = {
          id: uid(),
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          url: String(reader.result),
          projectId: projectFilter === 'all' ? '' : projectFilter,
          uploadedAt: nowIso(),
        };
        update({ media: [asset, ...state.media] });
        log('Media uploaded', file.name, integrationStatus.r2PublicDelivery ? 'R2' : 'local preview');
        notify('Media uploaded', file.name, 'media');
        toast(`${file.name} added to the media library`);
      };
      reader.readAsDataURL(file);
    });
  };

  const projectName = (id: string) =>
    state.projects.find((p) => p.id === id)?.name ?? 'Unassigned';

  return (
    <>
      <SectionHeader
        title="Media Library"
        subtitle="Upload and manage media assets. Live storage is Cloudflare R2; until it is configured, uploads are kept as local previews."
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="glass-soft mb-4 flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed !border-taj-peri/40 px-6 py-10 text-center transition hover:bg-white/75"
      >
        <UploadCloud size={34} className="text-taj-violet" />
        <div className="mt-2 font-semibold">Upload Media</div>
        <p className="text-sm text-taj-muted">Drag images here or click to browse</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
          <input className="field pl-9" placeholder="Search media…" value={query}
            onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="field !w-auto max-w-full" value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)} aria-label="Filter by project">
          <option value="all">All Projects</option>
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <Badge tone={integrationStatus.r2PublicDelivery ? 'green' : 'amber'}>
          {integrationStatus.r2PublicDelivery ? 'R2 public delivery configured' : 'Local preview storage'}
        </Badge>
      </div>

      {state.media.length === 0 ? (
        <EmptyState
          title="No media yet"
          body="Upload project logos, thumbnails and screenshots. Once Cloudflare R2 is configured they will be served from your public media domain."
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matches" body="No media matches that search and filter." />
      ) : (
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((m) => (
            <Card key={m.id} className="group !p-3">
              <img src={m.url} alt={m.fileName} className="h-36 w-full rounded-2xl object-cover" />
              <div className="mt-3 truncate text-sm font-medium" title={m.fileName}>{m.fileName}</div>
              <div className="mt-0.5 text-xs text-taj-muted">
                {formatBytes(m.fileSize)} · {formatDate(m.uploadedAt)}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <select
                  className="field min-w-0 flex-1 !px-2 text-xs"
                  value={m.projectId}
                  aria-label="Associated project"
                  onChange={(e) =>
                    update({
                      media: state.media.map((x) =>
                        x.id === m.id ? { ...x, projectId: e.target.value } : x,
                      ),
                    })
                  }
                >
                  <option value="">Unassigned</option>
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <button aria-label={`Delete ${m.fileName}`} onClick={() => setDeleting(m)}
                  className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-taj-muted transition hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="mt-1 text-[11px] text-taj-muted">{projectName(m.projectId)}</div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete media?"
        body={
          deleting
            ? `“${deleting.fileName}” will be removed from the library. If a project references this image, update that project first.`
            : ''
        }
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          update({ media: state.media.filter((m) => m.id !== deleting.id) });
          log('Media deleted', deleting.fileName);
          toast('Media deleted');
          setDeleting(null);
        }}
      />
    </>
  );
}
