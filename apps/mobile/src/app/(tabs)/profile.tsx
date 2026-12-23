import {
  Bell, ChevronRight, FolderHeart, Heart, Info, Megaphone, MessageSquarePlus, Moon, Settings, Sun,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { GlassCard, Logo } from '../../components/ui';
import { safePush } from '../../lib/safe';
import { useStore } from '../../store/AppStore';
import { spacing, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export default function Profile() {
  const { colors, type, scheme, setPreference } = useTheme();
  const styles = makeStyles(colors, type);
  const store = useStore();
  const favorites = Array.isArray(store.favorites) ? store.favorites : [];
  const collections = Array.isArray(store.collections) ? store.collections : [];
  const downloads = Array.isArray(store.downloads) ? store.downloads : [];
  const rows = [
    { icon: Heart, label: 'Favorites', detail: `${favorites.length} saved`, route: '/(tabs)/favorites' },
    { icon: FolderHeart, label: 'Collections', detail: `${collections.length} collections`, route: '/collections' },
    { icon: Megaphone, label: 'Announcements', detail: 'Platform news and updates', route: '/announcements' },
    { icon: MessageSquarePlus, label: 'Feedback & Suggestions', detail: 'Report bugs or suggest projects', route: '/feedback' },
    { icon: Bell, label: 'Notifications', detail: 'Release and announcement alerts', route: '/settings' },
    { icon: Settings, label: 'Settings', detail: 'Preferences, cache and preview content', route: '/settings' },
    { icon: Info, label: 'About TAJ LABS', detail: 'Version, links and legal', route: '/settings' },
  ] as const;
  return (
    <Screen title="Profile">
      <GlassCard style={styles.hero}>
        <Logo size={64} />
        <Text style={type.title}>TAJ LABS</Text>
        <Text style={type.secondary}>Your Projects. One Ecosystem.</Text>
        <Text style={type.secondary}>
          {favorites.length} favorites · {collections.length} collections · {downloads.length} downloads
        </Text>
        <Pressable
          onPress={() => setPreference(scheme === 'dark' ? 'light' : 'dark')}
          accessibilityRole="button"
          accessibilityLabel={`Switch to ${scheme === 'dark' ? 'light' : 'dark'} theme`}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8,
            paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999,
            backgroundColor: colors.lavender,
          }}>
          {scheme === 'dark'
            ? <Sun size={17} color={colors.violet} />
            : <Moon size={17} color={colors.violet} />}
          <Text style={{ color: colors.violet, fontWeight: '700', fontSize: 13 }}>
            {scheme === 'dark' ? 'Light theme' : 'Dark theme'}
          </Text>
        </Pressable>
      </GlassCard>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        {rows.map((r) => (
          <GlassCard key={r.label} onPress={() => safePush(r.route)} style={styles.row}>
            <View style={styles.iconWrap}><r.icon size={20} color={colors.violet} /></View>
            <View style={{ flex: 1 }}>
              <Text style={type.heading}>{r.label}</Text>
              <Text style={type.secondary}>{r.detail}</Text>
            </View>
            <ChevronRight size={19} color={colors.textSecondary} />
          </GlassCard>
        ))}
      </View>
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  hero: { padding: spacing.lg, alignItems: 'center', gap: 6 },
  row: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: colors.lavender,
    alignItems: 'center', justifyContent: 'center',
  },
});
