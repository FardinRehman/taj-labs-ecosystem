import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform as RNPlatform } from 'react-native';
import { seedCategories } from '../data/categories';
import { previewContent } from '../data/preview';
import { isAppwriteConfigured } from '../services/appwrite/config';
import { fetchPublishedContent, submitFeedback, submitSuggestion } from '../services/appwrite/repository';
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
const emptyContent: ContentBundle = {
  projects: [], categories: seedCategories, technologies: [],
  releases: [], screenshots: [], announcements: [],
};
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

interface Store {
  ready: boolean; onboardingComplete: boolean; completeOnboarding: () => void;
  content: ContentBundle; loading: boolean; error: string; offline: boolean;
  configured: boolean; refresh: () => Promise<void>;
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
  const [prefs, setPrefsState] = useState<Preferences>({ notifications: true, previewContent: false, theme: 'system' });
  const prefsRef = useRef(prefs); prefsRef.current = prefs;

  const persist = (key: string, value: unknown) =>
    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => undefined);

  const refresh = useCallback(async () => {
    if (prefsRef.current.previewContent) { setContent(previewContent); setError(''); return; }
    if (!isAppwriteConfigured) { setContent(emptyContent); setError(''); return; }
    setLoading(true);
    try {
      const fresh = await fetchPublishedContent();
      setContent(fresh); setError('');
      persist(KEYS.cache, fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load content. Pull to retry.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(KEYS));
        const get = (k: string) => entries.find(([key]) => key === k)?.[1];
        const parse = <T,>(k: string, fallback: T): T => {
          try { const v = get(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
        };
        setOnboardingComplete(get(KEYS.onboarding) === 'true');
        setFavorites(parse(KEYS.favorites, []));
        setCollections(parse(KEYS.collections, []));
        setRecentlyViewed(parse(KEYS.recent, []));
        setDownloads(parse<DownloadRecord[]>(KEYS.downloads, []).map((d) =>
          d.status === 'downloading' || d.status === 'queued'
            ? { ...d, status: 'failed' as const, error: 'Interrupted. Tap retry to download again.' } : d));
        const p = parse<Preferences>(KEYS.prefs, { notifications: true, previewContent: false, theme: 'system' });
        setPrefsState(p); prefsRef.current = p;
        if (p.previewContent) setContent(previewContent);
        else {
          const cached = parse<ContentBundle | null>(KEYS.cache, null);
          if (cached && isAppwriteConfigured) setContent(cached);
        }
      } finally { setReady(true); }
      refresh();
    })();
    const unsub = NetInfo.addEventListener((s) => setOffline(s.isConnected === false));
    return unsub;
  }, [refresh]);

  const setPrefs = useCallback((p: Partial<Preferences>) => {
    setPrefsState((prev) => {
      const next = { ...prev, ...p };
      prefsRef.current = next; persist(KEYS.prefs, next);
      return next;
    });
    setTimeout(refresh, 0);
  }, [refresh]);

  const runDownload = useCallback(async (record: DownloadRecord) => {
    const dir = `${FileSystem.documentDirectory}downloads/`;
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => undefined);
    const localUri = `${dir}${record.fileName.replace(/[^\w.\- ]/g, '_')}`;
    const update = (patch: Partial<DownloadRecord>) =>
      setDownloads((prev) => {
        const next = prev.map((d) => (d.id === record.id ? { ...d, ...patch } : d));
        persist(KEYS.downloads, next); return next;
      });
    update({ status: 'downloading', progress: 0, error: '', localUri });
    try {
      const task = FileSystem.createDownloadResumable(record.downloadUrl, localUri, {}, (p) => {
        if (p.totalBytesExpectedToWrite > 0)
          update({ progress: p.totalBytesWritten / p.totalBytesExpectedToWrite });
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
    toggleFavorite: (id) => setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      persist(KEYS.favorites, next); return next;
    }),
    isFavorite: (id) => favorites.includes(id),
    collections,
    createCollection: (name) => setCollections((prev) => {
      const next = [...prev, { id: uid(), name: name.trim(), projectIds: [], createdAt: new Date().toISOString() }];
      persist(KEYS.collections, next); return next;
    }),
    renameCollection: (id, name) => setCollections((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, name: name.trim() } : c));
      persist(KEYS.collections, next); return next;
    }),
    deleteCollection: (id) => setCollections((prev) => {
      const next = prev.filter((c) => c.id !== id); persist(KEYS.collections, next); return next;
    }),
    toggleInCollection: (collectionId, projectId) => setCollections((prev) => {
      const next = prev.map((c) => c.id === collectionId
        ? { ...c, projectIds: c.projectIds.includes(projectId)
            ? c.projectIds.filter((x) => x !== projectId) : [...c.projectIds, projectId] }
        : c);
      persist(KEYS.collections, next); return next;
    }),
    recentlyViewed,
    markViewed: (id) => setRecentlyViewed((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 12);
      persist(KEYS.recent, next); return next;
    }),
    downloads,
    startDownload: async (project, file) => {
      if (!file.downloadUrl) throw new Error('No download link has been published for this file yet.');
      const record: DownloadRecord = {
        id: uid(), projectId: project.id, projectName: project.name, fileId: file.id,
        fileName: file.fileName || `${project.slug}.${file.fileType.toLowerCase()}`,
        platform: file.platform, fileType: file.fileType, downloadUrl: file.downloadUrl,
        localUri: '', status: 'queued', progress: 0, error: '',
        createdAt: new Date().toISOString(),
      };
      setDownloads((prev) => { const next = [record, ...prev]; persist(KEYS.downloads, next); return next; });
      await runDownload(record);
    },
    retryDownload: async (id) => {
      const record = downloads.find((d) => d.id === id);
      if (record) await runDownload(record);
    },
    installDownload: async (d) => {
      // Android only, and only through the system installer — never silent.
      if (RNPlatform.OS !== 'android' || d.platform !== 'Android' || d.fileType !== 'APK')
        throw new Error('Install is only available for Android APK files on an Android device.');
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
    clearCache: async () => { await AsyncStorage.removeItem(KEYS.cache); },
  }), [ready, onboardingComplete, content, loading, error, offline, refresh, favorites,
    collections, recentlyViewed, downloads, prefs, setPrefs, runDownload]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
