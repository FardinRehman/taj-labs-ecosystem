import { Account, Client, Databases } from 'appwrite';
import { appwriteConfig, isAppwriteConfigured } from './config';

let client: Client | null = null;
let account: Account | null = null;
let databases: Databases | null = null;

/**
 * Lazily-created Appwrite client. Throws a clear configuration error when
 * the public env config is absent, so the UI can show a
 * "configuration required" state instead of pretending to be connected.
 */
export function getAppwrite() {
  if (!isAppwriteConfigured) {
    throw new Error(
      'Appwrite is not configured. Set VITE_APPWRITE_PROJECT_ID and VITE_APPWRITE_DATABASE_ID (see .env.example).',
    );
  }
  if (!client) {
    client = new Client()
      .setEndpoint(appwriteConfig.endpoint)
      .setProject(appwriteConfig.projectId);
    account = new Account(client);
    databases = new Databases(client);
  }
  return { client, account: account as Account, databases: databases as Databases };
}
