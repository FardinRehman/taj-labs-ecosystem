import { Download, Monitor, RotateCcw, Smartphone, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { EmptyState, GlassCard } from '../../components/ui';
import { projectHref, safePush } from '../../lib/safe';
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
  const safeDownloads = Array.isArray(downloads) ? downloads : [];
  const available = (Array.isArray(content?.releases) ? content.releases : [])
    .filter((r) => r?.isLatest)
    .flatMap((r) => (Array.isArray(r.files) ? r.files : []).map((f) => ({ release: r, file: f })));

  return (
    <Screen title="Downloads" subtitle="Your downloaded files and available releases.">
      {safeDownloads.length === 0 ? (
        <EmptyState title="No downloads yet"
          message="Downloads you start from a project page will appear here with progress and status."
          actionLabel="Explore projects" onAction={() => safePush('/(tabs)/explore')} />
      ) : (
        <View style={{ gap: spacing.md }}>
          {safeDownloads.map((d) => { const pct = Math.round(Math.min(1, Math.max(0, Number.isFinite(d?.progress) ? d.progress : 0)) * 100); return (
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
                    <View style={[styles.fill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={type.secondary}>Downloading… {pct}%</Text>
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
          ); })}
        </View>
      )}

      {available.length > 0 ? (
        <>
          <Text style={[type.heading, { marginTop: spacing.xl, marginBottom: spacing.sm }]}>
            Available Downloads
          </Text>
          <View style={{ gap: spacing.sm }}>
            {available.map(({ release, file }) => {
              const p = (Array.isArray(content?.projects) ? content.projects : [])
                .find((x) => x?.id === release?.projectId);
              return (
                <GlassCard key={`${release?.id ?? 'release'}-${file?.id ?? 'file'}`} style={styles.availRow}
                  onPress={() => {
                    if (p) safePush(projectHref(p.id));
                    else Alert.alert('Project unavailable', 'This release belongs to a project that is not published in the app yet.');
                  }}>
                  <Download size={19} color={colors.violet} />
                  <View style={{ flex: 1 }}>
                    <Text style={type.heading} numberOfLines={1}>{file?.fileName ?? 'Download'}</Text>
                    <Text style={type.secondary}>
                      {p?.name ?? 'Project'}{release?.version ? ` v${release.version}` : ''} · {file?.platform ?? ''} · {file?.fileType ?? ''}
                      {file?.fileSize ? ` · ${file.fileSize}` : ''}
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
