import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform as RNPlatform } from 'react-native';
import { seedCategories } from '../data/categories';
import {
  DEFAULT_PREFS, sanitizeCollections, sanitizeContent, sanitizeDownloads,
  sanitizeIdList, sanitizePrefs,
} from '../data/normalize';
import seedContent from '../data/content.json';
import { previewContent } from '../data/preview';
import { isAppwriteConfigured } from '../services/appwrite/config';
import { fetchPublishedContent, submitFeedback, submitSuggestion, subscribeContentChanges } from '../services/appwrite/repository';
import type {
  Collection, ContentBundle, DownloadRecord, FeedbackSubmission, Preferences,
  Project, ReleaseFile, SuggestionSubmission,
} from '../types';

const KEYS = {
  onboarding: 'tajlabs.onboardingComplete', favorites: 'tajlabs.favorites',
  collections: 'tajlabs.collections', recent: 'tajlabs.recentlyViewed',
  downloads: 'tajlabs.downloads', prefs: 'tajlabs.preferences',
  cache: 'tajlabs.contentCache',
};
/** Shared seed (all published projects), normalized once. This is the
 * default content until Appwrite live sync is configured. */
const safeSeedContent = sanitizeContent(seedContent);
const emptyContent: ContentBundle = safeSeedContent.projects.length
  ? safeSeedContent
  : {
      projects: [], categories: seedCategories, technologies: [],
      releases: [], screenshots: [], announcements: [],
    };
/** Preview bundle, normalized once so screens always see the app shape. */
const safePreviewContent = sanitizeContent(previewContent);
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

interface Store {
  ready: boolean; onboardingComplete: boolean; completeOnboarding: () => void;
  content: ContentBundle; loading: boolean; error: string; offline: boolean;
  configured: boolean; refresh: (force?: boolean) => Promise<void>;
  favorites: string[]; toggleFavorite: (id: string) => void; isFavorite: (id: string) => boolean;
  collections: Collection[]; createCollection: (name: string) => void;
  renameCollection: (id: string, name: string) => void; deleteCollection: (id: string) => void;
  toggleInCollection: (collectionId: string, projectId: string) => void;
  recentlyViewed: string[]; markViewed: (id: string) => void;
  downloads: DownloadRecord[]; startDownload: (project: Project, file: ReleaseFile) => Promise<void>;
  retryDownload: (id: string) => Promise<void>; installDownload: (d: DownloadRecord) => Promise<void>;
  removeDownload: (id: string) => void;
  prefs: Preferences; setPrefs: (p: Partial<Preferences>) => void;
  sendFeedback: (f: FeedbackSubmission) => Promise<void>;
  sendSuggestion: (s: SuggestionSubmission) => Promise<void>;
  clearCache: () => Promise<void>;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside AppProvider');
  return s;
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [content, setContent] = useState<ContentBundle>(emptyContent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [downloads, setDownloads] = useState<DownloadRecord[]>([]);
  const [prefs, setPrefsState] = useState<Preferences>(DEFAULT_PREFS);
  const prefsRef = useRef(prefs); prefsRef.current = prefs;

  const persist = (key: string, value: unknown) => {
    try {
      AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => undefined);
    } catch { /* unserializable value: skip persisting, never crash */ }
  };

  // Never rejects: every caller (pull-to-refresh, banner tap, settings row,
  // startup) can fire-and-forget without an unhandled rejection.
  const lastRefreshRef = useRef(0);
  const refreshInFlightRef = useRef<Promise<void> | null>(null);
  const refresh = useCallback(async (force = false) => {
    // Auto-refresh triggers (realtime, foreground, focus, polling) are
    // throttled and deduped; explicit pull-to-refresh forces a fetch.
    if (refreshInFlightRef.current) return refreshInFlightRef.current;
    if (!force && Date.now() - lastRefreshRef.current < 10000) return;
    lastRefreshRef.current = Date.now();
    const run = (async () => {
    try {
      if (prefsRef.current.previewContent) { setContent(safePreviewContent); setError(''); return; }
      if (!isAppwriteConfigured) { setContent(safeSeedContent); setError(''); return; }
      setLoading(true);
      const fresh = sanitizeContent(await fetchPublishedContent());
      if (!fresh.projects.length) {
        // Backend reachable but catalogue not imported yet: keep the seed
        // rather than showing an empty app.
        setContent((prev) => (prev.projects.length ? prev : safeSeedContent));
        setError('');
        return;
      }
      setContent(fresh); setError('');
      persist(KEYS.cache, fresh);
    } catch (e) {
      setContent((prev) => (prev.projects.length ? prev : safeSeedContent));
      setError(e instanceof Error ? e.message : 'Could not load content. Pull to retry.');
    } finally { setLoading(false); }
    })();
    refreshInFlightRef.current = run;
    try { await run; } finally {
      if (refreshInFlightRef.current === run) refreshInFlightRef.current = null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(KEYS));
        const get = (k: string) => entries.find(([key]) => key === k)?.[1];
        const parse = <T,>(k: string, fallback: T): T => {
          try { const v = get(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
        };
        // Every persisted value is shape-validated: a value written by an
        // older build (or corrupted) must degrade to defaults, not crash
        // the first screen that calls .map/.includes on it.
        setOnboardingComplete(get(KEYS.onboarding) === 'true');
        setFavorites(sanitizeIdList(parse(KEYS.favorites, [])));
        setCollections(sanitizeCollections(parse(KEYS.collections, [])));
        setRecentlyViewed(sanitizeIdList(parse(KEYS.recent, [])));
        setDownloads(sanitizeDownloads(parse(KEYS.downloads, [])));
        const p = sanitizePrefs(parse(KEYS.prefs, DEFAULT_PREFS));
        setPrefsState(p); prefsRef.current = p;
        if (p.previewContent) setContent(safePreviewContent);
        else {
          const cached = parse<unknown>(KEYS.cache, null);
          if (cached && isAppwriteConfigured) setContent(sanitizeContent(cached));
          else setContent(safeSeedContent);
        }
      } catch {
        // Storage unavailable/corrupt: continue with in-memory defaults.
      } finally { setReady(true); }
      void refresh();
    })();
    let unsub: (() => void) | undefined;
    try {
      unsub = NetInfo.addEventListener((s) => setOffline(s?.isConnected === false));
    } catch { /* offline banner simply stays hidden */ }
    return () => { try { unsub?.(); } catch { /* ignore */ } };
  }, [refresh]);

  // Automatic content updates: a project published in admin appears here
  // without restart or manual refresh — Realtime push first, with
  // foreground-return, reconnect and 60s polling as fallbacks.
  useEffect(() => {
    if (!isAppwriteConfigured) return;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => { void refresh(true); }, 600);
    };
    const unsubscribe = subscribeContentChanges(schedule);
    const appStateSub = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refresh();
    });
    const poll = setInterval(() => {
      if (AppState.currentState === 'active') void refresh();
    }, 60000);
    let netUnsub: (() => void) | undefined;
    try {
      netUnsub = NetInfo.addEventListener((s) => {
        if (s?.isConnected) void refresh();
      });
    } catch { /* polling still covers reconnect */ }
    return () => {
      if (debounce) clearTimeout(debounce);
      unsubscribe();
      appStateSub.remove();
      clearInterval(poll);
      try { netUnsub?.(); } catch { /* ignore */ }
    };
  }, [refresh]);

  const setPrefs = useCallback((p: Partial<Preferences>) => {
    setPrefsState((prev) => {
      const next = sanitizePrefs({ ...prev, ...(p ?? {}) });
      prefsRef.current = next; persist(KEYS.prefs, next);
      return next;
    });
    setTimeout(() => { void refresh(); }, 0);
  }, [refresh]);

  const runDownload = useCallback(async (record: DownloadRecord) => {
    const update0 = (patch: Partial<DownloadRecord>) =>
      setDownloads((prev) => {
        const next = prev.map((d) => (d.id === record.id ? { ...d, ...patch } : d));
        persist(KEYS.downloads, next); return next;
      });
    if (!/^https?:\/\//i.test(record.downloadUrl ?? '')) {
      update0({ status: 'failed', error: 'No direct download link has been published for this file yet.' });
      throw new Error('No direct download link has been published for this file yet.');
    }
    if (!FileSystem.documentDirectory) {
      update0({ status: 'failed', error: 'Device storage is not available for downloads.' });
      throw new Error('Device storage is not available for downloads.');
    }
    const dir = `${FileSystem.documentDirectory}downloads/`;
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => undefined);
    const safeName = (record.fileName || 'taj-labs-download').replace(/[^\w.\- ]/g, '_');
    const localUri = `${dir}${safeName}`;
    const update = (patch: Partial<DownloadRecord>) =>
      setDownloads((prev) => {
        const next = prev.map((d) => (d.id === record.id ? { ...d, ...patch } : d));
        persist(KEYS.downloads, next); return next;
      });
    update({ status: 'downloading', progress: 0, error: '', localUri });
    try {
      const task = FileSystem.createDownloadResumable(record.downloadUrl, localUri, {}, (p) => {
        if (p && p.totalBytesExpectedToWrite > 0 && Number.isFinite(p.totalBytesWritten))
          update({ progress: Math.min(1, Math.max(0, p.totalBytesWritten / p.totalBytesExpectedToWrite)) });
      });
      const result = await task.downloadAsync();
      if (!result?.uri) throw new Error('Download did not complete.');
      update({ status: 'completed', progress: 1, localUri: result.uri });
    } catch (e) {
      update({ status: 'failed', error: e instanceof Error ? e.message : 'Download failed.' });
    }
  }, []);

  const store = useMemo<Store>(() => ({
    ready, onboardingComplete,
    completeOnboarding: () => { setOnboardingComplete(true); AsyncStorage.setItem(KEYS.onboarding, 'true').catch(() => undefined); },
    content, loading, error, offline, configured: isAppwriteConfigured, refresh,
    favorites,
    toggleFavorite: (id) => { if (!id) return; setFavorites((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
      persist(KEYS.favorites, next); return next;
    }); },
    isFavorite: (id) => Array.isArray(favorites) && favorites.includes(id),
    collections,
    createCollection: (name) => setCollections((prev) => {
      const next = [...(Array.isArray(prev) ? prev : []), { id: uid(), name: String(name ?? '').trim() || 'Collection', projectIds: [], createdAt: new Date().toISOString() }];
      persist(KEYS.collections, next); return next;
    }),
    renameCollection: (id, name) => setCollections((prev) => {
      const next = (Array.isArray(prev) ? prev : []).map((c) => (c.id === id ? { ...c, name: String(name ?? '').trim() || c.name } : c));
      persist(KEYS.collections, next); return next;
    }),
    deleteCollection: (id) => setCollections((prev) => {
      const next = prev.filter((c) => c.id !== id); persist(KEYS.collections, next); return next;
    }),
    toggleInCollection: (collectionId, projectId) => setCollections((prev) => {
      const next = (Array.isArray(prev) ? prev : []).map((c) => {
        if (c.id !== collectionId) return c;
        const ids = Array.isArray(c.projectIds) ? c.projectIds : [];
        return { ...c, projectIds: ids.includes(projectId)
          ? ids.filter((x) => x !== projectId) : [...ids, projectId] };
      });
      persist(KEYS.collections, next); return next;
    }),
    recentlyViewed,
    markViewed: (id) => { if (!id) return; setRecentlyViewed((prev) => {
      const next = [id, ...(Array.isArray(prev) ? prev : []).filter((x) => x !== id)].slice(0, 12);
      persist(KEYS.recent, next); return next;
    }); },
    downloads,
    startDownload: async (project, file) => {
      if (!file?.downloadUrl) throw new Error('No download link has been published for this file yet.');
      if (!/^https?:\/\//i.test(file.downloadUrl))
        throw new Error('No direct download link has been published for this file yet.');
      const record: DownloadRecord = {
        id: uid(), projectId: project?.id ?? '', projectName: project?.name ?? '',
        fileId: file.id ?? uid(),
        fileName: file.fileName || `${project?.slug || 'taj-labs'}.${String(file.fileType ?? 'bin').toLowerCase()}`,
        platform: file.platform ?? 'Other', fileType: file.fileType ?? 'Other',
        downloadUrl: file.downloadUrl,
        localUri: '', status: 'queued', progress: 0, error: '',
        createdAt: new Date().toISOString(),
      };
      setDownloads((prev) => { const next = [record, ...prev]; persist(KEYS.downloads, next); return next; });
      await runDownload(record);
    },
    retryDownload: async (id) => {
      const record = (Array.isArray(downloads) ? downloads : []).find((d) => d.id === id);
      if (!record) throw new Error('That download is no longer available.');
      await runDownload(record);
    },
    installDownload: async (d) => {
      // Android only, and only through the system installer — never silent.
      if (RNPlatform.OS !== 'android' || d?.platform !== 'Android' || d?.fileType !== 'APK')
        throw new Error('Install is only available for Android APK files on an Android device.');
      if (!d.localUri) throw new Error('The downloaded file could not be found. Tap retry to download it again.');
      const contentUri = await FileSystem.getContentUriAsync(d.localUri);
      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
        data: contentUri, flags: 1, type: 'application/vnd.android.package-archive',
      });
    },
    removeDownload: (id) => setDownloads((prev) => {
      const target = prev.find((d) => d.id === id);
      if (target?.localUri) FileSystem.deleteAsync(target.localUri, { idempotent: true }).catch(() => undefined);
      const next = prev.filter((d) => d.id !== id); persist(KEYS.downloads, next); return next;
    }),
    prefs, setPrefs,
    sendFeedback: submitFeedback, sendSuggestion: submitSuggestion,
    clearCache: async () => {
      try { await AsyncStorage.removeItem(KEYS.cache); } catch { /* already gone */ }
    },
  }), [ready, onboardingComplete, content, loading, error, offline, refresh, favorites,
    collections, recentlyViewed, downloads, prefs, setPrefs, runDownload]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
