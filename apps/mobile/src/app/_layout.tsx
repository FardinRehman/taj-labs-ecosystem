import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Text, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppErrorBoundary, ErrorFallback } from '../components/ErrorFallback';
import { AppProvider } from '../store/AppStore';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';

// Cap system font-scale amplification: with a large Android font size the
// whole UI overflowed (cut-off tagline, one-letter-per-line category names,
// overlapping tab labels). 1.15 still respects accessibility scaling a
// little while keeping every layout inside a 360px-wide screen.
const textDefaults = { maxFontSizeMultiplier: 1.15 };
(Text as any).defaultProps = { ...((Text as any).defaultProps ?? {}), ...textDefaults };
(TextInput as any).defaultProps = { ...((TextInput as any).defaultProps ?? {}), ...textDefaults };

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/**
 * Expo Router error boundary for the root layout: a render error anywhere
 * below shows the branded recovery screen instead of closing the app.
 * The Stack also gets unstable_screenErrorBoundary so a single screen
 * error keeps the navigator mounted.
 */
export { ErrorFallback as ErrorBoundary };

function ThemedStack() {
  const { scheme, colors } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        unstable_screenErrorBoundary={ErrorFallback}
        screenOptions={{
          headerShown: false, animation: 'fade',
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="project/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="releases" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="collections" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="announcements" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="feedback" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => { SplashScreen.hideAsync().catch(() => undefined); }, []);
  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
        <AppProvider>
          <ThemeProvider>
            <ThemedStack />
          </ThemeProvider>
        </AppProvider>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}
