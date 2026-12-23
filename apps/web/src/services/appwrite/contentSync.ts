import { Permission, Query, Role } from 'appwrite';
import { appwriteConfig } from './config';
import { getAppwrite } from './client';
import type { AdminState, Release, ReleaseFile } from '../../types';

/**
 * Live sync between the admin store and Appwrite (source of truth).
 *
 * The admin UI keeps working on AdminState; this module maps every slice to
 * its Appwrite collection, loads remote content on admin sign-in, diffs each
 * store update and upserts/deletes only what changed, and can import the
 * bundled seed with the admin's own session (no API key anywhere).
 *
 * Publishing model (matches setup-appwrite.mjs): projects / releases /
 * announcements have document-level security with admin-only collection
 * permissions. A published document additionally carries read("any");
 * unpublishing removes it, so drafts can never leak publicly.
 */

type Rec = Record<string, unknown> & { id: string };
type Doc = Record<string, unknown> & { $id: string; $createdAt: string; $updatedAt: string };

const COLLECTIONS = appwriteConfig.collections;

/** Appwrite document IDs: max 36 chars, alphanumerics plus . - _ */
export function docId(id: string): string {
  if (/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(id)) return id;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < id.length; i++) {
    h1 = Math.imul(h1 ^ id.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ id.charCodeAt(id.length - 1 - i), 0x85ebca6b) >>> 0;
  }
  return `d${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

const PUBLISHED_READ = [Permission.read(Role.any())];

interface Slice {
  key: keyof AdminState;
  collection: string;
  /** Strip local-only fields before writing. */
  toData: (r: Rec) => Record<string, unknown>;
  /** Document permissions for this record (published-only collections). */
  permissions?: (r: Rec) => string[];
  /** Skip records that must never leave the browser (e.g. data-URL media). */
  skip?: (r: Rec) => boolean;
}

const strip = (...keys: string[]) => (r: Rec) => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(r)) {
    if (!keys.includes(k) && v !== undefined) out[k] = v;
  }
  return out;
};
const base = strip('id', 'createdAt', 'updatedAt');

const SLICES: Slice[] = [
  {
    key: 'projects', collection: COLLECTIONS.projects,
    toData: strip('id', 'createdAt', 'updatedAt', 'categoryIds'),
    permissions: (r) => (r.status === 'published' ? PUBLISHED_READ : []),
  },
  { key: 'categories', collection: COLLECTIONS.categories, toData: base },
  { key: 'technologies', collection: COLLECTIONS.technologies, toData: base },
  {
    key: 'releases', collection: COLLECTIONS.releases,
    toData: strip('id', 'createdAt', 'updatedAt', 'files'),
    permissions: (r) => (r.published === true ? PUBLISHED_READ : []),
  },
  { key: 'screenshots', collection: COLLECTIONS.screenshots, toData: strip('id') },
  {
    key: 'announcements', collection: COLLECTIONS.announcements, toData: base,
    permissions: (r) => (r.status === 'published' ? PUBLISHED_READ : []),
  },
  { key: 'feedback', collection: COLLECTIONS.feedback, toData: base },
  { key: 'suggestions', collection: COLLECTIONS.suggestions, toData: base },
  {
    key: 'media', collection: COLLECTIONS.media,
    toData: strip('id', 'uploadedAt'),
    skip: (r) => typeof r.url === 'string' && r.url.startsWith('data:'),
  },
  { key: 'analyticsEvents', collection: COLLECTIONS.analytics, toData: strip('id', 'createdAt') },
  { key: 'auditLogs', collection: COLLECTIONS.auditLogs, toData: strip('id', 'createdAt') },
];

async function listAll(collection: string): Promise<Doc[]> {
  const { databases } = getAppwrite();
  const res = await databases.listDocuments(appwriteConfig.databaseId, collection, [
    Query.limit(500),
  ]);
  return res.documents as unknown as Doc[];
}

async function upsert(slice: Slice, record: Rec): Promise<void> {
  if (slice.skip?.(record)) return;
  const { databases } = getAppwrite();
  const id = docId(record.id);
  const data = slice.toData(record);
  const permissions = slice.permissions?.(record);
  try {
    await databases.updateDocument(appwriteConfig.databaseId, slice.collection, id, data, permissions);
  } catch (err) {
    if ((err as { code?: number })?.code !== 404) throw err;
    await databases.createDocument(appwriteConfig.databaseId, slice.collection, id, data, permissions);
  }
}

async function remove(slice: Slice, id: string): Promise<void> {
  const { databases } = getAppwrite();
  await databases
    .deleteDocument(appwriteConfig.databaseId, slice.collection, docId(id))
    .catch((err: { code?: number }) => {
      if (err?.code !== 404) throw err;
    });
}

const releaseFilesOf = (state: AdminState): ReleaseFile[] =>
  state.releases.flatMap((r) => r.files ?? []);
const FILES_SLICE: Slice = {
  key: 'releases', collection: COLLECTIONS.releaseFiles, toData: strip('id'),
};

async function syncSlice(slice: Slice, prev: Rec[], next: Rec[]): Promise<void> {
  const prevById = new Map(prev.map((r) => [r.id, r]));
  const nextIds = new Set(next.map((r) => r.id));
  const jobs: Promise<void>[] = [];
  for (const record of next) {
    const before = prevById.get(record.id);
    if (!before || JSON.stringify(before) !== JSON.stringify(record)) {
      jobs.push(upsert(slice, record));
    }
  }
  for (const record of prev) {
    if (!nextIds.has(record.id)) jobs.push(remove(slice, record.id));
  }
  await Promise.all(jobs);
}

/** Diff two admin states and write only the changes to Appwrite. */
export async function syncStateDiff(prev: AdminState, next: AdminState): Promise<void> {
  const jobs: Promise<void>[] = [];
  for (const slice of SLICES) {
    if (prev[slice.key] !== next[slice.key]) {
      jobs.push(
        syncSlice(slice, prev[slice.key] as unknown as Rec[], next[slice.key] as unknown as Rec[]),
      );
    }
  }
  if (prev.releases !== next.releases) {
    jobs.push(syncSlice(FILES_SLICE, releaseFilesOf(prev) as unknown as Rec[], releaseFilesOf(next) as unknown as Rec[]));
  }
  await Promise.all(jobs);
}

/** Create a record in a public-create collection (feedback/suggestions). */
export async function submitPublicRecord(
  key: 'feedback' | 'suggestions',
  record: Rec,
): Promise<void> {
  const slice = SLICES.find((s) => s.key === key);
  if (!slice) throw new Error('Unknown collection');
  const { databases } = getAppwrite();
  await databases.createDocument(
    appwriteConfig.databaseId,
    slice.collection,
    docId(record.id),
    slice.toData(record),
  );
}

/** Public analytics event (public-create collection); never throws. */
export async function recordAnalyticsEvent(event: Rec): Promise<void> {
  const slice = SLICES.find((s) => s.key === 'analyticsEvents');
  if (!slice) return;
  const { databases } = getAppwrite();
  await databases
    .createDocument(appwriteConfig.databaseId, slice.collection, docId(event.id), slice.toData(event))
    .catch(() => undefined);
}

function docToRecord(doc: Doc): Rec {
  const { $id, $createdAt, $updatedAt, $permissions, $databaseId, $collectionId, ...rest } =
    doc as Doc & Record<string, unknown>;
  void $permissions; void $databaseId; void $collectionId;
  return { ...rest, id: $id, createdAt: $createdAt, updatedAt: $updatedAt } as Rec;
}

/**
 * Load content from Appwrite. With an admin session this returns every
 * record (drafts included); anonymously, backend permissions return only
 * published documents plus public reference content.
 */
export async function fetchRemoteState(): Promise<Partial<AdminState>> {
  const [projects, categories, technologies, releases, files, screenshots,
    announcements, feedback, suggestions, media, analytics, audit] =
    await Promise.all([
      listAll(COLLECTIONS.projects), listAll(COLLECTIONS.categories),
      listAll(COLLECTIONS.technologies), listAll(COLLECTIONS.releases),
      listAll(COLLECTIONS.releaseFiles), listAll(COLLECTIONS.screenshots),
      listAll(COLLECTIONS.announcements),
      // Admin-only reads: anonymous public fetch gets 401 here, which must
      // not sink the published-content load.
      listAll(COLLECTIONS.feedback).catch(() => [] as Doc[]),
      listAll(COLLECTIONS.suggestions).catch(() => [] as Doc[]),
      listAll(COLLECTIONS.media).catch(() => [] as Doc[]),
      listAll(COLLECTIONS.analytics).catch(() => [] as Doc[]),
      listAll(COLLECTIONS.auditLogs).catch(() => [] as Doc[]),
    ]);
  const releaseFiles = files.map(docToRecord) as unknown as ReleaseFile[];
  return {
    projects: projects.map((d) => {
      const r = docToRecord(d);
      return { ...r, categoryIds: r.categoryId ? [r.categoryId] : [] };
    }) as unknown as AdminState['projects'],
    categories: categories.map(docToRecord) as unknown as AdminState['categories'],
    technologies: technologies.map(docToRecord) as unknown as AdminState['technologies'],
    releases: releases.map((d) => {
      const r = docToRecord(d) as unknown as Release;
      return { ...r, files: releaseFiles.filter((f) => f.releaseId === r.id) };
    }),
    screenshots: screenshots.map(docToRecord) as unknown as AdminState['screenshots'],
    announcements: announcements.map(docToRecord) as unknown as AdminState['announcements'],
    feedback: feedback.map(docToRecord) as unknown as AdminState['feedback'],
    suggestions: suggestions.map(docToRecord) as unknown as AdminState['suggestions'],
    media: media.map((d) => {
      const r = docToRecord(d);
      return { ...r, uploadedAt: r.createdAt };
    }) as unknown as AdminState['media'],
    analyticsEvents: analytics.map(docToRecord) as unknown as AdminState['analyticsEvents'],
    auditLogs: audit.map(docToRecord) as unknown as AdminState['auditLogs'],
  };
}

/**
 * Idempotently push the bundled seed (current store content) into Appwrite
 * using the signed-in admin session. Safe to run again: deterministic
 * document IDs mean re-import updates instead of duplicating.
 */
export async function importStateToAppwrite(
  state: AdminState,
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const slice of SLICES) {
    if (slice.key === 'analyticsEvents' || slice.key === 'auditLogs') continue;
    const records = (state[slice.key] as unknown as Rec[]).filter((r) => !slice.skip?.(r));
    for (const record of records) await upsert(slice, record);
    counts[slice.key] = records.length;
  }
  const files = releaseFilesOf(state) as unknown as Rec[];
  for (const file of files) await upsert(FILES_SLICE, file);
  counts.releaseFiles = files.length;
  return counts;
}
