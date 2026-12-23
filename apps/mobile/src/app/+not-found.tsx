import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { darkColors, lightColors, radius, spacing } from '../theme/tokens';

/**
 * Unmatched route (bad deep link / stale navigation target). Branded and
 * self-contained — no store/theme context — with a way back home instead
 * of Expo Router's default unmatched screen.
 */
export default function NotFound() {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? darkColors : lightColors;
  const goHome = () => {
    try { router.replace('/(tabs)' as never); } catch { /* stay put */ }
  };
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Text style={[styles.brand, { color: colors.text }]}>TAJ LABS</Text>
      <Text style={[styles.title, { color: colors.text }]}>This screen does not exist</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        The link may be old or mistyped. Everything in the ecosystem is one tap away.
      </Text>
      <Pressable onPress={goHome} accessibilityRole="button"
        style={({ pressed }) => [styles.btn, { backgroundColor: colors.violet, opacity: pressed ? 0.85 : 1 }]}>
        <Text style={styles.btnText}>Go home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  brand: { fontSize: 15, fontWeight: '800', letterSpacing: 2 },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  btn: {
    height: 52, paddingHorizontal: 32, borderRadius: radius.pill,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm,
  },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
