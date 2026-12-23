import { useRef, useState } from 'react';
import { CloudUpload, Download, RefreshCw, RotateCcw, Upload } from 'lucide-react';
import { useAdminStore } from '../hooks/useAdminStore';
import { Badge, Btn, Card } from '../components/ui';
import {
  adminStateToContent,
  contentToAdminState,
  isSharedContent,
  seedAdminState,
} from '../data/content';
import { appwriteConfig, isAppwriteConfigured } from '../services/appwrite/config';
import { importStateToAppwrite } from '../services/appwrite/contentSync';

/**
 * Shared-content sync card: export/import the canonical JSON that the mobile
 * app, website and admin all consume, reset to the seed, and see Appwrite
 * env status. Until Appwrite values are configured, edits persist locally.
 */
export function ContentSync() {
  const { state, update, log, toast, syncStatus, reloadRemote } = useAdminStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importing, setImporting] = useState(false);

  const importSeed = async () => {
    setError('');
    setImporting(true);
    try {
      const counts = await importStateToAppwrite(state);
      await reloadRemote();
      log('Seed imported to Appwrite', 'Shared content', JSON.stringify(counts));
      toast(
        `Imported to Appwrite: ${counts.projects ?? 0} projects, ${counts.releases ?? 0} releases, ${counts.announcements ?? 0} announcements — now live everywhere`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? `Appwrite import failed: ${err.message}`
          : 'Appwrite import failed. Nothing was changed locally.',
      );
    } finally {
      setImporting(false);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(adminStateToContent(state), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'taj-labs-content.json';
    a.click();
    URL.revokeObjectURL(url);
    log('Content exported', 'Shared content JSON');
    toast('Content JSON exported');
  };

  const importJson = async (file: File) => {
    setError('');
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isSharedContent(parsed)) {
        throw new Error(
          'That file is not TAJ LABS shared content (expected site/categories/technologies/projects/releases). Nothing was changed.',
        );
      }
      const next = contentToAdminState(parsed);
      // Keep local-only records that the shared file does not carry.
      update({
        ...next,
        feedback: state.feedback,
        suggestions: state.suggestions,
        analyticsEvents: state.analyticsEvents,
        auditLogs: state.auditLogs,
        notifications: state.notifications,
      });
      log('Content imported', file.name, `${parsed.projects.length} project(s)`);
      toast('Content imported — website and admin now show it');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed. Nothing was changed.');
    }
  };

  const reset = () => {
    update(seedAdminState());
    log('Content reset', 'Bundled seed content');
    toast('Reset to bundled seed content');
    setConfirmReset(false);
  };

  return (
    <Card className="xl:col-span-2">
      <h2 className="mb-1 flex items-center gap-2 font-semibold">
        <RefreshCw size={18} className="text-taj-violet" /> Shared Content &amp; Sync
      </h2>
      <p className="mb-4 max-w-3xl text-sm text-taj-muted">
        One content model feeds the Android app, public website and this dashboard —{' '}
        <strong className="text-taj-ink">manage once, publish everywhere</strong>. Appwrite is the
        live source of truth: edits here sync to Appwrite and appear on the website and in the
        Android app. The bundled seed is only the offline fallback
        {syncStatus === 'needs-import'
          ? ' — Appwrite is still empty, so run “Import seed to Appwrite” once to publish the catalogue.'
          : '.'}
      </p>

      <div className="flex flex-wrap gap-2.5">
        {isAppwriteConfigured && (
          <Btn variant="primary" onClick={() => void importSeed()} disabled={importing}>
            <CloudUpload size={16} /> {importing ? 'Importing…' : 'Import seed to Appwrite'}
          </Btn>
        )}
        <Btn variant="primary" onClick={exportJson}>
          <Download size={16} /> Export content JSON
        </Btn>
        <Btn onClick={() => fileRef.current?.click()}>
          <Upload size={16} /> Import content JSON
        </Btn>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Import content JSON file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importJson(file);
            e.target.value = '';
          }}
        />
        {confirmReset ? (
          <>
            <Btn variant="danger" onClick={reset}>
              Confirm reset to seed
            </Btn>
            <Btn variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Btn>
          </>
        ) : (
          <Btn variant="ghost" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} /> Reset to bundled seed
          </Btn>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-2xl bg-white/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">Appwrite live sync</span>
            <Badge tone={syncStatus === 'live' ? 'green' : 'amber'}>
              {syncStatus === 'live'
                ? 'Live'
                : syncStatus === 'needs-import'
                  ? 'Awaiting seed import'
                  : syncStatus === 'error'
                    ? 'Sync error — seed fallback'
                    : 'Seed fallback'}
            </Badge>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed break-words text-taj-muted">
            {`Endpoint ${appwriteConfig.endpoint} · Project ${appwriteConfig.projectId} · Database ${appwriteConfig.databaseId}. Published records are public; drafts stay admin-only.`}
          </p>
        </div>
        <div className="rounded-2xl bg-white/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">Local persistence</span>
            <Badge tone="blue">Active</Badge>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed break-words text-taj-muted">
            {state.projects.length} project(s), {state.releases.length} release(s),{' '}
            {state.announcements.length} announcement(s), {state.feedback.length} feedback item(s)
            cached in this browser; Appwrite holds the live copy.
          </p>
        </div>
        <div className="rounded-2xl bg-white/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">APK download</span>
            <Badge tone="lavender">/downloads/taj-labs.apk</Badge>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed break-words text-taj-muted">
            The public download page checks for the real file and only enables the button when it
            is published — never a placeholder link.
          </p>
        </div>
      </div>
    </Card>
  );
}
