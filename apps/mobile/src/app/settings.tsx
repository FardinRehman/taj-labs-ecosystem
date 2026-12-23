import Constants from 'expo-constants';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Chip, GlassCard, LogoFull } from '../components/ui';
import { openExternalUrl, safePush } from '../lib/safe';
import { useStore } from '../store/AppStore';
import { spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

function Row({ label, detail, onPress, right }: {
  label: string; detail?: string; onPress?: () => void; right?: React.ReactNode;
}) {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={type.body}>{label}</Text>
        {detail ? <Text style={type.secondary}>{detail}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

export default function Settings() {
  const { colors, type, preference, setPreference } = useTheme();
  const styles = makeStyles(colors, type);
  const { prefs, setPrefs, clearCache, configured, refresh } = useStore();
  const [cleared, setCleared] = useState(false);
  const version = Constants.expoConfig?.version ?? '1.0.4';
  const open = (url: string) => openExternalUrl(url);
  return (
    <Screen title="Settings" back tabPad={false}>
      <Text style={styles.groupLabel}>PREFERENCES</Text>
      <GlassCard style={{ paddingHorizontal: spacing.md }}>
        <View style={{ paddingVertical: 14, gap: 10 }}>
          <View>
            <Text style={type.body}>Appearance</Text>
            <Text style={type.secondary}>
              Light or dark matte liquid glass. System follows your phone.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['system', 'light', 'dark'] as const).map((p) => (
              <Chip key={p} label={p === 'system' ? 'System' : p === 'light' ? 'Light' : 'Dark'}
                active={preference === p} onPress={() => setPreference(p)} />
            ))}
          </View>
        </View>
        <Row label="Notifications" detail="Release and announcement alerts"
          right={<Switch value={Boolean(prefs?.notifications)} trackColor={{ true: colors.violet }}
            onValueChange={(v) => setPrefs({ notifications: v })} />} />
        <Row label="Preview content"
          detail="Off by default. Shows clearly-labelled sample projects so you can see the design populated before the backend is connected."
          right={<Switch value={Boolean(prefs?.previewContent)} trackColor={{ true: colors.violet }}
            onValueChange={(v) => setPrefs({ previewContent: v })} />} />
      </GlassCard>

      <Text style={styles.groupLabel}>DATA</Text>
      <GlassCard style={{ paddingHorizontal: spacing.md }}>
        <Row label="Backend connection"
          detail={configured ? 'Appwrite configured — published content syncs from the Admin Control Center.'
            : 'Appwrite not configured yet. Add the public EXPO_PUBLIC_ values from .env.example.'} />
        <Row label="Refresh content" detail="Check Appwrite for newly published projects"
          onPress={() => {
            void refresh(true)
              .then(() => Alert.alert('Content refreshed', 'You are seeing the latest published content.'))
              .catch(() => Alert.alert('Refresh failed', 'Please check your connection and try again.'));
          }} />
        <Row label="Clear local cache" detail={cleared ? 'Cache cleared.' : 'Removes cached project metadata on this device.'}
          onPress={() => {
            clearCache()
              .then(() => setCleared(true))
              .catch(() => Alert.alert('Could not clear cache', 'Please try again.'));
          }} />
      </GlassCard>

      <Text style={styles.groupLabel}>ABOUT TAJ LABS</Text>
      <GlassCard style={{ padding: spacing.md, gap: spacing.sm }}>
        <View style={{ alignItems: 'center', gap: spacing.xs }}>
          <LogoFull size={170} />
          <Text style={type.secondary}>Your Projects. One Ecosystem.</Text>
          <Text style={type.secondary}>Version {version}</Text>
        </View>
        <Text style={type.body}>
          Taj Labs is a personal developer ecosystem to discover, explore, download and
          follow software projects — managed once in the Admin Control Center and
          published everywhere.
        </Text>
      </GlassCard>
      <GlassCard style={{ paddingHorizontal: spacing.md, marginTop: spacing.md }}>
        <Row label="GitHub" detail="github.com/FardinRehman/Taj-Labs"
          onPress={() => open('https://github.com/FardinRehman/Taj-Labs')} />
        <Row label="Website" detail="taj-labs-ecosystem.vercel.app"
          onPress={() => open('https://taj-labs-ecosystem.vercel.app')} />
        <Row label="Contact" detail="Feedback & Suggestions in the app"
          onPress={() => safePush('/feedback')} />
        <Row label="Privacy Policy" detail="taj-labs-ecosystem.vercel.app/privacy"
          onPress={() => open('https://taj-labs-ecosystem.vercel.app/privacy')} />
        <Row label="Terms of Use" detail="taj-labs-ecosystem.vercel.app/terms"
          onPress={() => open('https://taj-labs-ecosystem.vercel.app/terms')} />
      </GlassCard>
      <Text style={[type.secondary, { textAlign: 'center', marginTop: spacing.lg }]}>
        TAJ LABS — Rehman's Projects. One Ecosystem.
      </Text>
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  groupLabel: { ...type.label, marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
});
