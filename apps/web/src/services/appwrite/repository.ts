import { ID, Query } from 'appwrite';
import { appwriteConfig } from './config';
import { getAppwrite } from './client';

/**
 * Generic typed repository over Appwrite Databases (TablesDB).
 * Used once live configuration is supplied; until then the app runs on the
 * clearly-labelled local preview store (src/hooks/useAdminStore.tsx) and
 * never claims a live connection it does not have.
 *
 * Note: release "files" are stored in their own release_files collection
 * in Appwrite and joined client-side; the local store keeps them embedded
 * on the release record for simplicity. The mapping functions for that
 * join belong here when live sync is switched on.
 */
export type CollectionKey = keyof typeof appwriteConfig.collections;

export interface AppwriteDoc {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  [key: string]: unknown;
}

export async function listDocuments(
  collection: CollectionKey,
  queries: string[] = [Query.limit(200), Query.orderDesc('$createdAt')],
): Promise<AppwriteDoc[]> {
  const { databases } = getAppwrite();
  const res = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.collections[collection],
    queries,
  );
  return res.documents as unknown as AppwriteDoc[];
}

export async function createDocument(
  collection: CollectionKey,
  data: Record<string, unknown>,
): Promise<AppwriteDoc> {
  const { databases } = getAppwrite();
  const doc = await databases.createDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections[collection],
    ID.unique(),
    data,
  );
  return doc as unknown as AppwriteDoc;
}

export async function updateDocument(
  collection: CollectionKey,
  id: string,
  data: Record<string, unknown>,
): Promise<AppwriteDoc> {
  const { databases } = getAppwrite();
  const doc = await databases.updateDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections[collection],
    id,
    data,
  );
  return doc as unknown as AppwriteDoc;
}

export async function deleteDocument(collection: CollectionKey, id: string): Promise<void> {
  const { databases } = getAppwrite();
  await databases.deleteDocument(
    appwriteConfig.databaseId,
    appwriteConfig.collections[collection],
    id,
  );
}
