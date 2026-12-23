import { useRef, useState } from 'react';
import { Download, RefreshCw, RotateCcw, Upload } from 'lucide-react';
import { useAdminStore } from '../hooks/useAdminStore';
import { Badge, Btn, Card } from '../components/ui';
import {
  adminStateToContent,
  contentToAdminState,
  isSharedContent,
  seedAdminState,
} from '../data/content';
import { appwriteConfig, isAppwriteConfigured } from '../services/appwrite/config';

/**
 * Shared-content sync card: export/import the canonical JSON that the mobile
 * app, website and admin all consume, reset to the seed, and see Appwrite
 * env status. Until Appwrite values are configured, edits persist locally.
 */
export function ContentSync() {
  const { state, update, log, toast } = useAdminStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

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
        <strong className="text-taj-ink">manage once, publish everywhere</strong>. Edits here update
        the public website immediately in this browser and persist in localStorage. Export the
        shared JSON to move content between devices or into the mobile app; import to replace it.
      </p>

      <div className="flex flex-wrap gap-2.5">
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
            <Badge tone={isAppwriteConfigured ? 'green' : 'amber'}>
              {isAppwriteConfigured ? 'Configured' : 'Not configured'}
            </Badge>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed break-words text-taj-muted">
            {isAppwriteConfigured
              ? `Endpoint ${appwriteConfig.endpoint} · Project ${appwriteConfig.projectId} · Database ${appwriteConfig.databaseId}`
              : 'Add VITE_APPWRITE_ENDPOINT, VITE_APPWRITE_PROJECT_ID and VITE_APPWRITE_DATABASE_ID (see .env.example) and redeploy to enable live sync + Appwrite Auth. No API key ever goes in frontend env.'}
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
            stored in this browser.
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
