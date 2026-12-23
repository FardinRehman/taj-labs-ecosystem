import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AdminState, SectionId } from '../types';
import { seedAdminState } from '../data/content';
import { nowIso, uid } from '../utils';
import { appwriteConfig, isAppwriteConfigured } from '../services/appwrite/config';
import { getAppwrite } from '../services/appwrite/client';
import {
  fetchRemoteState,
  recordAnalyticsEvent,
  syncStateDiff,
} from '../services/appwrite/contentSync';

const STORAGE_KEY = 'taj-labs-ecosystem-v2';

/**
 * Initial state comes from the shared seed (src/data/content.json, synced from
 * packages/shared/content.json): the real TAJ LABS project, its 1.0.0 release,
 * categories, technologies and announcement are visible immediately. Admin
 * edits persist in localStorage as a cache. Appwrite is the live source of
 * truth: public pages read published content from it (seed fallback when
 * unreachable/empty), and once an admin signs in, remote content replaces
 * the local copy and every edit diff-syncs back to Appwrite.
 */
function loadState(): AdminState {
  const seed = seedAdminState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminState;
      if (Array.isArray(parsed.projects)) {
        const merged: AdminState = { ...seed, ...parsed };
        // Seed migration (seed v2, 2026-12-23): browsers that saved state
        // before the full GitHub catalogue was seeded would otherwise never
        // see the new projects. Add seed records that are missing by id —
        // existing records (including admin edits) are never overwritten,
        // except filling still-empty link fields on seeded projects.
        const addMissing = <T extends { id: string }>(current: T[] | undefined, seeded: T[]): T[] => {
          const have = new Set((current ?? []).map((x) => x.id));
          return [...(current ?? []), ...seeded.filter((x) => !have.has(x.id))];
        };
        merged.projects = addMissing(merged.projects, seed.projects).map((project) => {
          const seeded = seed.projects.find((x) => x.id === project.id);
          if (!seeded) return project;
          return {
            ...project,
            githubUrl: project.githubUrl || seeded.githubUrl,
            websiteUrl: project.websiteUrl || seeded.websiteUrl,
            thumbnailUrl:
              !project.thumbnailUrl || project.thumbnailUrl === '/images/brand-ecosystem.jpg'
                ? seeded.thumbnailUrl
                : project.thumbnailUrl,
          };
        });
        merged.categories = addMissing(merged.categories, seed.categories);
        merged.technologies = addMissing(merged.technologies, seed.technologies);
        merged.media = addMissing(merged.media, seed.media);
        merged.screenshots = addMissing(merged.screenshots, seed.screenshots);
        merged.announcements = addMissing(merged.announcements, seed.announcements);
        return merged;
      }
    }
  } catch {
    /* corrupted storage falls back to seed */
  }
  return seed;
}

interface StoreApi {
  state: AdminState;
  /** Replace top-level slices of state (persisted to localStorage). */
  update: (patch: Partial<AdminState>) => void;
  /** Record an audit-log entry (actor is the signed-in admin / preview). */
  log: (action: string, recordLabel: string, metadata?: string) => void;
  notify: (title: string, body: string, section: SectionId) => void;
  toast: (message: string) => void;
  toasts: { id: string; message: string }[];
  actor: string;
  setActor: (actor: string) => void;
  /** Appwrite sync state: seed fallback, live, awaiting seed import, error. */
  syncStatus: SyncStatus;
  /** Called by AdminApp when the Appwrite admin session starts/ends. */
  setLiveAdmin: (active: boolean) => void;
  /** Re-pull all content from Appwrite (admin session). */
  reloadRemote: () => Promise<void>;
}

export type SyncStatus = 'seed' | 'live' | 'needs-import' | 'error';

const StoreContext = createContext<StoreApi | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminState>(loadState);
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const [actor, setActor] = useState('Administrator');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('seed');
  const stateRef = useRef(state);
  stateRef.current = state;
  const liveAdminRef = useRef(false);
  const syncChain = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full (e.g. large media previews) — state still works in-memory */
    }
  }, [state]);

  const update = useCallback((patch: Partial<AdminState>) => {
    const prev = stateRef.current;
    const next = { ...prev, ...patch };
    setState(next);
    if (!isAppwriteConfigured) return;
    if (liveAdminRef.current) {
      // Serialize writes so rapid edits cannot race each other.
      syncChain.current = syncChain.current
        .then(() => syncStateDiff(prev, next))
        .catch(() => {
          setSyncStatus('error');
          toastRef.current('Appwrite sync failed — change kept locally, will retry on next edit');
        });
    } else if (patch.analyticsEvents && patch.analyticsEvents[0]) {
      void recordAnalyticsEvent(
        patch.analyticsEvents[0] as unknown as Record<string, unknown> & { id: string },
      );
    }
  }, []);

  const log = useCallback(
    (action: string, recordLabel: string, metadata = '') => {
      const prev = stateRef.current;
      const next: AdminState = {
        ...prev,
        auditLogs: [
          { id: uid(), action, actor, recordLabel, metadata, createdAt: nowIso() },
          ...prev.auditLogs,
        ].slice(0, 500),
      };
      setState(next);
      if (isAppwriteConfigured && liveAdminRef.current) {
        syncChain.current = syncChain.current
          .then(() => syncStateDiff(prev, next))
          .catch(() => undefined);
      }
    },
    [actor],
  );

  const notify = useCallback((title: string, body: string, section: SectionId) => {
    setState((s) => ({
      ...s,
      notifications: [
        { id: uid(), title, body, section, read: false, createdAt: nowIso() },
        ...s.notifications,
      ].slice(0, 100),
    }));
  }, []);

  const toast = useCallback((message: string) => {
    const id = uid();
    setToasts((t) => [...t, { id, message }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const toastRef = useRef(toast);
  toastRef.current = toast;

  const reloadRemote = useCallback(async () => {
    if (!isAppwriteConfigured) return;
    try {
      const remote = await fetchRemoteState();
      if (remote.projects && remote.projects.length > 0) {
        setState((s) => ({ ...s, ...remote }));
        setSyncStatus('live');
      } else {
        // Backend reachable but empty: keep showing the seed until the
        // admin runs "Import seed to Appwrite" in Settings.
        setSyncStatus('needs-import');
      }
    } catch {
      setSyncStatus('error');
    }
  }, []);

  const setLiveAdmin = useCallback(
    (active: boolean) => {
      liveAdminRef.current = active;
      if (active) void reloadRemote();
    },
    [reloadRemote],
  );

  // Public read with automatic updates: published content from Appwrite
  // replaces the seed when the backend has content, and stays fresh via
  // Realtime push + tab-focus refetch + 60s polling, so a project the
  // admin publishes appears on the website without a manual reload.
  // Any failure silently keeps the seed fallback.
  useEffect(() => {
    if (!isAppwriteConfigured) return;
    let cancelled = false;
    let lastLoad = 0;
    const loadPublic = (force = false) => {
      if (liveAdminRef.current) return;
      if (!force && Date.now() - lastLoad < 10000) return;
      lastLoad = Date.now();
      fetchRemoteState()
        .then((remote) => {
          if (cancelled || liveAdminRef.current) return;
          if (remote.projects && remote.projects.length > 0) {
            setState((s) => ({
              ...s,
              projects: remote.projects ?? s.projects,
              categories: remote.categories?.length ? remote.categories : s.categories,
              technologies: remote.technologies?.length ? remote.technologies : s.technologies,
              releases: remote.releases ?? s.releases,
              screenshots: remote.screenshots?.length ? remote.screenshots : s.screenshots,
              announcements: remote.announcements ?? s.announcements,
            }));
            setSyncStatus('live');
          }
        })
        .catch(() => undefined);
    };
    loadPublic(true);
    let debounce: number | undefined;
    let unsubscribe: (() => void) | undefined;
    try {
      const c = appwriteConfig.collections;
      const channels = [c.projects, c.releases, c.announcements, c.categories, c.technologies, c.screenshots, c.releaseFiles]
        .map((col) => `databases.${appwriteConfig.databaseId}.collections.${col}.documents`);
      unsubscribe = getAppwrite().client.subscribe(channels, () => {
        window.clearTimeout(debounce);
        debounce = window.setTimeout(() => loadPublic(true), 600);
      });
    } catch {
      /* realtime unavailable: focus + polling below still keep it fresh */
    }
    const onFocus = () => loadPublic();
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadPublic();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadPublic();
    }, 60000);
    return () => {
      cancelled = true;
      window.clearTimeout(debounce);
      try { unsubscribe?.(); } catch { /* already closed */ }
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(poll);
    };
  }, []);

  const api = useMemo<StoreApi>(
    () => ({
      state, update, log, notify, toast, toasts, actor, setActor,
      syncStatus, setLiveAdmin, reloadRemote,
    }),
    [state, update, log, notify, toast, toasts, actor, syncStatus, setLiveAdmin, reloadRemote],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useAdminStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAdminStore must be used inside AdminStoreProvider');
  return ctx;
}
