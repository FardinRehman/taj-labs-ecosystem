import { ChevronLeft } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import { OfflineBanner, WaveBackground } from './ui';
import { safeBack } from '../lib/safe';
import { useStore } from '../store/AppStore';

export function Screen({ title, subtitle, back, children, tabPad = true }: {
  title?: string; subtitle?: string; back?: boolean;
  children: React.ReactNode; tabPad?: boolean;
}) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const insets = useSafeAreaInsets();
  const { refresh, loading } = useStore();
  // Returning to a tab/screen re-checks Appwrite (throttled in the store),
  // so newly published projects show up without restarting the app.
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <WaveBackground />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg,
          paddingBottom: tabPad ? spacing.xl : insets.bottom + spacing.xl,
        }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { void refresh(true).catch(() => undefined); }} tintColor={colors.violet} />}
        showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {back || title ? (
          <View style={styles.header}>
            {back ? (
              <Pressable onPress={safeBack} hitSlop={12} style={styles.backBtn}
                accessibilityLabel="Go back">
                <ChevronLeft size={22} color={colors.text} />
              </Pressable>
            ) : null}
            <View style={{ flex: 1 }}>
              {title ? <Text style={type.title}>{title}</Text> : null}
              {subtitle ? <Text style={type.secondary}>{subtitle}</Text> : null}
            </View>
          </View>
        ) : null}
        <OfflineBanner />
        {children}
      </ScrollView>
    </View>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder, alignItems: 'center', justifyContent: 'center',
  },
});
