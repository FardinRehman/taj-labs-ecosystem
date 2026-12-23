import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Chip, EmptyState, GlassCard, formatDate } from '../components/ui';
import { useStore } from '../store/AppStore';
import { spacing } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export default function Releases() {
  const { colors, type } = useTheme();
  const { content } = useStore();
  const releases = [...content.releases]
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  return (
    <Screen title="Releases" subtitle="Published release history across TAJ LABS." back tabPad={false}>
      {releases.length === 0 ? (
        <EmptyState title="No releases yet"
          message="Published releases from the Admin Control Center will appear here." />
      ) : (
        <View style={{ gap: spacing.md }}>
          {releases.map((r) => {
            const p = content.projects.find((x) => x.id === r.projectId);
            return (
              <GlassCard key={r.id} style={{ padding: spacing.md, gap: 6 }}
                onPress={() => p && router.push(`/project/${p.id}`)}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[type.heading, { flex: 1 }]}>
                    {p?.name ?? 'Project'} v{r.version}{r.isLatest ? ' · Latest' : ''}
                  </Text>
                  <Text style={type.secondary}>{formatDate(r.releaseDate)}</Text>
                </View>
                <Text style={type.body}>{r.releaseTitle}</Text>
                {r.changelog ? <Text style={type.secondary}>{r.changelog}</Text> : null}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {r.supportedPlatforms.map((pl) => <Chip key={pl} label={pl} />)}
                  {r.files.map((f) => (
                    <Chip key={f.id} label={`${f.fileType}${f.fileSize ? ` · ${f.fileSize}` : ''}`} />
                  ))}
                </View>
              </GlassCard>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
