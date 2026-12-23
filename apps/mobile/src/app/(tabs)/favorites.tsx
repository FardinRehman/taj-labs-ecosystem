import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/Screen';
import { EmptyState, ProjectCard } from '../../components/ui';
import { safePush } from '../../lib/safe';
import { useStore } from '../../store/AppStore';
import { spacing } from '../../theme/tokens';

export default function Favorites() {
  const { content, favorites } = useStore();
  const projects = (Array.isArray(favorites) ? favorites : [])
    .map((id) => (Array.isArray(content?.projects) ? content.projects : []).find((p) => p?.id === id))
    .filter(Boolean);
  return (
    <Screen title="Favorites" subtitle="Saved on this device — no account needed.">
      {projects.length === 0 ? (
        <EmptyState title="No favorites yet"
          message="Tap the heart on any project and it will be saved here, even after restarting the app."
          actionLabel="Explore projects" onAction={() => safePush('/(tabs)/explore')} />
      ) : (
        <View style={{ gap: spacing.md }}>
          {projects.map((p) => p ? <ProjectCard key={p.id} project={p} wide /> : null)}
        </View>
      )}
    </Screen>
  );
}
