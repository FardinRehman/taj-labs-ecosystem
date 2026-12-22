/**
 * TAJ LABS design tokens — single source of truth for the light
 * lavender / icy-blue liquid-glass identity shared with the Android app.
 * Mirrored as CSS variables / Tailwind theme values in src/index.css.
 */
export const tokens = {
  color: {
    background: '#F7F8FC',
    surface: '#FFFFFF',
    surfaceSecondary: '#F1F2FA',
    textPrimary: '#202132',
    textSecondary: '#777B90',
    accentBlue: '#648BFF',
    accentPeriwinkle: '#8292FF',
    accentViolet: '#8058EF',
    lavender: '#E9E7FF',
    border: 'rgba(255,255,255,0.65)',
  },
  radius: { card: '1.25rem', control: '0.75rem', pill: '999px' },
  shadow: {
    glass: '0 18px 45px rgba(100,116,220,0.14), inset 0 1px 0 rgba(255,255,255,0.8)',
    soft: '0 8px 28px rgba(100,116,220,0.10)',
  },
  gradient: 'linear-gradient(120deg,#648BFF 0%,#8292FF 45%,#8058EF 100%)',
} as const;
