import { router } from 'expo-router';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Chip, EmptyState, GlassCard, formatDate } from '../components/ui';
import { useStore } from '../store/AppStore';
import { radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export default function Announcements() {
  const { colors, type } = useTheme();
  const { content } = useStore();
  const items = [...content.announcements]
    .sort((a, b) => b.publicationDate.localeCompare(a.publicationDate));
  return (
    <Screen title="Announcements" subtitle="News from the Taj Labs ecosystem." back tabPad={false}>
      {items.length === 0 ? (
        <EmptyState title="No announcements"
          message="Published announcements from the Admin Control Center will appear here." />
      ) : (
        <View style={{ gap: spacing.md }}>
          {items.map((a) => {
            const related = content.projects.find((p) => p.id === a.relatedProjectId);
            return (
              <GlassCard key={a.id} style={{ padding: spacing.md, gap: 6 }}
                onPress={related ? () => router.push(`/project/${related.id}`) : undefined}>
                {a.imageUrl ? (
                  <Image source={{ uri: a.imageUrl }}
                    style={{ height: 160, borderRadius: radius.md }} resizeMode="cover" />
                ) : null}
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <Chip label={a.type} />
                  <Text style={type.secondary}>{formatDate(a.publicationDate)}</Text>
                </View>
                <Text style={type.heading}>{a.title}</Text>
                <Text style={type.body}>{a.description}</Text>
                {related ? <Text style={type.secondary}>Related: {related.name} →</Text> : null}
              </GlassCard>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
