/**
 * Shared TAJ LABS data contracts.
 * These mirror the Appwrite TablesDB entities shared by the Android app,
 * the public website and this Admin Control Center (one source of truth).
 * Only records with status "published" are ever public; drafts, archived
 * records and all admin-only entities stay private.
 */

export type Platform = 'Android' | 'Windows' | 'Web' | 'Other';
export type PublishStatus = 'draft' | 'published' | 'archived';

export interface Project {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  logoUrl: string;
  thumbnailUrl: string;
  categoryId: string;
  /** All categories from the shared content model; categoryId is the primary. */
  categoryIds?: string[];
  technologyIds: string[];
  supportedPlatforms: Platform[];
  status: PublishStatus;
  featured: boolean;
  githubUrl: string;
  documentationUrl: string;
  websiteUrl: string;
  features: string;
  installationInstructions: string;
  latestVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Technology {
  id: string;
  name: string;
  description: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export type ReleaseFileType = 'APK' | 'AAB' | 'EXE' | 'MSI' | 'ZIP' | 'Other';

export interface ReleaseFile {
  id: string;
  releaseId: string;
  platform: Platform;
  fileName: string;
  fileSize: string;
  fileType: ReleaseFileType;
  downloadUrl: string;
  checksum: string;
  downloadSource: string;
}

export interface Release {
  id: string;
  projectId: string;
  version: string;
  releaseTitle: string;
  changelog: string;
  releaseDate: string;
  supportedPlatforms: Platform[];
  isLatest: boolean;
  published: boolean;
  files: ReleaseFile[];
  createdAt: string;
  updatedAt: string;
}

export interface Screenshot {
  id: string;
  projectId: string;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export type AnnouncementType =
  | 'General'
  | 'New Release'
  | 'Update'
  | 'Maintenance'
  | 'Important Notice';

export interface Announcement {
  id: string;
  title: string;
  description: string;
  type: AnnouncementType;
  imageUrl: string;
  relatedProjectId: string;
  publicationDate: string;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export type FeedbackCategory = 'General Feedback' | 'Bug Report' | 'Feature Request' | 'Other';
export type FeedbackStatus = 'New' | 'Under Review' | 'In Progress' | 'Resolved' | 'Rejected';

export interface Feedback {
  id: string;
  name: string;
  email: string;
  category: FeedbackCategory;
  message: string;
  status: FeedbackStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export type SuggestionStatus = 'New' | 'Under Consideration' | 'Approved' | 'Rejected';

export interface Suggestion {
  id: string;
  title: string;
  description: string;
  name: string;
  email: string;
  status: SuggestionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  /** Local preview data URL in preview mode; public R2 URL once live. */
  url: string;
  projectId: string;
  uploadedAt: string;
}

/** Real recorded events only — clicks are never counted as downloads. */
export interface AnalyticsEvent {
  id: string;
  type: 'project_view' | 'download_click' | 'download_completed';
  projectId: string;
  releaseId: string;
  platform: Platform | '';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actor: string;
  recordLabel: string;
  metadata: string;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  section: SectionId;
  read: boolean;
  createdAt: string;
}

export interface PlatformSettings {
  platformName: string;
  tagline: string;
  websiteUrl: string;
  githubUrl: string;
  contactEmail: string;
  privacyPolicyUrl: string;
  termsUrl: string;
}

export type SectionId =
  | 'dashboard'
  | 'projects'
  | 'releases'
  | 'media'
  | 'categories'
  | 'technologies'
  | 'announcements'
  | 'feedback'
  | 'suggestions'
  | 'analytics'
  | 'audit'
  | 'settings';

export interface AdminState {
  projects: Project[];
  categories: Category[];
  technologies: Technology[];
  releases: Release[];
  screenshots: Screenshot[];
  announcements: Announcement[];
  feedback: Feedback[];
  suggestions: Suggestion[];
  media: MediaAsset[];
  analyticsEvents: AnalyticsEvent[];
  auditLogs: AuditLogEntry[];
  notifications: AdminNotification[];
  settings: PlatformSettings;
}
