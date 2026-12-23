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

const STORAGE_KEY = 'taj-labs-ecosystem-v2';

/**
 * Initial state comes from the shared seed (src/data/content.json, synced from
 * packages/shared/content.json): the real TAJ LABS project, its 1.0.0 release,
 * categories, technologies and announcement are visible immediately. Admin
 * edits persist in localStorage; Settings can export/import the shared JSON
 * or reset back to the seed. Live Appwrite sync replaces this local copy once
 * VITE_APPWRITE_* values are configured.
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
}

const StoreContext = createContext<StoreApi | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminState>(loadState);
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const [actor, setActor] = useState('Administrator (local mode)');
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full (e.g. large media previews) — state still works in-memory */
    }
  }, [state]);

  const update = useCallback((patch: Partial<AdminState>) => {
    setState((s) => ({ ...s, ...patch }));
  }, []);

  const log = useCallback(
    (action: string, recordLabel: string, metadata = '') => {
      setState((s) => ({
        ...s,
        auditLogs: [
          { id: uid(), action, actor, recordLabel, metadata, createdAt: nowIso() },
          ...s.auditLogs,
        ].slice(0, 500),
      }));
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

  const api = useMemo<StoreApi>(
    () => ({ state, update, log, notify, toast, toasts, actor, setActor }),
    [state, update, log, notify, toast, toasts, actor],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useAdminStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAdminStore must be used inside AdminStoreProvider');
  return ctx;
}
