/**
 * ISOLATED preview content. Off by default; enabled only via the clearly
 * labelled "Preview content" toggle in Settings so the design can be seen
 * populated before the Appwrite backend is connected. Every item is marked
 * sample, has no download links and no metrics, and must never be presented
 * as a real TAJ LABS project.
 */
import type { ContentBundle, Project } from '../types';
import { seedCategories } from './categories';

const base = {
  logoUrl: '', thumbnailUrl: '', githubUrl: '', documentationUrl: '',
  websiteUrl: '', status: 'published' as const, sample: true,
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
  installationInstructions: 'Sample content — installation instructions will come from the published project record.',
};
const projects: Project[] = [
  { ...base, id: 'sample-1', name: 'Sample Android App', slug: 'sample-android-app',
    shortDescription: 'Sample project showing how a published Android application will appear.',
    fullDescription: 'This is preview content only.\n\nWhen a real project is published in the Admin Control Center, its full description, screenshots, features and downloads will appear here automatically.',
    categoryId: 'category-1', technologyIds: ['tech-1', 'tech-2'],
    supportedPlatforms: ['Android'], featured: true, latestVersion: '1.0.0',
    features: 'Liquid-glass interface\nOffline favourites\nRelease notifications' },
  { ...base, id: 'sample-2', name: 'Sample Developer Tool', slug: 'sample-developer-tool',
    shortDescription: 'Sample cross-platform tool card for layout preview.',
    fullDescription: 'Preview content only — not a real project.',
    categoryId: 'category-4', technologyIds: ['tech-2'],
    supportedPlatforms: ['Windows', 'Web'], featured: false, latestVersion: '0.9.0',
    features: 'Fast search\nKeyboard shortcuts' },
  { ...base, id: 'sample-3', name: 'Sample Web Experience', slug: 'sample-web-experience',
    shortDescription: 'Sample web project with a screenshot gallery preview.',
    fullDescription: 'Preview content only — not a real project.',
    categoryId: 'category-3', technologyIds: ['tech-1'],
    supportedPlatforms: ['Web'], featured: false, latestVersion: '2.1.0',
    features: 'Responsive layout\nDark-mode ready design tokens' },
  { ...base, id: 'sample-4', name: 'Sample Utility', slug: 'sample-utility',
    shortDescription: 'Sample utility showing platform-labelled downloads.',
    fullDescription: 'Preview content only — not a real project.',
    categoryId: 'category-5', technologyIds: ['tech-3'],
    supportedPlatforms: ['Android', 'Windows'], featured: false, latestVersion: '1.4.2',
    features: 'Small footprint\nNo account required' },
];
export const previewContent: ContentBundle = {
  projects,
  categories: seedCategories,
  technologies: [
    { id: 'tech-1', name: 'React Native', description: '', icon: '', createdAt: '', updatedAt: '' },
    { id: 'tech-2', name: 'TypeScript', description: '', icon: '', createdAt: '', updatedAt: '' },
    { id: 'tech-3', name: 'Kotlin', description: '', icon: '', createdAt: '', updatedAt: '' },
  ],
  releases: projects.map((p, i) => ({
    id: `sample-release-${i + 1}`, projectId: p.id, version: p.latestVersion,
    releaseTitle: 'Sample release', changelog: 'Sample changelog entry for layout preview.',
    releaseDate: '2026-01-01T00:00:00.000Z', supportedPlatforms: p.supportedPlatforms,
    isLatest: true, published: true, createdAt: base.createdAt, updatedAt: base.updatedAt,
    files: p.supportedPlatforms.map((platform, j) => ({
      id: `sample-file-${i + 1}-${j + 1}`, releaseId: `sample-release-${i + 1}`,
      platform, fileName: platform === 'Android' ? 'sample-app.apk' : platform === 'Windows' ? 'sample-setup.exe' : 'sample-web.zip',
      fileSize: '', fileType: platform === 'Android' ? 'APK' as const : platform === 'Windows' ? 'EXE' as const : 'ZIP' as const,
      downloadUrl: '', checksum: '', downloadSource: 'Sample — no download',
    })),
  })),
  screenshots: projects.flatMap((p) => [1, 2, 3].map((n) => ({
    id: `${p.id}-shot-${n}`, projectId: p.id, imageUrl: '',
    caption: `Sample screenshot ${n}`, sortOrder: n,
  }))),
  announcements: [{
    id: 'sample-announcement', title: 'Sample announcement',
    description: 'Preview content only. Published announcements from the Admin Control Center will appear here.',
    type: 'General', imageUrl: '', relatedProjectId: '',
    publicationDate: '2026-01-01T00:00:00.000Z', status: 'published',
    createdAt: base.createdAt, updatedAt: base.updatedAt,
  }],
};
