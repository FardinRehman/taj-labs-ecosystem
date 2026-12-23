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

function FloatingTabBar({ state, navigation }: any) {
  const { colors, type, scheme } = useTheme();
  const { refresh } = useStore();
  const styles = makeStyles(colors, type);
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <BlurView intensity={55} tint={scheme === 'dark' ? 'dark' : 'light'} style={styles.bar}>
        {(Array.isArray(state?.routes) ? state.routes : []).map((route: any, i: number) => {
          const focused = state.index === i;
          const Icon = icons[route?.name] ?? Home;
          const label = labels[route?.name] ?? 'Home';
          return (
            <Pressable key={route?.key ?? `tab-${i}`} accessibilityRole="tab" accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={() => {
                if (!route?.name) return;
                if (focused) { void refresh(true); return; }
                try { navigation.navigate(route.name); } catch { /* stay on current tab */ }
              }}
              style={[styles.item, focused && styles.itemActive]}>
              <Icon size={21} color={focused ? '#fff' : colors.textSecondary} />
              <Text style={[styles.label, focused && { color: '#fff' }]}>{label}</Text>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

export default function TabsLayout() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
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
  wrap: { position: 'absolute', left: 16, right: 16 },
  bar: {
    flexDirection: 'row', borderRadius: radius.xl, padding: 7, overflow: 'hidden',
    backgroundColor: colors.glass, borderWidth: 1,
    borderColor: colors.glassBorder, ...shadow,
  },
  item: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.lg, gap: 2 },
  itemActive: { backgroundColor: colors.violet },
  label: { fontSize: 10, fontWeight: '700', color: colors.textSecondary },
});
