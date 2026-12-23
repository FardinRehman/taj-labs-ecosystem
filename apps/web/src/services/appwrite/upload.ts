import { ID, Permission, Role, Storage } from 'appwrite';
import { getAppwrite } from './client';

/** Appwrite Storage bucket for admin-uploaded project/announcement images.
 * Bucket "media": read("any") + create/update/delete label:admin, file
 * security on — so each uploaded file also gets read("any") explicitly. */
export const MEDIA_BUCKET_ID = 'media';

const MAX_BYTES = 50 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

/**
 * Upload an image chosen on the admin's device and return its public view
 * URL (stored in logoUrl / thumbnailUrl / imageUrl so app + website show it).
 * Throws with a human-readable message on validation or upload failure.
 */
export async function uploadAdminImage(file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) {
    throw new Error('Please choose a JPG, PNG, WebP, GIF or SVG image.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('That image is larger than 50 MB. Please choose a smaller one.');
  }
  const { client } = getAppwrite();
  const storage = new Storage(client);
  const created = await storage.createFile(MEDIA_BUCKET_ID, ID.unique(), file, [
    Permission.read(Role.any()),
  ]);
  return storage.getFileView(MEDIA_BUCKET_ID, created.$id);
}
