import { LayoutGrid, List } from 'lucide-react-native';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { Chip, EmptyState, ProjectCard, SearchField, SkeletonCard } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { spacing, type Palette, type TypeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import type { Platform } from '../../types';

const platforms: Array<'All' | Platform> = ['All', 'Android', 'Windows', 'Web', 'Other'];
const sorts = ['Recently updated', 'Name A–Z', 'Featured first'] as const;

export default function Explore() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { content, loading } = useStore();
  const [query, setQuery] = useState('');
  const params = useLocalSearchParams<{ category?: string }>();
  const [categoryId, setCategoryId] = useState('all');
  useEffect(() => {
    if (typeof params?.category === 'string' && params.category) setCategoryId(params.category);
  }, [params?.category]);
  const [technologyId, setTechnologyId] = useState('all');
  const [platform, setPlatform] = useState<'All' | Platform>('All');
  const [sort, setSort] = useState<(typeof sorts)[number]>('Recently updated');
  const [grid, setGrid] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = Array.isArray(content?.projects) ? content.projects : [];
    const filtered = all.filter((p) => p &&
      (!q || `${p.name ?? ''} ${p.shortDescription ?? ''}`.toLowerCase().includes(q)) &&
      (categoryId === 'all' || p.categoryId === categoryId) &&
      (technologyId === 'all' || (Array.isArray(p.technologyIds) && p.technologyIds.includes(technologyId))) &&
      (platform === 'All' || (Array.isArray(p.supportedPlatforms) && p.supportedPlatforms.includes(platform))));
    return [...filtered].sort((a, b) =>
      sort === 'Name A–Z' ? (a.name ?? '').localeCompare(b.name ?? '')
        : sort === 'Featured first' ? Number(Boolean(b.featured)) - Number(Boolean(a.featured))
        : (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  }, [content.projects, query, categoryId, technologyId, platform, sort]);

  const filterRow = (children: React.ReactNode) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>{children}</ScrollView>
  );

  return (
    <Screen title="Explore" subtitle="Discover projects across the Taj Labs ecosystem.">
      <SearchField value={query} onChangeText={setQuery} />
      <View style={{ marginTop: spacing.md, gap: 2 }}>
        {filterRow(<>
          <Chip label="All categories" active={categoryId === 'all'} onPress={() => setCategoryId('all')} />
          {(Array.isArray(content?.categories) ? content.categories : []).map((c) => (
            <Chip key={c.id} label={c.name} active={categoryId === c.id} onPress={() => setCategoryId(c.id)} />
          ))}
        </>)}
        {(Array.isArray(content?.technologies) && content.technologies.length > 0) ? filterRow(<>
          <Chip label="All technologies" active={technologyId === 'all'} onPress={() => setTechnologyId('all')} />
          {content.technologies.map((t) => (
            <Chip key={t.id} label={t.name} active={technologyId === t.id} onPress={() => setTechnologyId(t.id)} />
          ))}
        </>) : null}
        {filterRow(platforms.map((p) => (
          <Chip key={p} label={p} active={platform === p} onPress={() => setPlatform(p)} />
        )))}
        {filterRow(sorts.map((s) => (
          <Chip key={s} label={s} active={sort === s} onPress={() => setSort(s)} />
        )))}
      </View>

      <View style={styles.resultRow}>
        <Text style={type.secondary}>
          {results.length} {results.length === 1 ? 'project' : 'projects'}
        </Text>
        <Pressable onPress={() => setGrid((g) => !g)} style={styles.toggle}
          accessibilityLabel={grid ? 'Switch to list view' : 'Switch to grid view'}>
          {grid ? <List size={19} color={colors.text} /> : <LayoutGrid size={19} color={colors.text} />}
          <Text style={{ fontWeight: '700', color: colors.text }}>{grid ? 'List' : 'Grid'}</Text>
        </Pressable>
      </View>

      {loading && (content?.projects?.length ?? 0) === 0 ? (
        <View style={{ gap: spacing.md }}><SkeletonCard /><SkeletonCard /></View>
      ) : results.length === 0 ? (
        <EmptyState title="Nothing found"
          message={(content?.projects?.length ?? 0) === 0
            ? 'No projects have been published yet. Published projects will appear here automatically.'
            : 'No projects match your search and filters. Try widening them.'}
          actionLabel={content?.projects?.length ? 'Clear filters' : undefined}
          onAction={() => { setQuery(''); setCategoryId('all'); setTechnologyId('all'); setPlatform('All'); }} />
      ) : grid ? (
        <View style={styles.grid}>
          {results.map((p) => (
            <View key={p.id} style={{ width: '47%', flexGrow: 1 }}>
              <ProjectCard project={p} wide />
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          {results.map((p) => <ProjectCard key={p.id} project={p} wide />)}
        </View>
      )}
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: spacing.md },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
