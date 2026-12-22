import { getAppwrite } from './client';

/**
 * Authentication via Appwrite Authentication.
 *
 * There is deliberately NO public registration anywhere in this app:
 * administrator accounts are created by the project owner in the Appwrite
 * console (or a protected bootstrap process), never from this frontend.
 * Authorization must additionally be enforced by Appwrite collection /
 * document permissions on the backend — hiding UI is not security.
 * Recommended: give admin users the Appwrite label "admin" (or
 * "super-admin") and write collection permissions against that label.
 */

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  labels: string[];
}

const ADMIN_LABELS = ['admin', 'super-admin'];

export function isAuthorizedAdmin(user: AdminUser): boolean {
  return user.labels.some((l) => ADMIN_LABELS.includes(l));
}

export async function login(email: string, password: string): Promise<AdminUser> {
  const { account } = getAppwrite();
  await account.createEmailPasswordSession(email, password);
  const me = await account.get();
  const user: AdminUser = {
    id: me.$id,
    name: me.name,
    email: me.email,
    labels: me.labels ?? [],
  };
  if (!isAuthorizedAdmin(user)) {
    await account.deleteSession('current').catch(() => undefined);
    throw new Error(
      'This account is not authorised as a TAJ LABS administrator. Ask the project owner to add the "admin" label in Appwrite.',
    );
  }
  return user;
}

export async function restoreSession(): Promise<AdminUser | null> {
  try {
    const { account } = getAppwrite();
    const me = await account.get();
    const user: AdminUser = {
      id: me.$id,
      name: me.name,
      email: me.email,
      labels: me.labels ?? [],
    };
    return isAuthorizedAdmin(user) ? user : null;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  const { account } = getAppwrite();
  await account.deleteSession('current');
}

export async function requestPasswordRecovery(email: string): Promise<void> {
  const { account } = getAppwrite();
  // The recovery URL must be an allow-listed platform URL in Appwrite.
  await account.createRecovery(email, `${window.location.origin}/reset-password`);
}

/** Requires the current password; Appwrite emails a verification to the new address. */
export async function changeEmail(newEmail: string, currentPassword: string): Promise<void> {
  const { account } = getAppwrite();
  await account.updateEmail(newEmail, currentPassword);
}

export async function changePassword(
  newPassword: string,
  currentPassword: string,
): Promise<void> {
  const { account } = getAppwrite();
  await account.updatePassword(newPassword, currentPassword);
}
