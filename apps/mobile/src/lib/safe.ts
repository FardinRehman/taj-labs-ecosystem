/**
 * Crash-safe wrappers for navigation, external links and press handlers.
 *
 * A synchronous throw inside a press handler (bad route, malformed URL,
 * navigation state not ready yet) is NOT caught by React error boundaries
 * and can terminate a release build. These helpers contain that failure:
 * the tap simply does nothing (or shows a message) and the app stays open.
 */
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Alert } from 'react-native';

/** Run a press handler, containing any synchronous throw. */
export function safePress(handler?: (() => void) | null): (() => void) | undefined {
  if (!handler) return undefined;
  return () => {
    try { handler(); } catch (e) { console.warn('[TAJ LABS] press handler failed', e); }
  };
}

export function safePush(href: string): void {
  try { router.push(href as never); } catch (e) { console.warn('[TAJ LABS] navigation failed', href, e); }
}

export function safeReplace(href: string): void {
  try { router.replace(href as never); } catch (e) { console.warn('[TAJ LABS] navigation failed', href, e); }
}

/** Back if there is history, otherwise land on Home instead of erroring. */
export function safeBack(): void {
  try {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)' as never);
  } catch {
    try { router.replace('/(tabs)' as never); } catch { /* stay put */ }
  }
}

export const projectHref = (id: unknown): string =>
  `/project/${encodeURIComponent(typeof id === 'string' && id ? id : 'unknown')}`;

/**
 * Open an external URL only when it has a real, safe scheme. Admin-entered
 * links may be missing "https://" or be plain text — those used to reject
 * unhandled (and on some devices close the app); now they show a message.
 */
export function openExternalUrl(rawUrl: unknown): void {
  const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!/^(https?:\/\/|mailto:|tel:)/i.test(url)) {
    Alert.alert('Link not available', 'This link has not been published in a usable form yet.');
    return;
  }
  Linking.openURL(url).catch(() => {
    Alert.alert('Could not open link', url);
  });
}

/** True only for image URIs React Native can actually load. */
export const isLoadableImageUri = (uri: unknown): uri is string =>
  typeof uri === 'string' && /^(https?:\/\/|data:image\/|file:\/\/|content:\/\/)/i.test(uri.trim());
