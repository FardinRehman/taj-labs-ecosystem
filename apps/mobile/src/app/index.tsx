import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Logo, WaveBackground } from '../components/ui';
import { useStore } from '../store/AppStore';
import { spacing, type } from '../theme/tokens';

/** Branded splash / entry gate. */
export default function Splash() {
  const { ready, onboardingComplete } = useStore();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 650, useNativeDriver: true }).start();
  }, [fade]);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      router.replace(onboardingComplete ? '/(tabs)' : '/onboarding');
    }, 900);
    return () => clearTimeout(t);
  }, [ready, onboardingComplete]);
  return (
    <View style={styles.root}>
      <WaveBackground />
      <Animated.View style={{ opacity: fade, alignItems: 'center', gap: spacing.md }}>
        <Logo size={104} />
        <Text style={type.display}>TAJ LABS</Text>
        <Text style={type.secondary}>Your Projects. One Ecosystem.</Text>
      </Animated.View>
    </View>
  );
}
const styles = StyleSheet.create({ root: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
