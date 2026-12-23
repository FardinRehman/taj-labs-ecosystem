import { router } from 'expo-router';
import { Bell } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import {
  Chip, EmptyState, GlassCard, Logo, ProjectArtwork, ProjectCard,
  SearchField, SectionHeader, SkeletonCard, formatDate,
} from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export default function Home() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { content, loading, configured, prefs, recentlyViewed } = useStore();
  const [query, setQuery] = useState('');
  const projects = content.projects;
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const recent = [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
  const popular = projects.filter((p) => p.featured);
  const latestReleases = [...content.releases]
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)).slice(0, 4);
  const viewed = useMemo(
    () => recentlyViewed.map((id) => projects.find((p) => p.id === id)).filter(Boolean),
    [recentlyViewed, projects]);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Logo size={44} />
          <View>
            <Text style={styles.brand}>TAJ LABS</Text>
            <Text style={type.secondary}>Your Projects. One Ecosystem.</Text>
          </View>
        </View>
        <Pressable onPress={() => router.push('/announcements')} style={styles.iconBtn}
          accessibilityLabel="Announcements and notifications">
          <Bell size={21} color={colors.text} />
        </Pressable>
      </View>

      <View style={{ marginTop: spacing.md }}>
        <SearchField value={query} onChangeText={setQuery}
          onFocus={() => router.push('/(tabs)/explore')} />
      </View>

      {loading && projects.length === 0 ? (
        <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
          <SkeletonCard /><SkeletonCard />
        </View>
      ) : projects.length === 0 ? (
        <EmptyState title="No published projects yet"
          message={configured
            ? 'Projects published in the Admin Control Center will appear here automatically.'
            : 'The Appwrite backend is not connected yet. Add the public EXPO_PUBLIC_ configuration, or turn on Preview content in Settings to see the design populated with sample projects.'}
          actionLabel="Open Settings" onAction={() => router.push('/settings')} />
      ) : (
        <>
          {prefs.previewContent ? (
            <Text style={styles.previewNote}>Preview content is on — everything below is sample data.</Text>
          ) : null}
          {featured ? (
            <>
              <SectionHeader title="Featured Project" />
              <GlassCard onPress={() => router.push(`/project/${featured.id}`)}
                style={{ padding: spacing.md, gap: 10 }}>
                <ProjectArtwork project={featured} height={180} />
                <Text style={type.title}>{featured.name}</Text>
                <Text style={type.secondary}>{featured.shortDescription}</Text>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {featured.sample ? <Chip label="Sample" /> : null}
                  {featured.supportedPlatforms.map((p) => <Chip key={p} label={p} />)}
                </View>
                <Text style={styles.viewProject}>View Project →</Text>
              </GlassCard>
            </>
          ) : null}

          <SectionHeader title="Recently Updated" actionLabel="Explore all"
            onAction={() => router.push('/(tabs)/explore')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md, paddingRight: spacing.lg }}>
            {recent.map((p) => <ProjectCard key={p.id} project={p} />)}
          </ScrollView>

          <SectionHeader title="Explore Categories" />
          <View style={styles.grid}>
            {content.categories.map((c) => (
              <GlassCard key={c.id} onPress={() => router.push('/(tabs)/explore')}
                style={styles.categoryCard}>
                <Text style={type.heading}>{c.name}</Text>
                <Text style={type.secondary} numberOfLines={2}>{c.description}</Text>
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
                onAction={() => router.push('/releases')} />
              <View style={{ gap: spacing.sm }}>
                {latestReleases.map((r) => {
                  const p = projects.find((x) => x.id === r.projectId);
                  return (
                    <GlassCard key={r.id} style={styles.releaseRow}
                      onPress={() => p && router.push(`/project/${p.id}`)}>
                      <View style={{ flex: 1 }}>
                        <Text style={type.heading}>{p?.name ?? 'Project'} v{r.version}</Text>
                        <Text style={type.secondary}>{r.releaseTitle}</Text>
                      </View>
                      <Text style={type.secondary}>{formatDate(r.releaseDate)}</Text>
                    </GlassCard>
                  );
                })}
              </View>
            </>
          ) : null}

          {content.announcements.length > 0 ? (
            <>
              <SectionHeader title="Announcements" actionLabel="View all"
                onAction={() => router.push('/announcements')} />
              {content.announcements.slice(0, 2).map((a) => (
                <GlassCard key={a.id} style={{ padding: spacing.md, gap: 4, marginBottom: spacing.sm }}>
                  <Text style={type.label}>{a.type.toUpperCase()}</Text>
                  <Text style={type.heading}>{a.title}</Text>
                  <Text style={type.secondary}>{a.description}</Text>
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
  brand: { fontSize: 20, fontWeight: '800', letterSpacing: 1.2, color: colors.text },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder, alignItems: 'center', justifyContent: 'center',
  },
  previewNote: { marginTop: spacing.md, color: '#7A4A00', fontWeight: '700', fontSize: 13 },
  viewProject: { color: colors.violet, fontWeight: '800', fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  categoryCard: { padding: spacing.md, gap: 4, width: '47%', flexGrow: 1 },
  releaseRow: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  footer: { textAlign: 'center', color: colors.textSecondary, fontSize: 12, marginTop: spacing.xl },
});
