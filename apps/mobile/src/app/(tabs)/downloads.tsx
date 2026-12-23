import { router } from 'expo-router';
import { Download, Monitor, RotateCcw, Smartphone, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { EmptyState, GlassCard } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import type { DownloadRecord } from '../../types';

export default function Downloads() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { downloads, retryDownload, installDownload, removeDownload, content } = useStore();
  const [busy, setBusy] = useState('');
  const act = async (d: DownloadRecord, fn: () => Promise<void>) => {
    setBusy(d.id);
    try { await fn(); } catch (e) {
      Alert.alert('Something went wrong', e instanceof Error ? e.message : 'Please try again.');
    } finally { setBusy(''); }
  };
  const available = content.releases.filter((r) => r.isLatest)
    .flatMap((r) => r.files.map((f) => ({ release: r, file: f })));

  return (
    <Screen title="Downloads" subtitle="Your downloaded files and available releases.">
      {downloads.length === 0 ? (
        <EmptyState title="No downloads yet"
          message="Downloads you start from a project page will appear here with progress and status."
          actionLabel="Explore projects" onAction={() => router.push('/(tabs)/explore')} />
      ) : (
        <View style={{ gap: spacing.md }}>
          {downloads.map((d) => (
            <GlassCard key={d.id} style={{ padding: spacing.md, gap: 8 }}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                {d.platform === 'Android'
                  ? <Smartphone size={22} color={colors.violet} />
                  : <Monitor size={22} color={colors.violet} />}
                <View style={{ flex: 1 }}>
                  <Text style={type.heading} numberOfLines={1}>{d.fileName}</Text>
                  <Text style={type.secondary}>
                    {d.projectName} · {d.platform} · {d.fileType}
                    {d.platform === 'Windows' ? ' · Windows download (not installable on Android)' : ''}
                  </Text>
                </View>
                <Pressable onPress={() => removeDownload(d.id)} hitSlop={10} accessibilityLabel="Remove download">
                  <Trash2 size={19} color={colors.textSecondary} />
                </Pressable>
              </View>
              {d.status === 'downloading' || d.status === 'queued' ? (
                <>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(d.progress * 100)}%` }]} />
                  </View>
                  <Text style={type.secondary}>Downloading… {Math.round(d.progress * 100)}%</Text>
                </>
              ) : d.status === 'completed' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <Text style={{ color: colors.success, fontWeight: '700' }}>Completed</Text>
                  {d.platform === 'Android' && d.fileType === 'APK' ? (
                    <Pressable disabled={busy === d.id} onPress={() => act(d, () => installDownload(d))}
                      style={styles.installBtn}>
                      <Text style={{ color: '#fff', fontWeight: '800' }}>Install</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <Text style={{ color: colors.danger, fontWeight: '700', flex: 1 }}>
                    Failed{d.error ? ` — ${d.error}` : ''}
                  </Text>
                  <Pressable disabled={busy === d.id} onPress={() => act(d, () => retryDownload(d.id))}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <RotateCcw size={16} color={colors.violet} />
                    <Text style={{ color: colors.violet, fontWeight: '800' }}>Retry</Text>
                  </Pressable>
                </View>
              )}
            </GlassCard>
          ))}
        </View>
      )}

      {available.length > 0 ? (
        <>
          <Text style={[type.heading, { marginTop: spacing.xl, marginBottom: spacing.sm }]}>
            Available Downloads
          </Text>
          <View style={{ gap: spacing.sm }}>
            {available.map(({ release, file }) => {
              const p = content.projects.find((x) => x.id === release.projectId);
              return (
                <GlassCard key={file.id} style={styles.availRow}
                  onPress={() => p && router.push(`/project/${p.id}`)}>
                  <Download size={19} color={colors.violet} />
                  <View style={{ flex: 1 }}>
                    <Text style={type.heading} numberOfLines={1}>{file.fileName}</Text>
                    <Text style={type.secondary}>
                      {p?.name} v{release.version} · {file.platform} · {file.fileType}
                      {file.fileSize ? ` · ${file.fileSize}` : ''}
                    </Text>
                  </View>
                </GlassCard>
              );
            })}
          </View>
        </>
      ) : null}
      <Text style={[type.secondary, { marginTop: spacing.lg }]}>
        Android APKs install only through Android's own installer, with your confirmation.
        Windows files are labelled and never show an Android install action.
      </Text>
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceSecondary, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.violet, borderRadius: 4 },
  installBtn: { backgroundColor: colors.violet, paddingHorizontal: 18, paddingVertical: 9, borderRadius: radius.pill },
  availRow: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
