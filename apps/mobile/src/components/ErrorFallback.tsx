/**
 * Branded recovery screen + boundaries.
 *
 * Used three ways (Expo Router SDK 58 pattern, verified against the
 * installed expo-router 58.1.1 types):
 *  1. `export { ErrorFallback as ErrorBoundary }` from route layouts —
 *     Expo Router wraps the route in a boundary and passes { error, retry }.
 *  2. `unstable_screenErrorBoundary` on the Stack/Tabs navigators, so one
 *     crashing screen keeps the navigator (and tab bar) alive.
 *  3. <AppErrorBoundary> class boundary around the providers in the root
 *     layout, for failures above the navigator.
 *
 * This component is deliberately self-contained: no store/theme context
 * (those may be what failed), no BlurView/native extras — just the
 * official TL logo, system colour scheme and the design tokens.
 */
import { router, type ErrorBoundaryProps } from 'expo-router';
import React from 'react';
import {
  Image, Pressable, StyleSheet, Text, View, useColorScheme,
} from 'react-native';
import { darkColors, lightColors, radius, spacing } from '../theme/tokens';

export function ErrorFallback({ error, retry }: Partial<ErrorBoundaryProps>) {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? darkColors : lightColors;
  const message = error?.message ? String(error.message).slice(0, 180) : '';

  const tryAgain = () => {
    try { void retry?.()?.catch(() => undefined); } catch { /* stay on fallback */ }
  };
  const goHome = () => {
    try {
      router.replace('/(tabs)' as never);
      // Clear the boundary state too, in case Home is the route that threw
      // and the replace lands back on this same boundary.
      try { void retry?.()?.catch(() => undefined); } catch { /* ignore */ }
    } catch {
      tryAgain();
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.card, {
        backgroundColor: colors.glass, borderColor: colors.glassBorder,
      }]}>
        <View style={styles.logoChip}>
          <Image
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            source={require('../../assets/logo-mark.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="TAJ LABS logo"
          />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Something went wrong</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          This screen hit a problem, but TAJ LABS is still running.
          Try again, or head back home — your favorites, collections and
          downloads are saved on this device.
        </Text>
        {message ? (
          <Text style={[styles.detail, { color: colors.textSecondary }]} numberOfLines={3}>
            {message}
          </Text>
        ) : null}
        <Pressable onPress={goHome} accessibilityRole="button"
          style={({ pressed }) => [styles.primary, { backgroundColor: colors.violet, opacity: pressed ? 0.85 : 1 }]}>
          <Text style={styles.primaryText}>Go home</Text>
        </Pressable>
        <Pressable onPress={tryAgain} accessibilityRole="button"
          style={({ pressed }) => [styles.secondary, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[styles.secondaryText, { color: colors.violet }]}>Try again</Text>
        </Pressable>
        <Text style={[styles.footer, { color: colors.textSecondary }]}>
          TAJ LABS — Your Projects. One Ecosystem.
        </Text>
      </View>
    </View>
  );
}

/** Class boundary for failures above the navigator (providers, theme). */
export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.warn('[TAJ LABS] caught render error', error);
  }

  private reset = async (): Promise<void> => {
    this.setState({ error: null });
  };

  render(): React.ReactNode {
    if (this.state.error) {
      return <ErrorFallback error={this.state.error} retry={this.reset} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: {
    width: '100%', maxWidth: 420, borderWidth: 1, borderRadius: radius.xl,
    padding: spacing.xl, alignItems: 'center', gap: spacing.md,
  },
  logoChip: {
    backgroundColor: 'rgba(255,255,255,0.97)', borderRadius: 22, padding: 6,
  },
  logo: { width: 72, height: 72 },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  detail: { fontSize: 12, lineHeight: 17, textAlign: 'center' },
  primary: {
    alignSelf: 'stretch', height: 52, borderRadius: radius.pill,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm,
  },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  secondary: {
    alignSelf: 'stretch', height: 48, borderRadius: radius.pill, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  secondaryText: { fontWeight: '700', fontSize: 15 },
  footer: { fontSize: 12, textAlign: 'center', marginTop: spacing.xs },
});
