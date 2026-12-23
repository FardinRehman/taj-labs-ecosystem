import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LogoFull, WaveBackground } from '../components/ui';
import { safeReplace } from '../lib/safe';
import { useStore } from '../store/AppStore';
import { spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

/** Branded splash / entry gate. */
export default function Splash() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { ready, onboardingComplete } = useStore();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 650, useNativeDriver: true }).start();
  }, [fade]);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      safeReplace(onboardingComplete ? '/(tabs)' : '/onboarding');
    }, 900);
    return () => clearTimeout(t);
  }, [ready, onboardingComplete]);
  return (
    <View style={styles.root}>
      <WaveBackground />
      <Animated.View style={{ opacity: fade, alignItems: 'center', gap: spacing.md }}>
        <LogoFull size={230} />
        <Text style={type.secondary}>Your Projects. One Ecosystem.</Text>
      </Animated.View>
    </View>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({ root: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
