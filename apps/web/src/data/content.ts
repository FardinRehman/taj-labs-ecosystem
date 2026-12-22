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
  media: unknown[];
}

export const seedContent = seedJson as unknown as SharedContent;

export const OWNER_EMAIL = 'fardinrehman63@gmail.com';
export const APK_PATH = '/downloads/taj-labs.apk';
export const APK_VERSION = '1.0.0';
export const APK_PACKAGE = 'com.tajlabs.app';

const SEED_TIME = '2026-12-23T00:00:00.000Z';
const asPlatform = (p: string): Platform =>
  p === 'Android' || p === 'Windows' || p === 'Web' ? p : 'Other';

/** Bundled concept screenshots seeded into the media library / gallery. */
const SEED_SCREENSHOTS: { file: string; caption: string; bytes: number }[] = [
  { file: 'mobile-home.jpg', caption: 'Home (concept screenshot)', bytes: 52393 },
  { file: 'mobile-explore.jpg', caption: 'Explore (concept screenshot)', bytes: 45040 },
  { file: 'mobile-details.jpg', caption: 'Project details (concept screenshot)', bytes: 45155 },
  { file: 'mobile-releases.jpg', caption: 'Releases (concept screenshot)', bytes: 48392 },
  { file: 'mobile-downloads.jpg', caption: 'Downloads (concept screenshot)', bytes: 43324 },
  { file: 'mobile-favorites.jpg', caption: 'Favorites (concept screenshot)', bytes: 41374 },
  { file: 'mobile-announcements.jpg', caption: 'Announcements (concept screenshot)', bytes: 35407 },
  { file: 'mobile-profile.jpg', caption: 'Profile (concept screenshot)', bytes: 39020 },
  { file: 'admin-dashboard.jpg', caption: 'Admin Control Center dashboard (concept screenshot)', bytes: 49200 },
  { file: 'admin-projects.jpg', caption: 'Admin Control Center projects (concept screenshot)', bytes: 43374 },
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
    logoUrl: '/images/logo.png',
    thumbnailUrl: '/images/mobile-home.jpg',
    categoryId: p.categoryIds?.[0] ?? '',
    categoryIds: p.categoryIds ?? [],
    technologyIds: p.technologyIds ?? [],
    supportedPlatforms: (p.platforms ?? []).map(asPlatform),
    status: p.status ?? 'draft',
    featured: Boolean(p.featured),
    githubUrl: '',
    documentationUrl: '',
    websiteUrl: '',
    features: (p.features ?? []).join('\n'),
    installationInstructions: p.download?.note ?? '',
    latestVersion: p.version ?? '',
    createdAt: t,
    updatedAt: t,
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
  const media: MediaAsset[] = SEED_SCREENSHOTS.map((s) => ({
    id: `seed-media-${s.file}`,
    fileName: s.file,
    fileType: 'image/jpeg',
    fileSize: s.bytes,
    url: `/images/${s.file}`,
    projectId: 'taj-labs',
    uploadedAt: t,
  }));
  const screenshots: Screenshot[] = SEED_SCREENSHOTS.filter((s) =>
    s.file.startsWith('mobile-'),
  ).map((s, i) => ({
    id: `seed-shot-${s.file}`,
    projectId: 'taj-labs',
    imageUrl: `/images/${s.file}`,
    caption: s.caption,
    sortOrder: i,
  }));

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
      githubUrl: '',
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
    version: 1,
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
