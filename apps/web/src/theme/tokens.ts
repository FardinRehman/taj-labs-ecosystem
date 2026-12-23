/**
 * TAJ LABS design tokens — single source of truth for the light
 * icy-blue / logo-blue liquid-glass identity shared with the Android app.
 * Mirrored as CSS variables / Tailwind theme values in src/index.css.
 */
export const tokens = {
  color: {
    background: '#F7F8FC',
    surface: '#FFFFFF',
    surfaceSecondary: '#F1F2FA',
    textPrimary: '#202132',
    textSecondary: '#777B90',
    accentBlue: '#0B5ED7',
    accentPeriwinkle: '#1296E8',
    accentViolet: '#0B5ED7',
    lavender: '#E3F0FF',
    border: 'rgba(255,255,255,0.65)',
  },
  radius: { card: '1.25rem', control: '0.75rem', pill: '999px' },
  shadow: {
    glass: '0 18px 45px rgba(11, 94, 215,0.14), inset 0 1px 0 rgba(255,255,255,0.8)',
    soft: '0 8px 28px rgba(11, 94, 215,0.10)',
  },
  gradient: 'linear-gradient(120deg,#1296E8 0%,#0B5ED7 55%,#073B7A 100%)',
} as const;
