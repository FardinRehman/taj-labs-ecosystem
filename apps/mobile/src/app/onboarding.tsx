import { router } from 'expo-router';
import { Compass, Layers, Sparkles } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  Dimensions, FlatList, Pressable, StyleSheet, Text, View,
  type NativeScrollEvent, type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard, Logo, PrimaryButton, WaveBackground } from '../components/ui';
import { useStore } from '../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

const pages = [
  { icon: Compass, title: 'Discover Innovation', body: 'Explore software projects, tools and digital experiences developed under Taj Labs.' },
  { icon: Layers, title: 'Everything in One Place', body: 'Discover project features, documentation, screenshots and technologies.' },
  { icon: Sparkles, title: 'Stay Updated', body: 'Follow releases, explore updates and download the latest versions.' },
];
const { width } = Dimensions.get('window');

export default function Onboarding() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { completeOnboarding } = useStore();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);
  const list = useRef<FlatList>(null);
  const finish = () => { completeOnboarding(); router.replace('/(tabs)'); };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  return (
    <View style={{ flex: 1, paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.lg }}>
      <WaveBackground />
      <View style={styles.topRow}>
        <Logo size={40} />
        <Pressable onPress={finish} hitSlop={12}><Text style={styles.skip}>Skip</Text></Pressable>
      </View>
      <FlatList ref={list} data={pages} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        keyExtractor={(p) => p.title} onMomentumScrollEnd={onScroll}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: spacing.lg, justifyContent: 'center' }}>
            <GlassCard style={styles.card}>
              <View style={styles.iconWrap}><item.icon size={44} color={colors.violet} /></View>
              <Text style={[type.title, { textAlign: 'center' }]}>{item.title}</Text>
              <Text style={[type.body, { textAlign: 'center', color: colors.textSecondary }]}>{item.body}</Text>
            </GlassCard>
          </View>
        )} />
      <View style={styles.dots}>
        {pages.map((p, i) => <View key={p.title} style={[styles.dot, i === page && styles.dotActive]} />)}
      </View>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <PrimaryButton label={page === pages.length - 1 ? 'Get Started' : 'Continue'}
          onPress={() => page === pages.length - 1
            ? finish()
            : list.current?.scrollToIndex({ index: page + 1, animated: true })} />
        <Text style={[type.secondary, { textAlign: 'center', marginTop: spacing.sm }]}>
          No account needed to explore, favourite or download.
        </Text>
      </View>
    </View>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg },
  skip: { color: colors.violet, fontWeight: '700', fontSize: 15 },
  card: { padding: spacing.xl, alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 96, height: 96, borderRadius: radius.xl, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: spacing.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.surfaceSecondary },
  dotActive: { width: 26, backgroundColor: colors.violet },
});
