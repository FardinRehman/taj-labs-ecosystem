import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Compass, Download, Heart, Home, UserRound } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../../theme/tokens';

const icons: Record<string, typeof Home> = {
  index: Home, explore: Compass, downloads: Download, favorites: Heart, profile: UserRound,
};
const labels: Record<string, string> = {
  index: 'Home', explore: 'Explore', downloads: 'Downloads', favorites: 'Favorites', profile: 'Profile',
};

function FloatingTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <BlurView intensity={42} tint="light" style={styles.bar}>
        {state.routes.map((route: any, i: number) => {
          const focused = state.index === i;
          const Icon = icons[route.name] ?? Home;
          return (
            <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: focused }}
              accessibilityLabel={labels[route.name]}
              onPress={() => { if (!focused) navigation.navigate(route.name); }}
              style={[styles.item, focused && styles.itemActive]}>
              <Icon size={21} color={focused ? '#fff' : colors.textSecondary} />
              <Text style={[styles.label, focused && { color: '#fff' }]}>{labels[route.name]}</Text>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="downloads" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  bar: {
    flexDirection: 'row', borderRadius: radius.xl, padding: 7, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.78)', borderWidth: 1,
    borderColor: colors.glassBorder, ...shadow,
  },
  item: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.lg, gap: 2 },
  itemActive: { backgroundColor: colors.violet },
  label: { fontSize: 10, fontWeight: '700', color: colors.textSecondary },
});
