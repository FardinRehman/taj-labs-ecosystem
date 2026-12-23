/**
 * Shared TAJ LABS content model.
 *
 * `content.json` beside this file is the web copy of the canonical seed at
 * `packages/shared/content.json` (one content model for the Android app, the
 * public website and the Admin Control Center). The public site and the admin
 * store both initialise from it; admin edits persist in localStorage and can be
 * exported/imported as this same JSON shape. Once Appwrite env values are
 * configured (see .env.example), live sync replaces the local copy.
 */
import seedJson from './content.json';
import type {
  AdminState,
  Announcement,
  Category,
  MediaAsset,
  Platform,
  Project,
  PublishStatus,
  Release,
  Screenshot,
  Technology,
} from '../types';

export interface SharedSite {
  name: string;
  tagline: string;
  principle: string;
  description: string;
  owner: string;
  supportEmail: string;
}

export interface SharedProject {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: PublishStatus;
  featured: boolean;
  categoryIds: string[];
  technologyIds: string[];
  platforms: string[];
  version: string;
  features: string[];
  download?: { androidApkPath: string; androidPackage: string; note: string };
  /** Real GitHub repository / live site links and cover art (seed v2+). */
  githubUrl?: string;
  websiteUrl?: string;
  thumbnailUrl?: string;
  logoUrl?: string;
  language?: string;
  createdAt?: string;
  updatedAt?: string;
  github?: {
    repo: string;
    alsoPublishedAs?: string;
    stars: number;
    forks: number;
    pushedAt: string;
    archived: boolean;
    fork: boolean;
    countsAsOf: string;
  };
}

export interface SharedRelease {
  id: string;
  projectId: string;
  version: string;
  title: string;
  notes: string;
  platform: string;
  downloadPath: string;
  publishedAt: string;
  status: PublishStatus;
}

export interface SharedAnnouncement {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  status: PublishStatus;
}

export interface SharedContent {
  version: number;
  updatedAt: string;
  site: SharedSite;
  categories: { id: string; name: string; description: string; status: string }[];
  technologies: { id: string; name: string; status: string }[];
  projects: SharedProject[];
  releases: SharedRelease[];
  announcements: SharedAnnouncement[];
  feedback: unknown[];
  suggestions: unknown[];
  media: { id: string; fileName: string; url: string; projectId: string; caption?: string }[];
}

export const seedContent = seedJson as unknown as SharedContent;

export const OWNER_EMAIL = 'fardinrehman63@gmail.com';
export const APK_PATH = '/downloads/taj-labs.apk';
export const APK_VERSION = '1.0.4';
export const APK_PACKAGE = 'com.tajlabs.app';

const SEED_TIME = '2026-12-23T00:00:00.000Z';
const asPlatform = (p: string): Platform =>
  p === 'Android' || p === 'Windows' || p === 'Web' ? p : 'Other';

/** Official brand visuals (derived from brand/taj-labs-logo.jpg) seeded
 * into the media library / gallery. `portrait` items form the gallery. */
const SEED_MEDIA: { file: string; caption: string; bytes: number; portrait?: boolean }[] = [
  { file: 'brand-home.jpg', caption: 'TAJ LABS brand visual — Home', bytes: 102409, portrait: true },
  { file: 'brand-explore.jpg', caption: 'TAJ LABS brand visual — Explore', bytes: 107981, portrait: true },
  { file: 'brand-project.jpg', caption: 'TAJ LABS brand visual — Project', bytes: 108370, portrait: true },
  { file: 'brand-downloads.jpg', caption: 'TAJ LABS brand visual — Downloads', bytes: 106395, portrait: true },
  { file: 'brand-favorites.jpg', caption: 'TAJ LABS brand visual — Favorites', bytes: 110103, portrait: true },
  { file: 'brand-profile.jpg', caption: 'TAJ LABS brand visual — Profile', bytes: 105246, portrait: true },
  { file: 'brand-splash.jpg', caption: 'TAJ LABS brand visual — Welcome', bytes: 95922, portrait: true },
  { file: 'brand-ecosystem.jpg', caption: 'TAJ LABS brand visual — One ecosystem', bytes: 95663 },
  { file: 'brand-admin.jpg', caption: 'TAJ LABS brand visual — Admin Control Center', bytes: 92296 },
  { file: 'brand-sync.jpg', caption: 'TAJ LABS brand visual — Shared content', bytes: 86850 },
  { file: 'brand-download.jpg', caption: 'TAJ LABS brand visual — Get the app', bytes: 84625 },
  { file: 'logo-full.png', caption: 'TAJ LABS official logo — full lockup', bytes: 288284 },
  { file: 'logo.png', caption: 'TAJ LABS official logo — TL mark', bytes: 101854 },
];

/** Convert the shared seed (or an imported file in the same shape) to admin state. */
export function contentToAdminState(content: SharedContent): AdminState {
  const t = SEED_TIME;
  const categories: Category[] = (content.categories ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description ?? '',
    icon: '',
    visible: c.status !== 'archived',
    createdAt: t,
    updatedAt: t,
  }));
  const technologies: Technology[] = (content.technologies ?? []).map((x) => ({
    id: x.id,
    name: x.name,
    description: '',
    icon: '',
    createdAt: t,
    updatedAt: t,
  }));
  const projects: Project[] = (content.projects ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.tagline ?? '',
    fullDescription: p.description ?? '',
    logoUrl: p.logoUrl || '/images/logo.png',
    thumbnailUrl: p.thumbnailUrl || '/images/brand-ecosystem.jpg',
    categoryId: p.categoryIds?.[0] ?? '',
    categoryIds: p.categoryIds ?? [],
    technologyIds: p.technologyIds ?? [],
    supportedPlatforms: (p.platforms ?? []).map(asPlatform),
    status: p.status ?? 'draft',
    featured: Boolean(p.featured),
    githubUrl: p.githubUrl ?? '',
    documentationUrl: '',
    websiteUrl: p.websiteUrl ?? '',
    features: (p.features ?? []).join('\n'),
    installationInstructions: p.download?.note ?? '',
    latestVersion: p.version ?? '',
    createdAt: p.createdAt ? `${p.createdAt}T00:00:00.000Z` : t,
    updatedAt: p.updatedAt ? `${p.updatedAt}T00:00:00.000Z` : t,
  }));
  const releases: Release[] = (content.releases ?? []).map((r, i) => ({
    id: r.id,
    projectId: r.projectId,
    version: r.version,
    releaseTitle: r.title,
    changelog: r.notes ?? '',
    releaseDate: r.publishedAt ?? '',
    supportedPlatforms: [asPlatform(r.platform ?? 'Android')],
    isLatest: i === 0,
    published: r.status === 'published',
    files: r.downloadPath
      ? [
          {
            id: `${r.id}-apk`,
            releaseId: r.id,
            platform: asPlatform(r.platform ?? 'Android'),
            fileName: r.downloadPath.split('/').pop() ?? 'taj-labs.apk',
            fileSize: '',
            fileType: 'APK' as const,
            downloadUrl: r.downloadPath,
            checksum: '',
            downloadSource: 'TAJ LABS website (direct download)',
          },
        ]
      : [],
    createdAt: t,
    updatedAt: t,
  }));
  const announcements: Announcement[] = (content.announcements ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    description: a.body ?? '',
    type: 'General',
    imageUrl: '',
    relatedProjectId: '',
    publicationDate: a.publishedAt ?? '',
    status: a.status ?? 'draft',
    createdAt: t,
    updatedAt: t,
  }));
  const coverMedia: MediaAsset[] = (content.media ?? [])
    .filter((m) => m && m.url)
    .map((m) => ({
      id: m.id,
      fileName: m.fileName,
      fileType: m.fileName.endsWith('.png') ? 'image/png' : 'image/jpeg',
      fileSize: 0,
      url: m.url,
      projectId: m.projectId,
      uploadedAt: t,
    }));
  const media: MediaAsset[] = [...coverMedia, ...SEED_MEDIA.map((s) => ({
    id: `seed-media-${s.file}`,
    fileName: s.file,
    fileType: s.file.endsWith('.png') ? 'image/png' : 'image/jpeg',
    fileSize: s.bytes,
    url: `/images/${s.file}`,
    projectId: 'taj-labs',
    uploadedAt: t,
  }))];
  const screenshots: Screenshot[] = [
    ...coverMedia.map((m, i) => ({
      id: `seed-shot-${m.id}`,
      projectId: m.projectId,
      imageUrl: m.url,
      caption: (content.media ?? []).find((x) => x.id === m.id)?.caption ?? m.fileName,
      sortOrder: i,
    })),
    ...SEED_MEDIA.filter((s) => s.portrait).map((s, i) => ({
    id: `seed-shot-${s.file}`,
    projectId: 'taj-labs',
    imageUrl: `/images/${s.file}`,
      caption: s.caption,
      sortOrder: i,
    })),
  ];

  return {
    projects,
    categories,
    technologies,
    releases,
    screenshots,
    announcements,
    feedback: [],
    suggestions: [],
    media,
    analyticsEvents: [],
    auditLogs: [],
    notifications: [],
    settings: {
      platformName: content.site?.name ?? 'TAJ LABS',
      tagline: content.site?.tagline ?? 'Your Projects. One Ecosystem.',
      websiteUrl: '',
      githubUrl: 'https://github.com/FardinRehman',
      contactEmail: content.site?.supportEmail ?? OWNER_EMAIL,
      privacyPolicyUrl: '/privacy',
      termsUrl: '/terms',
    },
  };
}

export function seedAdminState(): AdminState {
  return contentToAdminState(seedContent);
}

/** Export current admin state back to the shared JSON shape. */
export function adminStateToContent(state: AdminState): SharedContent {
  return {
    version: seedContent.version,
    updatedAt: new Date().toISOString().slice(0, 10),
    site: {
      name: state.settings.platformName || seedContent.site.name,
      tagline: state.settings.tagline || seedContent.site.tagline,
      principle: seedContent.site.principle,
      description: seedContent.site.description,
      owner: seedContent.site.owner,
      supportEmail: state.settings.contactEmail || seedContent.site.supportEmail,
    },
    categories: state.categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      status: c.visible ? 'published' : 'archived',
    })),
    technologies: state.technologies.map((x) => ({
      id: x.id,
      name: x.name,
      status: 'published',
    })),
    projects: state.projects.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.shortDescription,
      description: p.fullDescription,
      status: p.status,
      featured: p.featured,
      categoryIds: p.categoryIds?.length ? p.categoryIds : p.categoryId ? [p.categoryId] : [],
      technologyIds: p.technologyIds,
      platforms: p.supportedPlatforms,
      version: p.latestVersion,
      features: p.features.split('\n').map((f) => f.trim()).filter(Boolean),
      githubUrl: p.githubUrl,
      websiteUrl: p.websiteUrl,
      thumbnailUrl: p.thumbnailUrl,
      logoUrl: p.logoUrl,
      language: seedContent.projects.find((x) => x.id === p.id)?.language ?? '',
      createdAt: p.createdAt.slice(0, 10),
      updatedAt: p.updatedAt.slice(0, 10),
      github: seedContent.projects.find((x) => x.id === p.id)?.github,
      ...(p.slug === 'taj-labs'
        ? {
            download: {
              androidApkPath: APK_PATH,
              androidPackage: APK_PACKAGE,
              note: p.installationInstructions,
            },
          }
        : {}),
    })),
    releases: state.releases.map((r) => ({
      id: r.id,
      projectId: r.projectId,
      version: r.version,
      title: r.releaseTitle,
      notes: r.changelog,
      platform: r.supportedPlatforms[0] ?? 'Android',
      downloadPath: r.files[0]?.downloadUrl ?? '',
      publishedAt: r.releaseDate,
      status: r.published ? 'published' : 'draft',
    })),
    announcements: state.announcements.map((a) => ({
      id: a.id,
      title: a.title,
      body: a.description,
      publishedAt: a.publicationDate,
      status: a.status,
    })),
    feedback: state.feedback,
    suggestions: state.suggestions,
    media: state.media.map((m) => ({
      id: m.id,
      fileName: m.fileName,
      url: m.url.startsWith('data:') ? '' : m.url,
      projectId: m.projectId,
    })),
  };
}

/** Validate an imported file looks like the shared content shape. */
export function isSharedContent(value: unknown): value is SharedContent {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.projects) &&
    Array.isArray(v.categories) &&
    Array.isArray(v.technologies) &&
    Array.isArray(v.releases) &&
    typeof v.site === 'object' &&
    v.site !== null
  );
}
