/**
 * Appwrite TablesDB schema contract (documentation in code).
 *
 * IMPORTANT: before creating any of these tables/collections in the live
 * project, inspect the existing TAJ LABS Appwrite schema and reuse the
 * existing entities, attributes and identifiers. Do not create duplicates
 * and do not run destructive migrations without the owner's approval.
 * Attribute names below match src/types/index.ts exactly so the Android
 * app, website and this dashboard share one data contract.
 *
 * Permissions guidance (enforce on the backend, not just in the UI):
 * - projects / releases / announcements: public READ only for documents
 *   where status = "published" (use document-level permissions set at
 *   publish time, or a server function); create/update/delete: label:admin.
 * - categories / technologies / screenshots / release_files: public read
 *   for published content; write: label:admin.
 * - feedback / suggestions: public CREATE only; read/update: label:admin.
 * - analytics_events: public CREATE only; read: label:admin.
 * - audit_logs / media: label:admin only.
 */
export const SCHEMA_CONTRACT = {
  projects: [
    'name', 'slug', 'shortDescription', 'fullDescription', 'logoUrl',
    'thumbnailUrl', 'categoryId', 'technologyIds[]', 'supportedPlatforms[]',
    'status (draft|published|archived)', 'featured', 'githubUrl',
    'documentationUrl', 'websiteUrl', 'features', 'installationInstructions',
    'latestVersion',
  ],
  categories: ['name', 'description', 'icon', 'visible'],
  technologies: ['name', 'description', 'icon'],
  releases: [
    'projectId', 'version', 'releaseTitle', 'changelog', 'releaseDate',
    'supportedPlatforms[]', 'isLatest', 'published',
  ],
  release_files: [
    'releaseId', 'platform', 'fileName', 'fileSize', 'fileType',
    'downloadUrl', 'checksum', 'downloadSource',
  ],
  screenshots: ['projectId', 'imageUrl', 'caption', 'sortOrder'],
  announcements: [
    'title', 'description', 'type', 'imageUrl', 'relatedProjectId',
    'publicationDate', 'status (draft|published|archived)',
  ],
  feedback: ['name', 'email', 'category', 'message', 'status', 'internalNotes'],
  suggestions: ['title', 'description', 'name', 'email', 'status'],
  analytics_events: ['type', 'projectId', 'releaseId', 'platform'],
  audit_logs: ['action', 'actor', 'recordLabel', 'metadata'],
  media: ['fileName', 'fileType', 'fileSize', 'url', 'projectId'],
} as const;
