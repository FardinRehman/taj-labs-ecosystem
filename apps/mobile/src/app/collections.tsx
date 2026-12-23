import { Pencil, Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../components/Screen';
import { EmptyState, GlassCard, ProjectCard } from '../components/ui';
import { useStore } from '../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

const suggestions = ['Useful Tools', 'Favorite Apps', 'Projects to Explore', 'Developer Utilities'];

export default function Collections() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const store = useStore();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const collections = Array.isArray(store.collections) ? store.collections : [];
  const projectsAll = Array.isArray(store.content?.projects) ? store.content.projects : [];
  const create = (value: string) => {
    const trimmed = String(value ?? '').trim();
    if (!trimmed) {
      Alert.alert('Name your collection', 'Type a name first, then tap + to create it.');
      return;
    }
    if (collections.some((c) => (c.name ?? '').trim().toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert('Already exists', `You already have a collection called "${trimmed}".`);
      return;
    }
    try { store.createCollection(trimmed); } catch { /* ignore */ }
    setName('');
  };
  return (
    <Screen title="Collections" subtitle="Organise projects your way — stored on this device." back tabPad={false}>
      <GlassCard style={{ padding: spacing.md, gap: spacing.sm }}>
        <Text style={type.heading}>New collection</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TextInput value={name} onChangeText={setName} placeholder="Collection name"
            placeholderTextColor={colors.textSecondary} style={styles.input} />
          <Pressable onPress={() => create(name)} style={styles.addBtn} accessibilityLabel="Create collection">
            <Plus size={20} color="#fff" />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {suggestions.map((s) => (
            <Pressable key={s} onPress={() => create(s)} style={styles.suggest}>
              <Text style={{ color: colors.violet, fontWeight: '700', fontSize: 12 }}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </GlassCard>

      {collections.length === 0 ? (
        <EmptyState title="No collections yet"
          message="Create one above, then add projects from any project page." />
      ) : collections.map((c) => {
        const projects = (Array.isArray(c?.projectIds) ? c.projectIds : [])
          .map((id) => projectsAll.find((p) => p?.id === id)).filter(Boolean);
        return (
          <View key={c.id} style={{ marginTop: spacing.lg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              {editing === c.id ? (
                <>
                  <TextInput value={editName} onChangeText={setEditName} style={[styles.input, { flex: 1 }]} autoFocus />
                  <Pressable onPress={() => { if (editName.trim()) store.renameCollection(c.id, editName); setEditing(null); }}>
                    <Text style={{ color: colors.violet, fontWeight: '800' }}>Save</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={[type.heading, { flex: 1 }]}>{c.name ?? 'Collection'} ({projects.length})</Text>
                  <Pressable hitSlop={10} accessibilityLabel={`Rename ${c.name}`}
                    onPress={() => { setEditing(c.id); setEditName(c.name ?? ''); }}>
                    <Pencil size={18} color={colors.textSecondary} />
                  </Pressable>
                  <Pressable hitSlop={10} accessibilityLabel={`Delete ${c.name}`}
                    onPress={() => Alert.alert('Delete collection?', `"${c.name}" will be removed. Projects stay in the app.`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => store.deleteCollection(c.id) },
                    ])}>
                    <Trash2 size={18} color={colors.danger} />
                  </Pressable>
                </>
              )}
            </View>
            {projects.length === 0
              ? <Text style={[type.secondary, { marginTop: spacing.sm }]}>Empty — add projects from a project page.</Text>
              : (
                <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
                  {projects.map((p) => p ? <ProjectCard key={p.id} project={p} wide /> : null)}
                </View>
              )}
          </View>
        );
      })}
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  input: {
    flex: 1, height: 48, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, paddingHorizontal: 14, color: colors.text, fontSize: 15,
  },
  addBtn: {
    width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.violet,
    alignItems: 'center', justifyContent: 'center',
  },
  suggest: { backgroundColor: colors.lavender, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
});
