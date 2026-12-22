/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APPWRITE_ENDPOINT?: string;
  readonly VITE_APPWRITE_PROJECT_ID?: string;
  readonly VITE_APPWRITE_DATABASE_ID?: string;
  readonly VITE_APPWRITE_COLLECTION_PROJECTS?: string;
  readonly VITE_APPWRITE_COLLECTION_CATEGORIES?: string;
  readonly VITE_APPWRITE_COLLECTION_TECHNOLOGIES?: string;
  readonly VITE_APPWRITE_COLLECTION_RELEASES?: string;
  readonly VITE_APPWRITE_COLLECTION_RELEASE_FILES?: string;
  readonly VITE_APPWRITE_COLLECTION_SCREENSHOTS?: string;
  readonly VITE_APPWRITE_COLLECTION_ANNOUNCEMENTS?: string;
  readonly VITE_APPWRITE_COLLECTION_FEEDBACK?: string;
  readonly VITE_APPWRITE_COLLECTION_SUGGESTIONS?: string;
  readonly VITE_APPWRITE_COLLECTION_ANALYTICS?: string;
  readonly VITE_APPWRITE_COLLECTION_AUDIT_LOGS?: string;
  readonly VITE_APPWRITE_COLLECTION_MEDIA?: string;
  readonly VITE_R2_PUBLIC_BASE_URL?: string;
  readonly VITE_PUBLIC_WEBSITE_URL?: string;
  readonly VITE_GITHUB_ORG_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
