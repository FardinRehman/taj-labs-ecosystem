/**
 * Appwrite configuration — environment variables with the live project's
 * PUBLIC values as defaults (endpoint/project/database IDs are not secrets;
 * they ship in every client). Env vars override when set (e.g. in Vercel).
 * Only PUBLIC client configuration belongs here. Never add an Appwrite
 * server API key, R2 secret or GitHub token to any VITE_* variable:
 * those values are shipped to the browser.
 */
const env = import.meta.env;

export interface AppwriteConfig {
  endpoint: string;
  projectId: string;
  databaseId: string;
  collections: {
    projects: string;
    categories: string;
    technologies: string;
    releases: string;
    releaseFiles: string;
    screenshots: string;
    announcements: string;
    feedback: string;
    suggestions: string;
    analytics: string;
    auditLogs: string;
    media: string;
  };
}

export const appwriteConfig: AppwriteConfig = {
  endpoint: env.VITE_APPWRITE_ENDPOINT?.trim() || 'https://sgp.cloud.appwrite.io/v1',
  projectId: env.VITE_APPWRITE_PROJECT_ID?.trim() || '6b2b6a93000121d1eca3',
  databaseId: env.VITE_APPWRITE_DATABASE_ID?.trim() || 'taj_labs',
  collections: {
    projects: env.VITE_APPWRITE_COLLECTION_PROJECTS?.trim() || 'projects',
    categories: env.VITE_APPWRITE_COLLECTION_CATEGORIES?.trim() || 'categories',
    technologies: env.VITE_APPWRITE_COLLECTION_TECHNOLOGIES?.trim() || 'technologies',
    releases: env.VITE_APPWRITE_COLLECTION_RELEASES?.trim() || 'releases',
    releaseFiles: env.VITE_APPWRITE_COLLECTION_RELEASE_FILES?.trim() || 'release_files',
    screenshots: env.VITE_APPWRITE_COLLECTION_SCREENSHOTS?.trim() || 'screenshots',
    announcements: env.VITE_APPWRITE_COLLECTION_ANNOUNCEMENTS?.trim() || 'announcements',
    feedback: env.VITE_APPWRITE_COLLECTION_FEEDBACK?.trim() || 'feedback',
    suggestions: env.VITE_APPWRITE_COLLECTION_SUGGESTIONS?.trim() || 'suggestions',
    analytics: env.VITE_APPWRITE_COLLECTION_ANALYTICS?.trim() || 'analytics_events',
    auditLogs: env.VITE_APPWRITE_COLLECTION_AUDIT_LOGS?.trim() || 'audit_logs',
    media: env.VITE_APPWRITE_COLLECTION_MEDIA?.trim() || 'media',
  },
};

/** True only when the minimum public config needed for live mode exists. */
export const isAppwriteConfigured = Boolean(
  appwriteConfig.projectId && appwriteConfig.databaseId,
);

export const integrationStatus = {
  appwrite: isAppwriteConfigured,
  r2PublicDelivery: Boolean(env.VITE_R2_PUBLIC_BASE_URL?.trim()),
  github: Boolean(env.VITE_GITHUB_ORG_URL?.trim()),
};
