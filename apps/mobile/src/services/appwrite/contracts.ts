/** Appwrite schema contract — identical to the Admin Control Center.
 * Inspect and reuse the existing TAJ LABS schema before creating anything;
 * never create duplicate tables or run destructive migrations unapproved.
 * Public clients read published content only; feedback/suggestions are
 * public-create only; all writes beyond that are admin-only, enforced by
 * backend permissions, not by this app. */
export const SCHEMA_CONTRACT = {
  projects: ['name','slug','shortDescription','fullDescription','logoUrl','thumbnailUrl','categoryId','technologyIds[]','supportedPlatforms[]','status (draft|published|archived)','featured','githubUrl','documentationUrl','websiteUrl','features','installationInstructions','latestVersion'],
  categories: ['name','description','icon','visible'],
  technologies: ['name','description','icon'],
  releases: ['projectId','version','releaseTitle','changelog','releaseDate','supportedPlatforms[]','isLatest','published'],
  release_files: ['releaseId','platform','fileName','fileSize','fileType','downloadUrl','checksum','downloadSource'],
  screenshots: ['projectId','imageUrl','caption','sortOrder'],
  announcements: ['title','description','type','imageUrl','relatedProjectId','publicationDate','status (draft|published|archived)'],
  feedback: ['name','email','category','message','status','internalNotes'],
  suggestions: ['title','description','name','email','status'],
} as const;
