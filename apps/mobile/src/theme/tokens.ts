/**
 * TAJ LABS design tokens — light (icy-blue matte liquid glass) and dark
 * (deep navy matte glass, logo blues pop) palettes. Components read the
 * active palette via useTheme() (src/theme/ThemeContext.tsx); `colors` /
 * `type` below remain the light defaults for non-component use.
 */
export const lightColors = {
  background: '#F7F8FA', surface: '#FFFFFF', surfaceSecondary: '#F0F2F5',
  text: '#17191D', textSecondary: '#747B86', accent: '#0B5ED7',
  periwinkle: '#1296E8', violet: '#0B5ED7', lavender: '#E3F0FF',
  icy: '#DCEBFF', border: 'rgba(23,25,29,0.08)', glass: 'rgba(255,255,255,0.66)',
  glassBorder: 'rgba(255,255,255,0.85)', success: '#1F9D66', warning: '#D98E04',
  danger: '#D64545',
} as const;

export const darkColors = {
  background: '#071426', surface: '#0D2138', surfaceSecondary: '#122A47',
  text: '#EAF3FF', textSecondary: '#A9BED8', accent: '#4DB2FF',
  periwinkle: '#1296E8', violet: '#2E8FE8', lavender: '#12325C',
  icy: '#0E2C52', border: 'rgba(140,190,255,0.18)', glass: 'rgba(18,44,76,0.66)',
  glassBorder: 'rgba(140,190,255,0.28)', success: '#3ECF8E', warning: '#F5B544',
  danger: '#FF7A7A',
} as const;

export type Palette = { [K in keyof typeof lightColors]: string };
export type ThemeScheme = 'light' | 'dark';
export type ThemePreference = 'system' | ThemeScheme;

export const colors: Palette = lightColors;
export const gradient = ['#1296E8', '#0B5ED7', '#073B7A'] as const;
export const spacing = { xs: 6, sm: 10, md: 16, lg: 22, xl: 32 } as const;
export const radius = { sm: 12, md: 18, lg: 24, xl: 30, pill: 999 } as const;
export const shadow = {
  shadowColor: '#0B4A9E', shadowOpacity: 0.12, shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 }, elevation: 4,
} as const;

export function makeType(c: Palette) {
  return {
    display: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.6, color: c.text },
    title: { fontSize: 20, fontWeight: '800' as const, letterSpacing: -0.4, color: c.text },
    heading: { fontSize: 16, fontWeight: '700' as const, color: c.text },
    body: { fontSize: 15, lineHeight: 22, color: c.text },
    secondary: { fontSize: 13, lineHeight: 19, color: c.textSecondary },
    label: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 0.8, color: c.textSecondary },
  };
}
export type TypeScale = ReturnType<typeof makeType>;
export const type: TypeScale = makeType(lightColors);
