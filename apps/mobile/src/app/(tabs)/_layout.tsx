import { router, Tabs } from 'expo-router';
import { Compass, Download, Heart, Home, UserRound } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ErrorFallback } from '../../components/ErrorFallback';
import { radius, shadow, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export { ErrorFallback as ErrorBoundary };

const icons: Record<string, typeof Home> = {
  index: Home, explore: Compass, downloads: Download, favorites: Heart, profile: UserRound,
};
const labels: Record<string, string> = {
  index: 'Home', explore: 'Explore', downloads: 'Downloads', favorites: 'Favorites', profile: 'Profile',
};
const hrefs: Record<string, string> = {
  index: '/(tabs)', explore: '/(tabs)/explore', downloads: '/(tabs)/downloads',
  favorites: '/(tabs)/favorites', profile: '/(tabs)/profile',
};

/**
 * Minimal floating tab bar — deliberately boring, taps must never crash.
 *
 * ROOT CAUSE of the v1.0.4 crash: this Expo Router version calls a custom
 * tabBar with { state, descriptors, emitter, navigateToTab, insets } — there
 * is NO `navigation` prop. The old bar called navigation.emit(...) on every
 * tap, which threw a TypeError outside React render (error boundaries can't
 * catch event-handler throws), so the app closed on any tab tap.
 *
 * Rules kept from earlier iterations:
 * - Wrapper stays in normal layout flow (absolute positioning collapses the
 *   container to zero height and Android never delivers the touches).
 * - No BlurView/ripple/emit/refresh-on-tap extras. Plain Pressables calling
 *   navigateToTab(route.key), with an expo-router fallback, all try/caught.
 */
function FloatingTabBar({ state, navigateToTab, insets }: any) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const routes = Array.isArray(state?.routes) ? state.routes : [];
  const bottomPad = Math.max(Number(insets?.bottom) || 0, 10);
  return (
    <View style={[styles.wrap, { paddingBottom: bottomPad }]}>
      <View style={styles.bar}>
        {routes.map((route: any, i: number) => {
          const focused = state?.index === i;
          const Icon = icons[route?.name] ?? Home;
          const label = labels[route?.name] ?? 'Home';
          return (
            <Pressable
              key={route?.key ?? `tab-${i}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={() => {
                try {
                  if (typeof navigateToTab === 'function' && route?.key) {
                    navigateToTab(route.key);
                    return;
                  }
                  throw new Error('navigateToTab unavailable');
                } catch {
                  try {
                    const href = hrefs[route?.name];
                    if (href) router.navigate(href as never);
                  } catch { /* never crash on a tab tap */ }
                }
              }}
              style={({ pressed }) => [
                styles.item,
                focused && styles.itemActive,
                pressed && !focused && styles.itemPressed,
              ]}>
              <Icon size={21} color={focused ? '#fff' : colors.textSecondary} />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[styles.label, focused && { color: '#fff' }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />}
      unstable_screenErrorBoundary={ErrorFallback}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="downloads" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  wrap: { paddingHorizontal: 14, paddingTop: 6, backgroundColor: colors.background },
  bar: {
    flexDirection: 'row', borderRadius: radius.xl, padding: 6,
    backgroundColor: colors.glass, borderWidth: 1,
    borderColor: colors.glassBorder, ...shadow,
  },
  item: {
    flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 7, paddingHorizontal: 2, borderRadius: radius.lg, gap: 2,
  },
  itemActive: { backgroundColor: colors.violet },
  itemPressed: { backgroundColor: colors.lavender },
  label: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, textAlign: 'center' },
});
