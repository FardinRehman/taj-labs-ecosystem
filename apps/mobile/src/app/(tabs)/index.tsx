import { Bell } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import {
  Chip, EmptyState, GlassCard, Logo, ProjectArtwork, ProjectCard,
  SearchField, SectionHeader, SkeletonCard, formatDate,
} from '../../components/ui';
import { projectHref, safePush } from '../../lib/safe';
import { useStore } from '../../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export default function Home() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { content, loading, configured, prefs, recentlyViewed } = useStore();
  const [query, setQuery] = useState('');
  const projects = Array.isArray(content?.projects) ? content.projects : [];
  const categories = Array.isArray(content?.categories) ? content.categories : [];
  const announcements = Array.isArray(content?.announcements) ? content.announcements : [];
  const featured = projects.find((p) => p?.featured) ?? projects[0];
  const recent = [...projects].sort((a, b) => (b?.updatedAt ?? '').localeCompare(a?.updatedAt ?? '')).slice(0, 6);
  const popular = projects.filter((p) => p?.featured);
  const latestReleases = [...(Array.isArray(content?.releases) ? content.releases : [])]
    .sort((a, b) => (b?.releaseDate ?? '').localeCompare(a?.releaseDate ?? '')).slice(0, 4);
  const viewed = useMemo(
    () => (Array.isArray(recentlyViewed) ? recentlyViewed : []).map((id) => projects.find((p) => p?.id === id)).filter(Boolean),
    [recentlyViewed, projects]);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
          <Logo size={44} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.brand} numberOfLines={1}>TAJ LABS</Text>
            <Text style={type.secondary} numberOfLines={1}>Your Projects. One Ecosystem.</Text>
          </View>
        </View>
        <Pressable onPress={() => safePush('/announcements')} style={styles.iconBtn}
          accessibilityLabel="Announcements and notifications">
          <Bell size={21} color={colors.text} />
        </Pressable>
      </View>

      <Pressable onPress={() => safePush('/(tabs)/explore')} accessibilityRole="button"
        accessibilityLabel="Search projects in Explore" style={{ marginTop: spacing.md }}>
        <View pointerEvents="none">
          <SearchField value={query} onChangeText={setQuery} editable={false} />
        </View>
      </Pressable>

      {loading && projects.length === 0 ? (
        <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
          <SkeletonCard /><SkeletonCard />
        </View>
      ) : projects.length === 0 ? (
        <EmptyState title="No published projects yet"
          message={configured
            ? 'Projects published in the Admin Control Center will appear here automatically.'
            : 'The Appwrite backend is not connected yet. Add the public EXPO_PUBLIC_ configuration, or turn on Preview content in Settings to see the design populated with sample projects.'}
          actionLabel="Open Settings" onAction={() => safePush('/settings')} />
      ) : (
        <>
          {prefs.previewContent ? (
            <Text style={styles.previewNote}>Preview content is on — everything below is sample data.</Text>
          ) : null}
          {featured ? (
            <>
              <SectionHeader title="Featured Project" />
              <GlassCard onPress={() => safePush(projectHref(featured.id))}
                style={{ padding: spacing.md, gap: 10 }}>
                <ProjectArtwork project={featured} height={180} />
                <Text style={type.title} numberOfLines={2}>{featured.name || 'TAJ LABS project'}</Text>
                <Text style={type.secondary} numberOfLines={3}>{featured.shortDescription ?? ''}</Text>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {featured.sample ? <Chip label="Sample" /> : null}
                  {(Array.isArray(featured.supportedPlatforms) ? featured.supportedPlatforms : []).map((p) => <Chip key={String(p)} label={String(p)} />)}
                </View>
                <Text style={styles.viewProject}>View Project →</Text>
              </GlassCard>
            </>
          ) : null}

          <SectionHeader title="Recently Updated" actionLabel="Explore all"
            onAction={() => safePush('/(tabs)/explore')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md, paddingRight: spacing.lg }}>
            {recent.map((p) => <ProjectCard key={p.id} project={p} />)}
          </ScrollView>

          <SectionHeader title="Explore Categories" />
          <View style={styles.grid}>
            {categories.map((c) => (
              <GlassCard key={c.id} onPress={() => safePush(`/(tabs)/explore?category=${encodeURIComponent(c.id)}`)}
                style={styles.categoryCard}>
                <Text style={[type.heading, { fontSize: 15 }]} numberOfLines={2}>{c.name ?? ''}</Text>
                <Text style={type.secondary} numberOfLines={2}>{c.description ?? ''}</Text>
              </GlassCard>
            ))}
          </View>

          {viewed.length > 0 ? (
            <>
              <SectionHeader title="Recently Viewed" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: spacing.md, paddingRight: spacing.lg }}>
                {viewed.map((p) => p ? <ProjectCard key={p.id} project={p} /> : null)}
              </ScrollView>
            </>
          ) : null}

          {popular.length > 0 ? (
            <>
              <SectionHeader title="Popular Projects" />
              <View style={{ gap: spacing.md }}>
                {popular.map((p) => <ProjectCard key={p.id} project={p} wide />)}
              </View>
            </>
          ) : null}

          {latestReleases.length > 0 ? (
            <>
              <SectionHeader title="Latest Releases" actionLabel="All releases"
                onAction={() => safePush('/releases')} />
              <View style={{ gap: spacing.sm }}>
                {latestReleases.map((r) => {
                  const p = projects.find((x) => x?.id === r?.projectId);
                  return (
                    <GlassCard key={r.id} style={styles.releaseRow}
                      onPress={() => {
                        if (p) safePush(projectHref(p.id));
                        else Alert.alert('Project unavailable', 'This release belongs to a project that is not published in the app yet.');
                      }}>
                      <View style={{ flex: 1 }}>
                        <Text style={type.heading}>{p?.name ?? 'Project'}{r.version ? ` v${r.version}` : ''}</Text>
                        <Text style={type.secondary}>{r.releaseTitle ?? ''}</Text>
                      </View>
                      <Text style={type.secondary}>{formatDate(r.releaseDate)}</Text>
                    </GlassCard>
                  );
                })}
              </View>
            </>
          ) : null}

          {announcements.length > 0 ? (
            <>
              <SectionHeader title="Announcements" actionLabel="View all"
                onAction={() => safePush('/announcements')} />
              {announcements.slice(0, 2).map((a) => (
                <GlassCard key={a.id} onPress={() => safePush('/announcements')} style={{ padding: spacing.md, gap: 4, marginBottom: spacing.sm }}>
                  <Text style={type.label}>{String(a?.type ?? 'General').toUpperCase()}</Text>
                  <Text style={type.heading}>{a?.title ?? ''}</Text>
                  <Text style={type.secondary}>{a?.description ?? ''}</Text>
                </GlassCard>
              ))}
            </>
          ) : null}
        </>
      )}
      <Text style={styles.footer}>TAJ LABS — Rehman's Projects. One Ecosystem.</Text>
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 19, fontWeight: '800', letterSpacing: 1.2, color: colors.text },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder, alignItems: 'center', justifyContent: 'center',
  },
  previewNote: { marginTop: spacing.md, color: '#7A4A00', fontWeight: '700', fontSize: 13 },
  viewProject: { color: colors.violet, fontWeight: '800', fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  categoryCard: { padding: spacing.md, gap: 4, width: '47%', flexGrow: 1, minWidth: 140 },
  releaseRow: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  footer: { textAlign: 'center', color: colors.textSecondary, fontSize: 12, marginTop: spacing.xl },
});
