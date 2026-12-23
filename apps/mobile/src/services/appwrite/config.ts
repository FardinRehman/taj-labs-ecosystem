/** Public Appwrite configuration: EXPO_PUBLIC_ env vars with the live
 * project's public values as defaults (not secrets). A server API key must
 * never ship in the mobile app. */
const env = (key: string, fallback = '') => (process.env[key] ?? fallback).trim();
export const appwriteConfig = {
  endpoint: env('EXPO_PUBLIC_APPWRITE_ENDPOINT', 'https://sgp.cloud.appwrite.io/v1').replace(/\/$/, ''),
  projectId: env('EXPO_PUBLIC_APPWRITE_PROJECT_ID', '6b2b6a93000121d1eca3'),
  databaseId: env('EXPO_PUBLIC_APPWRITE_DATABASE_ID', 'taj_labs'),
  collections: {
    projects: env('EXPO_PUBLIC_APPWRITE_PROJECTS_COLLECTION', 'projects'),
    categories: env('EXPO_PUBLIC_APPWRITE_CATEGORIES_COLLECTION', 'categories'),
    technologies: env('EXPO_PUBLIC_APPWRITE_TECHNOLOGIES_COLLECTION', 'technologies'),
    releases: env('EXPO_PUBLIC_APPWRITE_RELEASES_COLLECTION', 'releases'),
    releaseFiles: env('EXPO_PUBLIC_APPWRITE_RELEASE_FILES_COLLECTION', 'release_files'),
    screenshots: env('EXPO_PUBLIC_APPWRITE_SCREENSHOTS_COLLECTION', 'screenshots'),
    announcements: env('EXPO_PUBLIC_APPWRITE_ANNOUNCEMENTS_COLLECTION', 'announcements'),
    feedback: env('EXPO_PUBLIC_APPWRITE_FEEDBACK_COLLECTION', 'feedback'),
    suggestions: env('EXPO_PUBLIC_APPWRITE_SUGGESTIONS_COLLECTION', 'suggestions'),
  },
};
export const isAppwriteConfigured = Boolean(appwriteConfig.projectId && appwriteConfig.databaseId);
