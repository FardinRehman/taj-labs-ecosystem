import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../store/AppStore';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  useEffect(() => { SplashScreen.hideAsync().catch(() => undefined); }, []);
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="project/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="releases" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="collections" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="announcements" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="feedback" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
