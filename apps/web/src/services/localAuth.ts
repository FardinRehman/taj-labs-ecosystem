/**
 * Local Super Admin authentication (used until Appwrite Auth is configured).
 *
 * First visit to /admin: the owner (fardinrehman63@gmail.com) sets a password.
 * Only a salted SHA-256 hash (WebCrypto) is kept in localStorage — never the
 * password itself, and there is no hardcoded/default password anywhere.
 *
 * Honest limitation: this is a local-only lock for this browser. It protects
 * the admin UI on this device; it is not server-side security. Real account
 * security arrives with Appwrite Authentication (VITE_APPWRITE_* env values),
 * which this module steps aside for automatically once configured.
 */
import { OWNER_EMAIL } from '../data/content';

const ADMIN_KEY = 'taj-labs-super-admin-v1';
const SESSION_KEY = 'taj-labs-admin-session-v1';

interface StoredAdmin {
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

export function hasLocalAdmin(): boolean {
  try {
    return Boolean(localStorage.getItem(ADMIN_KEY));
  } catch {
    return false;
  }
}

export function localAdminEmail(): string {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (raw) return (JSON.parse(raw) as StoredAdmin).email;
  } catch {
    /* ignore */
  }
  return OWNER_EMAIL;
}

async function sha256Hex(input: string): Promise<string> {
  if (!crypto?.subtle) {
    throw new Error(
      'Secure hashing (WebCrypto) is unavailable in this browser context. Open the site over HTTPS or localhost to set up the admin account.',
    );
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(salt: string, password: string): Promise<string> {
  // A few thousand rounds to slow down guessing against a stolen hash.
  let value = `${salt}:${password}`;
  for (let i = 0; i < 4096; i += 1) value = await sha256Hex(value);
  return value;
}

export async function setupLocalAdmin(email: string, password: string): Promise<void> {
  const normalised = email.trim().toLowerCase();
  if (normalised !== OWNER_EMAIL) {
    throw new Error(`The Super Admin account belongs to ${OWNER_EMAIL}. No public registration is available.`);
  }
  if (password.length < 10) throw new Error('Use a password of at least 10 characters.');
  if (hasLocalAdmin()) throw new Error('The Super Admin account is already set up on this browser. Sign in instead.');
  const salt = randomSalt();
  const stored: StoredAdmin = {
    email: normalised,
    salt,
    hash: await hashPassword(salt, password),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(stored));
}

export async function verifyLocalLogin(email: string, password: string): Promise<boolean> {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (!raw) return false;
    const stored = JSON.parse(raw) as StoredAdmin;
    if (email.trim().toLowerCase() !== stored.email) return false;
    return (await hashPassword(stored.salt, password)) === stored.hash;
  } catch {
    return false;
  }
}

export async function changeLocalPassword(current: string, next: string): Promise<void> {
  const raw = localStorage.getItem(ADMIN_KEY);
  if (!raw) throw new Error('No local Super Admin account exists on this browser yet.');
  const stored = JSON.parse(raw) as StoredAdmin;
  if ((await hashPassword(stored.salt, current)) !== stored.hash) {
    throw new Error('Current password is incorrect.');
  }
  if (next.length < 10) throw new Error('Use a password of at least 10 characters.');
  const salt = randomSalt();
  localStorage.setItem(
    ADMIN_KEY,
    JSON.stringify({ ...stored, salt, hash: await hashPassword(salt, next) }),
  );
}

/** Session: localStorage when "remember" is on, otherwise sessionStorage. */
export function startLocalSession(email: string, remember: boolean): void {
  const value = JSON.stringify({ email, at: new Date().toISOString() });
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, value);
  (remember ? sessionStorage : localStorage).removeItem(SESSION_KEY);
}

export function localSessionEmail(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const email = (JSON.parse(raw) as { email?: string }).email ?? null;
    return email && hasLocalAdmin() ? email : null;
  } catch {
    return null;
  }
}

export function endLocalSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
