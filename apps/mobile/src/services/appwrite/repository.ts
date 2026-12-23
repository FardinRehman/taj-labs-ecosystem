import { appwriteConfig, isAppwriteConfigured } from './config';
import type {
  Announcement, Category, ContentBundle, FeedbackSubmission, Project,
  Release, ReleaseFile, Screenshot, SuggestionSubmission, Technology,
} from '../../types';

type Doc = Record<string, unknown> & { $id: string; $createdAt?: string; $updatedAt?: string };
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const bool = (v: unknown) => v === true;
const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${appwriteConfig.endpoint}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': appwriteConfig.projectId,
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Appwrite request failed (${res.status}). Check the project configuration and collection permissions.`);
  try { return await res.json(); } catch { throw new Error('The backend returned an unreadable response. Pull to retry.'); }
}

async function listDocuments(collection: string): Promise<Doc[]> {
  const { databaseId } = appwriteConfig;
  const query = encodeURIComponent(JSON.stringify({ method: 'limit', values: [500] }));
  const data = (await request(
    `/databases/${databaseId}/collections/${collection}/documents?queries[]=${query}`,
  )) as { documents?: unknown } | null;
  return Array.isArray(data?.documents)
    ? (data.documents as unknown[]).filter(
      (d): d is Doc => typeof d === 'object' && d !== null && typeof (d as Doc).$id === 'string')
    : [];
}

const mapProject = (d: Doc): Project => ({
  id: d.$id, name: str(d.name), slug: str(d.slug),
  shortDescription: str(d.shortDescription), fullDescription: str(d.fullDescription),
  logoUrl: str(d.logoUrl), thumbnailUrl: str(d.thumbnailUrl),
  categoryId: str(d.categoryId), technologyIds: arr(d.technologyIds),
  supportedPlatforms: arr(d.supportedPlatforms) as Project['supportedPlatforms'],
  status: (str(d.status) || 'draft') as Project['status'], featured: bool(d.featured),
  githubUrl: str(d.githubUrl), documentationUrl: str(d.documentationUrl),
  websiteUrl: str(d.websiteUrl), features: str(d.features),
  installationInstructions: str(d.installationInstructions),
  latestVersion: str(d.latestVersion),
  createdAt: d.$createdAt ?? '', updatedAt: d.$updatedAt ?? '',
});
const mapCategory = (d: Doc): Category => ({
  id: d.$id, name: str(d.name), description: str(d.description), icon: str(d.icon),
  visible: d.visible !== false, createdAt: d.$createdAt ?? '', updatedAt: d.$updatedAt ?? '',
});
const mapTechnology = (d: Doc): Technology => ({
  id: d.$id, name: str(d.name), description: str(d.description), icon: str(d.icon),
  createdAt: d.$createdAt ?? '', updatedAt: d.$updatedAt ?? '',
});
const mapFile = (d: Doc): ReleaseFile => ({
  id: d.$id, releaseId: str(d.releaseId),
  platform: (str(d.platform) || 'Other') as ReleaseFile['platform'],
  fileName: str(d.fileName), fileSize: str(d.fileSize),
  fileType: (str(d.fileType) || 'Other') as ReleaseFile['fileType'],
  downloadUrl: str(d.downloadUrl), checksum: str(d.checksum),
  downloadSource: str(d.downloadSource),
});
const mapScreenshot = (d: Doc): Screenshot => ({
  id: d.$id, projectId: str(d.projectId), imageUrl: str(d.imageUrl),
  caption: str(d.caption), sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 0,
});
const mapAnnouncement = (d: Doc): Announcement => ({
  id: d.$id, title: str(d.title), description: str(d.description),
  type: (str(d.type) || 'General') as Announcement['type'], imageUrl: str(d.imageUrl),
  relatedProjectId: str(d.relatedProjectId), publicationDate: str(d.publicationDate),
  status: (str(d.status) || 'draft') as Announcement['status'],
  createdAt: d.$createdAt ?? '', updatedAt: d.$updatedAt ?? '',
});

/** Fetch published public content from the shared Appwrite backend.
 * Draft/archived records are filtered out here as well as by backend
 * permissions, so unpublished content can never surface in the app. */
export async function fetchPublishedContent(): Promise<ContentBundle> {
  if (!isAppwriteConfigured) throw new Error('Appwrite is not configured yet.');
  const c = appwriteConfig.collections;
  const [projects, categories, technologies, releases, files, screenshots, announcements] =
    await Promise.all([
      listDocuments(c.projects), listDocuments(c.categories),
      listDocuments(c.technologies), listDocuments(c.releases),
      listDocuments(c.releaseFiles), listDocuments(c.screenshots),
      listDocuments(c.announcements),
    ]);
  const releaseFiles = files.map(mapFile);
  const mappedReleases: Release[] = releases
    .filter((d) => d.published === true)
    .map((d) => ({
      id: d.$id, projectId: str(d.projectId), version: str(d.version),
      releaseTitle: str(d.releaseTitle), changelog: str(d.changelog),
      releaseDate: str(d.releaseDate),
      supportedPlatforms: arr(d.supportedPlatforms) as Release['supportedPlatforms'],
      isLatest: bool(d.isLatest), published: true,
      files: releaseFiles.filter((f) => f.releaseId === d.$id),
      createdAt: d.$createdAt ?? '', updatedAt: d.$updatedAt ?? '',
    }));
  return {
    projects: projects.map(mapProject).filter((p) => p.status === 'published'),
    categories: categories.map(mapCategory).filter((x) => x.visible),
    technologies: technologies.map(mapTechnology),
    releases: mappedReleases,
    screenshots: screenshots.map(mapScreenshot).sort((a, b) => a.sortOrder - b.sortOrder),
    announcements: announcements.map(mapAnnouncement).filter((a) => a.status === 'published'),
  };
}

async function createDocument(collection: string, data: Record<string, unknown>): Promise<void> {
  if (!isAppwriteConfigured) throw new Error('Appwrite is not configured yet, so submissions cannot be sent.');
  const id = `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  await request(`/databases/${appwriteConfig.databaseId}/collections/${collection}/documents`, {
    method: 'POST',
    body: JSON.stringify({ documentId: id, data }),
  });
}
export const submitFeedback = (f: FeedbackSubmission) =>
  createDocument(appwriteConfig.collections.feedback, { ...f, status: 'New', internalNotes: '' });
export const submitSuggestion = (s: SuggestionSubmission) =>
  createDocument(appwriteConfig.collections.suggestions, { ...s, status: 'New' });

/** Appwrite Realtime: subscribe to public document changes so a project
 * published in admin appears in the app within seconds, no restart or
 * manual refresh. Anonymous subscribers only receive events for documents
 * they may read (published read("any") + public collections). Falls back
 * silently — polling/foreground refresh in AppStore covers failures. */
export function subscribeContentChanges(onChange: () => void): () => void {
  if (!isAppwriteConfigured) return () => undefined;
  const c = appwriteConfig.collections;
  const channels = [c.projects, c.releases, c.announcements, c.categories, c.technologies, c.screenshots, c.releaseFiles]
    .map((col) => `databases.${appwriteConfig.databaseId}.collections.${col}.documents`);
  const wsBase = appwriteConfig.endpoint.replace(/^http/, 'ws');
  let ws: WebSocket | null = null;
  let closed = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  const connect = () => {
    if (closed) return;
    try {
      const qs = channels.map((ch) => `channels[]=${encodeURIComponent(ch)}`).join('&');
      ws = new WebSocket(`${wsBase}/realtime?project=${encodeURIComponent(appwriteConfig.projectId)}&${qs}`);
      ws.onopen = () => { attempt = 0; };
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as { type?: string };
          if (msg.type === 'event') onChange();
        } catch { /* heartbeat/other frames ignored */ }
      };
      ws.onclose = () => {
        if (closed) return;
        attempt += 1;
        retry = setTimeout(connect, Math.min(60000, 2000 * 2 ** Math.min(attempt, 5)));
      };
      ws.onerror = () => { try { ws?.close(); } catch { /* onclose retries */ } };
    } catch {
      retry = setTimeout(connect, 15000);
    }
  };
  connect();
  return () => {
    closed = true;
    if (retry) clearTimeout(retry);
    try { ws?.close(); } catch { /* already closed */ }
  };
}
