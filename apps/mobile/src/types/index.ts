/** Shared TAJ LABS contracts — mirror the Admin Control Center exactly.
 * Only status "published" content is ever shown publicly. */
export type Platform = 'Android' | 'Windows' | 'Web' | 'Other';
export type PublishStatus = 'draft' | 'published' | 'archived';
export interface Project {
  id: string; name: string; slug: string; shortDescription: string;
  fullDescription: string; logoUrl: string; thumbnailUrl: string;
  categoryId: string; technologyIds: string[]; supportedPlatforms: Platform[];
  status: PublishStatus; featured: boolean; githubUrl: string;
  documentationUrl: string; websiteUrl: string; features: string;
  installationInstructions: string; latestVersion: string;
  createdAt: string; updatedAt: string; sample?: boolean;
}
export interface Category { id: string; name: string; description: string; icon: string; visible: boolean; createdAt: string; updatedAt: string; }
export interface Technology { id: string; name: string; description: string; icon: string; createdAt: string; updatedAt: string; }
export type ReleaseFileType = 'APK' | 'AAB' | 'EXE' | 'MSI' | 'ZIP' | 'Other';
export interface ReleaseFile {
  id: string; releaseId: string; platform: Platform; fileName: string;
  fileSize: string; fileType: ReleaseFileType; downloadUrl: string;
  checksum: string; downloadSource: string;
}
export interface Release {
  id: string; projectId: string; version: string; releaseTitle: string;
  changelog: string; releaseDate: string; supportedPlatforms: Platform[];
  isLatest: boolean; published: boolean; files: ReleaseFile[];
  createdAt: string; updatedAt: string;
}
export interface Screenshot { id: string; projectId: string; imageUrl: string; caption: string; sortOrder: number; }
export type AnnouncementType = 'General' | 'New Release' | 'Update' | 'Maintenance' | 'Important Notice';
export interface Announcement {
  id: string; title: string; description: string; type: AnnouncementType;
  imageUrl: string; relatedProjectId: string; publicationDate: string;
  status: PublishStatus; createdAt: string; updatedAt: string;
}
export type FeedbackCategory = 'General Feedback' | 'Bug Report' | 'Feature Request' | 'Other';
export interface FeedbackSubmission { name: string; email: string; category: FeedbackCategory; message: string; }
export interface SuggestionSubmission { title: string; description: string; name: string; email: string; }
export interface ContentBundle {
  projects: Project[]; categories: Category[]; technologies: Technology[];
  releases: Release[]; screenshots: Screenshot[]; announcements: Announcement[];
}
export interface Collection { id: string; name: string; projectIds: string[]; createdAt: string; }
export type DownloadStatus = 'queued' | 'downloading' | 'completed' | 'failed';
export interface DownloadRecord {
  id: string; projectId: string; projectName: string; fileId: string;
  fileName: string; platform: Platform; fileType: ReleaseFileType;
  downloadUrl: string; localUri: string; status: DownloadStatus;
  progress: number; error: string; createdAt: string;
}
export interface Preferences {
  notifications: boolean; previewContent: boolean;
  /** Appearance: follow system, or forced light/dark. */
  theme?: 'system' | 'light' | 'dark';
}
