export const colors = {
  background: '#F7F8FA', surface: '#FFFFFF', surfaceSecondary: '#F0F2F5',
  text: '#17191D', textSecondary: '#747B86', accent: '#648BFF',
  periwinkle: '#8292FF', violet: '#8058EF', lavender: '#E9E7FF',
  icy: '#DCEBFF', border: 'rgba(23,25,29,0.08)', glass: 'rgba(255,255,255,0.72)',
  glassBorder: 'rgba(255,255,255,0.85)', success: '#1F9D66', warning: '#D98E04',
  danger: '#D64545',
} as const;
export const gradient = ['#648BFF', '#8292FF', '#8058EF'] as const;
export const spacing = { xs: 6, sm: 10, md: 16, lg: 22, xl: 32 } as const;
export const radius = { sm: 12, md: 18, lg: 24, xl: 30, pill: 999 } as const;
export const shadow = {
  shadowColor: '#5A67A8', shadowOpacity: 0.12, shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 }, elevation: 4,
} as const;
export const type = {
  display: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.6, color: colors.text },
  title: { fontSize: 22, fontWeight: '800' as const, letterSpacing: -0.4, color: colors.text },
  heading: { fontSize: 17, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  secondary: { fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  label: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 0.8, color: colors.textSecondary },
};
