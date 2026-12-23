/**
 * Defensive content normalization.
 *
 * Content can arrive from several shapes: the Appwrite repository mapping,
 * the AsyncStorage cache (possibly written by an older build), the labelled
 * preview bundle, or the shared seed file (packages/shared/content.json,
 * synced to src/data/content.json) whose field names differ from the app
 * types (tagline/description/platforms/categoryIds, release title/notes/
 * downloadPath, announcement body/publishedAt, features as a list, ...).
 *
 * Screens must never crash because a field is missing or shaped
 * differently, so every bundle that enters the store passes through
 * sanitizeContent() and comes out matching src/types exactly. Values are
 * only carried over or defaulted — nothing is invented: a download file is
 * synthesized only when the source record itself carries a real
 * downloadPath / download.androidApkPath, and "latest" is only derived as
 * the newest published release of the same project when none is flagged.
 */
import type {
  Announcement, Category, Collection, ContentBundle, DownloadRecord,
  Platform, Preferences, Project, PublishStatus, Release, ReleaseFile,
  ReleaseFileType, Screenshot, Technology,
} from '../types';

type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const recs = (v: unknown): Rec[] => (Array.isArray(v) ? v.filter(isRec) : []);
const str = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '';
const firstStr = (...vals: unknown[]): string => {
  for (const v of vals) { const s = str(v); if (s) return s; }
  return '';
};
export const stringArray = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.map(str).filter(Boolean))] : [];
const bool = (v: unknown): boolean => v === true;

/** Site-relative seed paths (/images/…, /downloads/…) resolve against the live site. */
const SITE_ORIGIN = 'https://taj-labs-ecosystem.vercel.app';
const absUrl = (v: string): string =>
  v.startsWith('/') && !v.startsWith('//') ? `${SITE_ORIGIN}${v}` : v;

const PLATFORMS: Platform[] = ['Android', 'Windows', 'Web', 'Other'];
const platform = (v: unknown): Platform => {
  const s = str(v).trim().toLowerCase();
  return PLATFORMS.find((p) => p.toLowerCase() === s) ?? 'Other';
};
const platforms = (v: unknown): Platform[] =>
  [...new Set((Array.isArray(v) ? v : []).map(platform))];

const status = (v: unknown, fallback: PublishStatus): PublishStatus => {
  const s = str(v).trim().toLowerCase();
  return s === 'draft' || s === 'published' || s === 'archived' ? s : fallback;
};

/** Give every record a stable unique id so list keys can never collide. */
function dedupe<T extends { id: string }>(items: T[], prefix: string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  items.forEach((item, i) => {
    let id = item.id || `${prefix}-${i + 1}`;
    if (seen.has(id)) id = `${id}-${i + 1}`;
    seen.add(id);
    out.push(id === item.id ? item : { ...item, id });
  });
  return out;
}

const fileTypeFor = (platformName: Platform, path: string): ReleaseFileType => {
  const ext = path.split(/[?#]/)[0].split('.').pop()?.toUpperCase() ?? '';
  if (ext === 'APK' || ext === 'AAB' || ext === 'EXE' || ext === 'MSI' || ext === 'ZIP') return ext;
  return platformName === 'Android' ? 'APK' : platformName === 'Windows' ? 'EXE' : 'Other';
};
const fileNameFor = (path: string, fallback: string): string => {
  const name = path.split(/[?#]/)[0].split('/').filter(Boolean).pop() ?? '';
  return name && name.includes('.') ? name : fallback;
};

function sanitizeFile(raw: Rec, releaseId: string, index: number): ReleaseFile {
  const downloadUrl = absUrl(firstStr(raw.downloadUrl, raw.downloadPath, raw.url, raw.path));
  const plat = platform(raw.platform);
  const type = str(raw.fileType).toUpperCase();
  return {
    id: firstStr(raw.id, raw.$id) || `${releaseId}-file-${index + 1}`,
    releaseId: firstStr(raw.releaseId) || releaseId,
    platform: plat,
    fileName: firstStr(raw.fileName, raw.name) || fileNameFor(downloadUrl, 'download'),
    fileSize: str(raw.fileSize),
    fileType: (['APK', 'AAB', 'EXE', 'MSI', 'ZIP', 'Other'].includes(type)
      ? type : fileTypeFor(plat, downloadUrl)) as ReleaseFileType,
    downloadUrl,
    checksum: str(raw.checksum),
    downloadSource: str(raw.downloadSource),
  };
}

function sanitizeProject(raw: Rec): Project {
  const categoryIds = stringArray(raw.categoryIds);
  const features = Array.isArray(raw.features)
    ? stringArray(raw.features).join('\n')
    : str(raw.features);
  return {
    id: firstStr(raw.id, raw.$id, raw.slug),
    name: str(raw.name),
    slug: firstStr(raw.slug, raw.id, raw.$id),
    shortDescription: firstStr(raw.shortDescription, raw.tagline, raw.summary),
    fullDescription: firstStr(raw.fullDescription, raw.description, raw.body),
    logoUrl: absUrl(firstStr(raw.logoUrl, raw.logo)),
    thumbnailUrl: absUrl(firstStr(raw.thumbnailUrl, raw.thumbnail, raw.imageUrl, raw.image)),
    categoryId: firstStr(raw.categoryId, categoryIds[0]),
    technologyIds: stringArray(raw.technologyIds),
    supportedPlatforms: platforms(raw.supportedPlatforms ?? raw.platforms),
    status: status(raw.status, 'published'),
    featured: bool(raw.featured),
    githubUrl: absUrl(firstStr(raw.githubUrl, raw.github)),
    documentationUrl: absUrl(firstStr(raw.documentationUrl, raw.docsUrl, raw.documentation)),
    websiteUrl: absUrl(firstStr(raw.websiteUrl, raw.website, raw.url)),
    features,
    installationInstructions: str(raw.installationInstructions),
    latestVersion: firstStr(raw.latestVersion, raw.version),
    createdAt: firstStr(raw.createdAt, raw.$createdAt, raw.publishedAt),
    updatedAt: firstStr(raw.updatedAt, raw.$updatedAt, raw.publishedAt, raw.createdAt),
    sample: raw.sample === true ? true : undefined,
  };
}

function sanitizeRelease(raw: Rec, projectsById: Map<string, Project>): Release {
  const id = firstStr(raw.id, raw.$id) || `release-${firstStr(raw.projectId)}-${firstStr(raw.version)}`;
  const projectId = str(raw.projectId);
  const project = projectsById.get(projectId);
  let files = dedupe(recs(raw.files).map((f, i) => sanitizeFile(f, id, i)), `${id}-file`);
  if (files.length === 0) {
    // Seed shape: the release (or its project) carries a single real path.
    const download = isRec(raw.download) ? raw.download : {};
    const projectDownload = project && isRec((project as unknown as Rec).download)
      ? ((project as unknown as Rec).download as Rec) : {};
    const path = firstStr(raw.downloadPath, download.androidApkPath, download.path,
      projectDownload.androidApkPath);
    if (path) {
      const plat = platform(raw.platform ?? 'Android');
      files = [sanitizeFile({
        id: `${id}-file-1`, platform: plat, downloadUrl: absUrl(path),
        fileName: fileNameFor(path, `${project?.slug || 'taj-labs'}.${plat === 'Android' ? 'apk' : 'zip'}`),
      }, id, 0)];
    }
  }
  const published = typeof raw.published === 'boolean'
    ? raw.published
    : status(raw.status, 'published') === 'published';
  return {
    id,
    projectId,
    version: str(raw.version),
    releaseTitle: firstStr(raw.releaseTitle, raw.title, raw.name),
    changelog: firstStr(raw.changelog, raw.notes, raw.description, raw.body),
    releaseDate: firstStr(raw.releaseDate, raw.publishedAt, raw.date, raw.createdAt, raw.$createdAt),
    supportedPlatforms: platforms(raw.supportedPlatforms ?? raw.platforms
      ?? (raw.platform ? [raw.platform] : project?.supportedPlatforms)),
    isLatest: bool(raw.isLatest) || bool(raw.latest),
    published,
    files,
    createdAt: firstStr(raw.createdAt, raw.$createdAt, raw.publishedAt),
    updatedAt: firstStr(raw.updatedAt, raw.$updatedAt, raw.publishedAt),
  };
}

export function sanitizeContent(raw: unknown): ContentBundle {
  const root: Rec = isRec(raw) ? raw : {};
  const projects = dedupe(recs(root.projects).map(sanitizeProject), 'project')
    .filter((p) => p.status === 'published');
  const projectsById = new Map(projects.map((p) => [p.id, p]));
  // Keep the raw project download info reachable for release synthesis.
  recs(root.projects).forEach((r) => {
    const p = projectsById.get(firstStr(r.id, r.$id, r.slug));
    if (p && isRec(r.download)) (p as unknown as Rec).download = r.download;
  });

  const categories: Category[] = dedupe(recs(root.categories).map((c) => ({
    id: firstStr(c.id, c.$id),
    name: str(c.name),
    description: str(c.description),
    icon: str(c.icon),
    visible: typeof c.visible === 'boolean'
      ? c.visible
      : status(c.status, 'published') === 'published',
    createdAt: firstStr(c.createdAt, c.$createdAt),
    updatedAt: firstStr(c.updatedAt, c.$updatedAt),
  })), 'category').filter((c) => c.visible && c.name);

  const technologies: Technology[] = dedupe(
    recs(root.technologies)
      .filter((t) => status(t.status, 'published') === 'published')
      .map((t) => ({
        id: firstStr(t.id, t.$id),
        name: str(t.name),
        description: str(t.description),
        icon: str(t.icon),
        createdAt: firstStr(t.createdAt, t.$createdAt),
        updatedAt: firstStr(t.updatedAt, t.$updatedAt),
      })),
    'technology',
  ).filter((t) => t.name);

  let releases = dedupe(
    recs(root.releases).map((r) => sanitizeRelease(r, projectsById)), 'release',
  ).filter((r) => r.published);
  // Derive "latest" (newest per project) only when nothing is flagged.
  if (releases.length > 0 && !releases.some((r) => r.isLatest)) {
    const newest = new Map<string, Release>();
    for (const r of releases) {
      const cur = newest.get(r.projectId);
      if (!cur || r.releaseDate.localeCompare(cur.releaseDate) > 0) newest.set(r.projectId, r);
    }
    const latestIds = new Set([...newest.values()].map((r) => r.id));
    releases = releases.map((r) => (latestIds.has(r.id) ? { ...r, isLatest: true } : r));
  }
  projects.forEach((p) => { delete (p as unknown as Rec).download; });

  const screenshotRows = [...recs(root.screenshots), ...recs(root.media)];
  const screenshots: Screenshot[] = dedupe(screenshotRows.map((s, i) => ({
    id: firstStr(s.id, s.$id) || `screenshot-${i + 1}`,
    projectId: str(s.projectId),
    imageUrl: absUrl(firstStr(s.imageUrl, s.url, s.src, s.path)),
    caption: firstStr(s.caption, s.title, s.alt),
    sortOrder: typeof s.sortOrder === 'number' && Number.isFinite(s.sortOrder) ? s.sortOrder : i,
  })), 'screenshot')
    .filter((s) => s.projectId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const announcements: Announcement[] = dedupe(recs(root.announcements).map((a) => ({
    id: firstStr(a.id, a.$id),
    title: str(a.title),
    description: firstStr(a.description, a.body),
    type: (firstStr(a.type) || 'General') as Announcement['type'],
    imageUrl: absUrl(firstStr(a.imageUrl, a.image)),
    relatedProjectId: str(a.relatedProjectId),
    publicationDate: firstStr(a.publicationDate, a.publishedAt, a.date, a.createdAt, a.$createdAt),
    status: status(a.status, 'published'),
    createdAt: firstStr(a.createdAt, a.$createdAt, a.publishedAt),
    updatedAt: firstStr(a.updatedAt, a.$updatedAt, a.publishedAt),
  })), 'announcement').filter((a) => a.status === 'published' && (a.title || a.description));

  return { projects, categories, technologies, releases, screenshots, announcements };
}

/* ---- Persisted on-device state (AsyncStorage) ---- */

export const sanitizeIdList = (v: unknown): string[] => stringArray(v);

export function sanitizeCollections(v: unknown): Collection[] {
  return dedupe(recs(v).map((c, i) => ({
    id: firstStr(c.id) || `collection-${i + 1}`,
    name: str(c.name) || 'Collection',
    projectIds: stringArray(c.projectIds),
    createdAt: str(c.createdAt),
  })), 'collection');
}

const DOWNLOAD_STATUSES = ['queued', 'downloading', 'completed', 'failed'] as const;
export function sanitizeDownloads(v: unknown): DownloadRecord[] {
  return dedupe(recs(v).map((d, i) => {
    const rawStatus = str(d.status);
    const interrupted = rawStatus === 'downloading' || rawStatus === 'queued';
    const progress = typeof d.progress === 'number' && Number.isFinite(d.progress)
      ? Math.min(1, Math.max(0, d.progress)) : 0;
    return {
      id: firstStr(d.id) || `download-${i + 1}`,
      projectId: str(d.projectId),
      projectName: str(d.projectName),
      fileId: str(d.fileId),
      fileName: str(d.fileName) || 'download',
      platform: platform(d.platform),
      fileType: (['APK', 'AAB', 'EXE', 'MSI', 'ZIP', 'Other'].includes(str(d.fileType).toUpperCase())
        ? str(d.fileType).toUpperCase() : 'Other') as ReleaseFileType,
      downloadUrl: str(d.downloadUrl),
      localUri: str(d.localUri),
      status: interrupted
        ? 'failed' as const
        : (DOWNLOAD_STATUSES as readonly string[]).includes(rawStatus)
          ? rawStatus as DownloadRecord['status'] : 'failed' as const,
      progress,
      error: interrupted
        ? 'Interrupted. Tap retry to download again.'
        : str(d.error),
      createdAt: str(d.createdAt),
    };
  }), 'download');
}

export const DEFAULT_PREFS: Preferences = { notifications: true, previewContent: false, theme: 'system' };
export function sanitizePrefs(v: unknown): Preferences {
  const p: Rec = isRec(v) ? v : {};
  const theme = str(p.theme);
  return {
    notifications: typeof p.notifications === 'boolean' ? p.notifications : true,
    previewContent: p.previewContent === true,
    theme: theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system',
  };
}
