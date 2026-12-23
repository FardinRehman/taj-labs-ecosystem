import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Check, Download, ExternalLink, FolderPlus, GitBranch, Heart, Monitor,
  Share2, Smartphone, X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert, Dimensions, Image, Modal, Pressable, ScrollView, Share,
  StyleSheet, Text, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../../components/Screen';
import {
  Chip, EmptyState, GlassCard, Logo, ProjectArtwork, SectionHeader, formatDate,
} from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import type { ReleaseFile } from '../../types';

const { width } = Dimensions.get('window');

export default function ProjectDetails() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const { content } = store;
  const project = content.projects.find((p) => p.id === id);
  const [viewer, setViewer] = useState<number | null>(null);
  const [downloading, setDownloading] = useState('');
  const insets = useSafeAreaInsets();

  useEffect(() => { if (project) store.markViewed(project.id); }, [project?.id]); // eslint-disable-line

  if (!project) {
    return (
      <Screen title="Project" back tabPad={false}>
        <EmptyState title="Project not available"
          message="This project may not be published yet, or the content has not loaded. Pull down to refresh."
          actionLabel="Back to Explore" onAction={() => router.replace('/(tabs)/explore')} />
      </Screen>
    );
  }
  const category = content.categories.find((c) => c.id === project.categoryId)?.name;
  const techs = content.technologies.filter((t) => project.technologyIds.includes(t.id));
  const shots = content.screenshots.filter((s) => s.projectId === project.id);
  const releases = content.releases.filter((r) => r.projectId === project.id)
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  const latest = releases.find((r) => r.isLatest) ?? releases[0];

  const download = async (file: ReleaseFile) => {
    setDownloading(file.id);
    try {
      await store.startDownload(project, file);
      Alert.alert('Download complete', 'Find it in the Downloads tab.');
    } catch (e) {
      Alert.alert('Download not started', e instanceof Error ? e.message : 'Please try again.');
    } finally { setDownloading(''); }
  };
  const share = () => Share.share({
    title: project.name,
    message: `${project.name} on TAJ LABS — ${project.shortDescription}${project.websiteUrl ? `\n${project.websiteUrl}` : ''}`,
  }).catch(() => undefined);

  return (
    <Screen back tabPad={false}>
      <ProjectArtwork project={project} height={210} />
      <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.md, alignItems: 'flex-start' }}>
        <Logo size={56} />
        <View style={{ flex: 1 }}>
          <Text style={type.title}>{project.name}</Text>
          <Text style={type.secondary}>{project.shortDescription}</Text>
        </View>
        <Pressable onPress={() => store.toggleFavorite(project.id)} hitSlop={10}
          accessibilityLabel="Toggle favorite">
          <Heart size={26} color={store.isFavorite(project.id) ? colors.violet : colors.textSecondary}
            fill={store.isFavorite(project.id) ? colors.violet : 'transparent'} />
        </Pressable>
        <Pressable onPress={share} hitSlop={10} accessibilityLabel="Share project">
          <Share2 size={24} color={colors.textSecondary} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md }}>
        {project.sample ? <Chip label="Sample preview content" /> : null}
        {category ? <Chip label={category} /> : null}
        <Chip label={project.status === 'published' ? 'Published' : project.status} />
        {project.supportedPlatforms.map((p) => <Chip key={p} label={p} />)}
        {project.latestVersion ? <Chip label={`v${project.latestVersion}`} /> : null}
        {project.updatedAt ? <Chip label={`Updated ${formatDate(project.updatedAt)}`} /> : null}
      </View>

      {shots.length > 0 ? (
        <>
          <SectionHeader title="Screenshots" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md }}>
            {shots.map((s, i) => (
              <Pressable key={s.id} onPress={() => setViewer(i)}>
                {s.imageUrl
                  ? <Image source={{ uri: s.imageUrl }} style={styles.shot} resizeMode="cover" />
                  : (
                    <View style={[styles.shot, styles.shotPlaceholder]}>
                      <Logo size={48} />
                      <Text style={type.secondary}>{s.caption || 'Screenshot'}</Text>
                    </View>
                  )}
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}

      {project.fullDescription ? (
        <>
          <SectionHeader title="About" />
          <Text style={type.body}>{project.fullDescription}</Text>
        </>
      ) : null}

      {project.features ? (
        <>
          <SectionHeader title="Features" />
          <GlassCard style={{ padding: spacing.md, gap: 8 }}>
            {project.features.split('\n').filter(Boolean).map((f) => (
              <View key={f} style={{ flexDirection: 'row', gap: 8 }}>
                <Check size={18} color={colors.success} />
                <Text style={[type.body, { flex: 1 }]}>{f}</Text>
              </View>
            ))}
          </GlassCard>
        </>
      ) : null}

      {techs.length > 0 ? (
        <>
          <SectionHeader title="Technology Stack" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {techs.map((t) => <Chip key={t.id} label={t.name} />)}
          </View>
        </>
      ) : null}

      {project.installationInstructions ? (
        <>
          <SectionHeader title="Installation" />
          <Text style={type.body}>{project.installationInstructions}</Text>
        </>
      ) : null}

      {(project.githubUrl || project.documentationUrl || project.websiteUrl) ? (
        <>
          <SectionHeader title="Links" />
          <View style={{ gap: spacing.sm }}>
            {project.githubUrl ? (
              <GlassCard onPress={() => Linking.openURL(project.githubUrl)} style={styles.linkRow}>
                <GitBranch size={20} color={colors.text} />
                <Text style={[type.body, { flex: 1 }]}>GitHub repository</Text>
                <ExternalLink size={17} color={colors.textSecondary} />
              </GlassCard>
            ) : null}
            {project.documentationUrl ? (
              <GlassCard onPress={() => Linking.openURL(project.documentationUrl)} style={styles.linkRow}>
                <ExternalLink size={20} color={colors.text} />
                <Text style={[type.body, { flex: 1 }]}>Documentation</Text>
              </GlassCard>
            ) : null}
            {project.websiteUrl ? (
              <GlassCard onPress={() => Linking.openURL(project.websiteUrl)} style={styles.linkRow}>
                <ExternalLink size={20} color={colors.text} />
                <Text style={[type.body, { flex: 1 }]}>Website</Text>
              </GlassCard>
            ) : null}
          </View>
        </>
      ) : null}

      <SectionHeader title="Download" />
      {latest && latest.files.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          {latest.files.map((file) => (
            <GlassCard key={file.id} style={styles.fileRow}>
              {file.platform === 'Android'
                ? <Smartphone size={22} color={colors.violet} />
                : <Monitor size={22} color={colors.violet} />}
              <View style={{ flex: 1 }}>
                <Text style={type.heading} numberOfLines={1}>{file.fileName}</Text>
                <Text style={type.secondary}>
                  {file.platform} · {file.fileType}{file.fileSize ? ` · ${file.fileSize}` : ''}
                  {file.platform === 'Windows' ? ' · Windows download' : ''}
                  {!file.downloadUrl ? ' · No download published yet' : ''}
                </Text>
              </View>
              <Pressable disabled={!file.downloadUrl || downloading === file.id}
                onPress={() => download(file)}
                style={[styles.dlBtn, !file.downloadUrl && { opacity: 0.4 }]}>
                <Download size={17} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '800' }}>
                  {downloading === file.id ? '…' : 'Get'}
                </Text>
              </Pressable>
            </GlassCard>
          ))}
        </View>
      ) : (
        <Text style={type.secondary}>No downloads have been published for this project yet.</Text>
      )}

      <SectionHeader title="Add to Collection" actionLabel="Manage"
        onAction={() => router.push('/collections')} />
      {store.collections.length === 0 ? (
        <Text style={type.secondary}>Create a collection from the Profile tab to organise projects.</Text>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {store.collections.map((c) => (
            <Chip key={c.id}
              label={`${c.projectIds.includes(project.id) ? '✓ ' : ''}${c.name}`}
              active={c.projectIds.includes(project.id)}
              onPress={() => store.toggleInCollection(c.id, project.id)} />
          ))}
        </View>
      )}

      {releases.length > 0 ? (
        <>
          <SectionHeader title="Release History" actionLabel="All releases"
            onAction={() => router.push('/releases')} />
          <View style={{ gap: spacing.sm }}>
            {releases.map((r) => (
              <GlassCard key={r.id} style={{ padding: spacing.md, gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={type.heading}>v{r.version}{r.isLatest ? ' · Latest' : ''}</Text>
                  <Text style={type.secondary}>{formatDate(r.releaseDate)}</Text>
                </View>
                <Text style={type.body}>{r.releaseTitle}</Text>
                {r.changelog ? <Text style={type.secondary}>{r.changelog}</Text> : null}
              </GlassCard>
            ))}
          </View>
        </>
      ) : null}

      <Modal visible={viewer !== null} transparent animationType="fade"
        onRequestClose={() => setViewer(null)}>
        <View style={[styles.viewer, { paddingTop: insets.top }]}>
          <Pressable onPress={() => setViewer(null)} style={styles.viewerClose} hitSlop={12}>
            <X size={26} color="#fff" />
          </Pressable>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
            contentOffset={{ x: (viewer ?? 0) * width, y: 0 }}>
            {shots.map((s) => (
              <View key={s.id} style={{ width, alignItems: 'center', justifyContent: 'center', padding: spacing.lg }}>
                {s.imageUrl
                  ? <Image source={{ uri: s.imageUrl }} style={styles.viewerImage} resizeMode="contain" />
                  : (
                    <View style={[styles.viewerImage, styles.shotPlaceholder]}>
                      <Logo size={72} />
                      <Text style={type.secondary}>{s.caption || 'Screenshot'}</Text>
                    </View>
                  )}
                {s.caption ? <Text style={{ color: '#fff', marginTop: spacing.md }}>{s.caption}</Text> : null}
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  shot: { width: 170, height: 300, borderRadius: radius.lg, backgroundColor: colors.surfaceSecondary },
  shotPlaceholder: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, backgroundColor: colors.lavender },
  linkRow: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  fileRow: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dlBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.violet,
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill,
  },
  viewer: { flex: 1, backgroundColor: 'rgba(10,10,18,0.96)' },
  viewerClose: { alignSelf: 'flex-end', padding: spacing.lg },
  viewerImage: { width: width - 48, height: 520, borderRadius: radius.lg },
});
