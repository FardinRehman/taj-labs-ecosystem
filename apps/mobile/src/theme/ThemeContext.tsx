import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useStore } from '../store/AppStore';
import {
  darkColors, lightColors, makeType,
  type Palette, type ThemePreference, type ThemeScheme, type TypeScale,
} from './tokens';

interface Theme {
  /** Resolved scheme actually rendered. */
  scheme: ThemeScheme;
  /** User choice: follow system, or forced light/dark (persisted in prefs). */
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  colors: Palette;
  type: TypeScale;
}

const Ctx = createContext<Theme | null>(null);

export const useTheme = () => {
  const t = useContext(Ctx);
  if (!t) throw new Error('useTheme outside ThemeProvider');
  return t;
};

/**
 * Light/dark theme for the whole app. Default follows the system colour
 * scheme (app.json userInterfaceStyle: automatic); the user's choice is
 * persisted with the other preferences in AsyncStorage via AppStore.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { prefs, setPrefs } = useStore();
  const system = useColorScheme();
  const preference: ThemePreference =
    prefs?.theme === 'light' || prefs?.theme === 'dark' ? prefs.theme : 'system';
  const scheme: ThemeScheme =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  const value = useMemo<Theme>(() => {
    const colors = scheme === 'dark' ? darkColors : lightColors;
    return {
      scheme,
      preference,
      setPreference: (p) => setPrefs({ theme: p }),
      colors,
      type: makeType(colors),
    };
  }, [scheme, preference, setPrefs]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
