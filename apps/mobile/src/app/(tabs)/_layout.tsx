import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Compass, Download, Heart, Home, UserRound } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorFallback } from '../../components/ErrorFallback';
import { radius, shadow, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { useStore } from '../../store/AppStore';

export { ErrorFallback as ErrorBoundary };

const icons: Record<string, typeof Home> = {
  index: Home, explore: Compass, downloads: Download, favorites: Heart, profile: UserRound,
};
const labels: Record<string, string> = {
  index: 'Home', explore: 'Explore', downloads: 'Downloads', favorites: 'Favorites', profile: 'Profile',
};

/**
 * Floating glass tab bar.
 *
 * IMPORTANT: the wrapper must stay in normal layout flow (no
 * position:'absolute'). React Navigation renders the custom tabBar inside a
 * container at the bottom of the screen; if the bar is absolutely positioned
 * that container collapses to zero height and, on Android, touches landing
 * outside the collapsed parent's bounds are never delivered to the buttons —
 * the bar renders but does not respond to taps. Normal flow keeps the
 * container exactly the bar's size, so every Pressable is tappable.
 */
function FloatingTabBar({ state, navigation }: any) {
  const { colors, type, scheme } = useTheme();
  const { refresh } = useStore();
  const styles = makeStyles(colors, type);
  const insets = useSafeAreaInsets();
  const routes = Array.isArray(state?.routes) ? state.routes : [];
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {/* Decorative matte-glass layer only — never intercepts touches. */}
        <BlurView
          pointerEvents="none"
          intensity={55}
          tint={scheme === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        {routes.map((route: any, i: number) => {
          const focused = state.index === i;
          const Icon = icons[route?.name] ?? Home;
          const label = labels[route?.name] ?? 'Home';
          return (
            <Pressable
              key={route?.key ?? `tab-${i}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              android_ripple={{ color: colors.lavender, borderless: false }}
              onPress={() => {
                if (!route?.name) return;
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (event.defaultPrevented) return;
                if (focused) { void refresh(true); return; }
                navigation.navigate(route.name);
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
  const { colors, type } = useTheme();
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
  // Normal flow on purpose — see FloatingTabBar note. Transparent so the
  // scene background shows around the floating bar.
  wrap: { paddingHorizontal: 14, paddingTop: 6, backgroundColor: colors.background },
  bar: {
    flexDirection: 'row', borderRadius: radius.xl, padding: 6, overflow: 'hidden',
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
