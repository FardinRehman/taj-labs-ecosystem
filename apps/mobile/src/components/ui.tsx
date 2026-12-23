import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, Search } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View,
  type ImageStyle, type StyleProp, type ViewStyle,
} from 'react-native';
import { isLoadableImageUri, projectHref, safePress, safePush } from '../lib/safe';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Rect, Stop } from 'react-native-svg';
import { gradient, radius, shadow, spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import type { Project } from '../types';
import { useStore } from '../store/AppStore';

/** Official TAJ LABS logo (brand/taj-labs-logo.jpg): blue TL monogram with
 * Taj dome silhouette and orbit swoosh. Mark only — headers and small slots. */
export function Logo({ size = 40 }: { size?: number }) {
  const { scheme } = useTheme();
  const img = (
    <Image
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      source={require('../../assets/logo-mark.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="TAJ LABS logo"
    />
  );
  // On dark, the undistorted mark sits on a frosted light chip (its origin
  // is a white background) so the deep-navy parts stay legible.
  return scheme === 'dark' ? (
    <View style={{
      backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: size * 0.26,
      padding: Math.max(2, size * 0.05), ...shadow,
    }}>{img}</View>
  ) : img;
}

/** Full lockup (mark + TAJ LABS + BUILD • EXPLORE • INNOVATE) — splash/about. */
export function LogoFull({ size = 180 }: { size?: number }) {
  const { scheme } = useTheme();
  const img = (
    <Image
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      source={require('../../assets/logo-full.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="TAJ LABS — Build, Explore, Innovate"
    />
  );
  return scheme === 'dark' ? (
    <View style={{
      backgroundColor: 'rgba(255,255,255,0.97)', borderRadius: size * 0.14,
      padding: size * 0.05, ...shadow,
    }}>{img}</View>
  ) : img;
}

export function WaveBackground() {
  const { scheme } = useTheme();
  const dark = scheme === 'dark';
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={dark ? '#0A1C33' : '#F7F8FA'} /><Stop offset="0.55" stopColor={dark ? '#071426' : '#EAF3FF'} />
            <Stop offset="1" stopColor={dark ? '#050F1F' : '#E3F0FF'} />
          </SvgGradient>
        </Defs>
        <Rect width="400" height="800" fill="url(#bg)" />
        <Path d="M0 120 C120 60 260 190 400 110 L400 0 L0 0 Z" fill={dark ? '#0E2C52' : '#E3F0FF'} opacity={0.75} />
        <Path d="M0 640 C130 560 270 720 400 620 L400 800 L0 800 Z" fill={dark ? '#12325C' : '#DCEBFF'} opacity={0.8} />
        <Path d="M0 720 C140 650 280 790 400 700 L400 800 L0 800 Z" fill={dark ? '#0B2447' : '#E3F0FF'} opacity={0.65} />
      </Svg>
    </View>
  );
}

export function GlassCard({ children, style, onPress }: {
  children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void;
}) {
  const { colors, type, scheme } = useTheme();
  const styles = makeStyles(colors, type);
  const inner = (
    <BlurView intensity={55} tint={scheme === 'dark' ? 'dark' : 'light'} style={[styles.glass, style]}>{children}</BlurView>
  );
  if (!onPress) return inner;
  // Layout styles (width/flex) must size the Pressable itself, otherwise the
  // invisible hit area stretches beyond the visible card and swallows taps
  // meant for neighbouring cards/buttons.
  const flat = StyleSheet.flatten(style) ?? {};
  const { width, flex, flexGrow, alignSelf, margin, marginTop, marginBottom, marginLeft, marginRight, marginHorizontal, marginVertical } = flat as Record<string, unknown>;
  return (
    <Pressable onPress={safePress(onPress)} accessibilityRole="button"
      style={({ pressed }) => ({
        opacity: pressed ? 0.85 : 1,
        width, flex, flexGrow, alignSelf, margin, marginTop, marginBottom,
        marginLeft, marginRight, marginHorizontal, marginVertical,
      } as never)}>{inner}</Pressable>
  );
}

export function SearchField({ value, onChangeText, placeholder = 'Discover projects, tools and more…', onFocus, editable = true }: {
  value: string; onChangeText: (v: string) => void; placeholder?: string; onFocus?: () => void; editable?: boolean;
}) {
  const { colors, type, scheme } = useTheme();
  const styles = makeStyles(colors, type);
  return (
    <BlurView intensity={60} tint={scheme === 'dark' ? 'dark' : 'light'} style={styles.search}>
      <Search size={19} color={colors.textSecondary} />
      <TextInput value={value ?? ''} onChangeText={onChangeText} onFocus={onFocus} editable={editable}
        placeholder={placeholder} placeholderTextColor={colors.textSecondary}
        style={styles.searchInput} returnKeyType="search" accessibilityLabel="Search projects" />
    </BlurView>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const text = label == null ? '' : String(label);
  if (!text) return null;
  if (!onPress) {
    // Informational chip: render as a label, not a dead button.
    return (
      <View style={[styles.chip, active && styles.chipActive]}>
        <Text style={[styles.chipText, active && { color: '#fff' }]}>{text}</Text>
      </View>
    );
  }
  return (
    <Pressable onPress={safePress(onPress)} accessibilityRole="button" hitSlop={6}
      style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: '#fff' }]}>{text}</Text>
    </Pressable>
  );
}

export function SectionHeader({ title, actionLabel, onAction }: {
  title: string; actionLabel?: string; onAction?: () => void;
}) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  return (
    <View style={styles.sectionHeader}>
      <Text style={type.heading}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={safePress(onAction)} hitSlop={10} accessibilityRole="button" style={{ paddingVertical: 4, paddingLeft: 12 }}><Text style={styles.action}>{actionLabel}</Text></Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({ title, message, actionLabel, onAction }: {
  title: string; message: string; actionLabel?: string; onAction?: () => void;
}) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  return (
    <GlassCard style={styles.empty}>
      <Logo size={52} />
      <Text style={[type.heading, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[type.secondary, { textAlign: 'center' }]}>{message}</Text>
      {actionLabel ? (
        <Pressable onPress={safePress(onAction)} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </GlassCard>
  );
}

export function SkeletonCard() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  return (
    <GlassCard style={{ padding: spacing.md, gap: 10 }}>
      <View style={[styles.skel, { width: '45%' }]} />
      <View style={[styles.skel, { width: '90%' }]} />
      <View style={[styles.skel, { width: '65%' }]} />
    </GlassCard>
  );
}

/**
 * Remote image with a branded fallback: a missing, relative or broken URI
 * renders the official logo on matte glass instead of a blank hole (and
 * never a "?" placeholder). Load errors swap to the same fallback.
 */
export function SafeImage({ uri, style, resizeMode = 'cover', accessibilityLabel, logoSize = 54 }: {
  uri?: string | null; style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain'; accessibilityLabel?: string; logoSize?: number;
}) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  if (!isLoadableImageUri(uri) || failed) {
    return (
      <LinearGradient colors={[colors.lavender, colors.icy, colors.surfaceSecondary]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={[style as StyleProp<ViewStyle>, { alignItems: 'center', justifyContent: 'center' }]}>
        <Logo size={logoSize} />
      </LinearGradient>
    );
  }
  return (
    <Image source={{ uri: uri.trim() }} style={style} resizeMode={resizeMode}
      accessibilityLabel={accessibilityLabel}
      onError={() => setFailed(true)} />
  );
}

export function ProjectArtwork({ project, height = 120 }: { project: Project; height?: number }) {
  const { colors } = useTheme();
  return (
    <SafeImage uri={project?.thumbnailUrl || project?.logoUrl}
      style={{ height, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary }}
      resizeMode="cover" accessibilityLabel={`${project?.name ?? 'TAJ LABS'} artwork`} />
  );
}

export function ProjectCard({ project, wide }: { project: Project; wide?: boolean }) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { content, isFavorite, toggleFavorite } = useStore();
  const category = (content.categories ?? []).find((c) => c.id === project?.categoryId)?.name;
  const platforms = Array.isArray(project?.supportedPlatforms) ? project.supportedPlatforms : [];
  return (
    <GlassCard onPress={() => safePush(projectHref(project?.id))}
      style={{ padding: spacing.md, gap: 8, width: wide ? '100%' : 240 }}>
      <ProjectArtwork project={project} height={wide ? 150 : 110} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text style={type.heading} numberOfLines={1}>{project?.name || 'TAJ LABS project'}</Text>
          <Text style={type.secondary} numberOfLines={2}>{project?.shortDescription ?? ''}</Text>
        </View>
        <Pressable onPress={safePress(() => toggleFavorite(project.id))} hitSlop={12}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginTop: -8, marginRight: -8 }}
          accessibilityLabel={isFavorite(project.id) ? 'Remove from favorites' : 'Add to favorites'}>
          <Heart size={21} color={isFavorite(project.id) ? colors.violet : colors.textSecondary}
            fill={isFavorite(project.id) ? colors.violet : 'transparent'} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {project.sample ? <Text style={styles.badgeSample}>Sample</Text> : null}
        {category ? <Text style={styles.badge}>{category}</Text> : null}
        {platforms.map((p) => <Text key={String(p)} style={styles.badge}>{String(p)}</Text>)}
        {project.latestVersion ? <Text style={styles.badge}>v{project.latestVersion}</Text> : null}
      </View>
    </GlassCard>
  );
}

export function PrimaryButton({ label, onPress, disabled, loading }: {
  label: string; onPress: () => void; disabled?: boolean; loading?: boolean;
}) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  return (
    <Pressable onPress={safePress(onPress)} disabled={disabled || loading} accessibilityRole="button"
      style={({ pressed }) => ({ opacity: disabled ? 0.45 : pressed ? 0.88 : 1 })}>
      <LinearGradient colors={[...gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={styles.primaryGradient}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>{label}</Text>}
      </LinearGradient>
    </Pressable>
  );
}

export function OfflineBanner() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { offline, error, refresh } = useStore();
  if (!offline && !error) return null;
  return (
    <Pressable onPress={() => { void refresh().catch(() => undefined); }} style={styles.banner}>
      <Text style={{ color: '#7A4A00', fontSize: 13, fontWeight: '600' }}>
        {offline ? 'You are offline. Showing saved content — tap to retry.' : `${error} Tap to retry.`}
      </Text>
    </Pressable>
  );
}

export const formatDate = (iso: unknown) => {
  if (typeof iso !== 'string' || !iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  glass: {
    backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder,
    borderRadius: radius.lg, overflow: 'hidden', ...shadow,
  },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16,
    height: 54, borderRadius: radius.pill, backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder, overflow: 'hidden', ...shadow,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text, height: '100%' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill,
    backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.violet, borderColor: colors.violet },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.sm },
  action: { color: colors.violet, fontWeight: '700', fontSize: 13 },
  empty: { padding: spacing.lg, alignItems: 'center', gap: 10, marginTop: spacing.md },
  primaryBtn: { backgroundColor: colors.violet, paddingHorizontal: 18, paddingVertical: 11, borderRadius: radius.pill, marginTop: 4 },
  primaryGradient: { height: 54, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', ...shadow },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  skel: { height: 14, borderRadius: 7, backgroundColor: colors.surfaceSecondary },
  badge: {
    fontSize: 11, fontWeight: '700', color: colors.violet, backgroundColor: colors.lavender,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill, overflow: 'hidden',
  },
  badgeSample: {
    fontSize: 11, fontWeight: '800', color: '#7A4A00', backgroundColor: '#FFF1D6',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill, overflow: 'hidden',
  },
  banner: {
    backgroundColor: '#FFF4DE', borderWidth: 1, borderColor: '#F3D9A4',
    borderRadius: radius.md, padding: 12, marginBottom: spacing.md,
  },
});
