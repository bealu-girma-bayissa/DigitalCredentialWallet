import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive scaling helpers
const scale = SCREEN_WIDTH / 375;
export const normalize = (size: number) => {
  if (Platform.OS === 'web') {
    const clampedScale = Math.min(Math.max(scale, 0.95), 1.1);
    return Math.round(size * clampedScale);
  }
  const newSize = size * scale;
  return Platform.OS === 'ios' ? Math.round(newSize) : Math.max(Math.round(newSize) - 2, size - 1);
};

export const palette = {
  ink: '#0F172A',
  slate: '#334155',
  mist: '#64748B',
  cloud: '#94A3B8',
  frost: '#F8FAFC',
  white: '#FFFFFF',

  primary: '#0B1B2B',               
  accent: 'hsl(35, 95%, 55%)',     
  success: '#10B981',               
  danger: '#EF4444',                
  warning: '#F59E0B',
  info: '#3B82F6',

  glassPrimary: 'rgba(11, 27, 43, 0.85)',
  glassWhite: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
};

const commonSettings = {
  layout: {
    window: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
    isSmallDevice: SCREEN_WIDTH < 375,
    isTablet: SCREEN_WIDTH >= 768,
    maxWidth: 1100,
  },
  spacing: {
    xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, screenH: 24,
  },
  radius: {
    xs: 8, sm: 12, md: 16, lg: 20, xl: 28, pill: 999,
  },
  typography: {
    familyBody: Platform.select({ ios: 'System', android: 'System', web: 'Inter, system-ui, sans-serif' }),
    size: { caption: 12, body: 14, bodyMd: 16, bodyLg: 18, title: 20, titleMd: 24, titleLg: 32 },
    weight: { regular: '400' as const, medium: '500' as const, semibold: '600' as const, bold: '700' as const, heavy: '900' as const },
  },
  shadows: {
    soft: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
    premium: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 5 },
    inner: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 4 }
  },
};

export const lightTheme = {
  ...commonSettings,
  dark: false,
  colors: {
    background: '#F8F9FA',
    surface: palette.white,
    surfaceGlass: palette.glassWhite,
    surfaceElevated: palette.white,
    surfaceSubtle: '#F1F5F9',
    surfaceStrong: '#E2E8F0',
    border: 'rgba(15, 23, 42, 0.06)',
    borderStrong: 'rgba(15, 23, 42, 0.12)',
    text: palette.ink,
    textMuted: palette.slate,
    textSubtle: palette.mist,
    primary: palette.primary,
    primaryDeep: '#050D16',
    primarySoft: 'rgba(11, 27, 43, 0.05)',
    accent: palette.accent,
    accentSoft: 'rgba(245, 158, 11, 0.1)',
    success: palette.success,
    successSoft: '#EEFBF6',
    warning: palette.warning,
    warningSoft: '#FFFBEB',
    danger: palette.danger,
    dangerSoft: '#FEF2F2',
    info: palette.info,
    infoSoft: '#EFF6FF',
    tabInactive: '#94A3B8',
    tabActive: palette.primary,
  },
};

export const darkTheme = {
  ...commonSettings,
  dark: true,
  colors: {
    background: '#04070B',
    surface: '#0B121A',
    surfaceGlass: 'rgba(11, 18, 26, 0.85)',
    surfaceElevated: '#131C26',
    surfaceSubtle: '#0F1721',
    surfaceStrong: '#1A242F',
    border: 'rgba(255, 255, 255, 0.06)',
    borderStrong: 'rgba(255, 255, 255, 0.12)',
    text: '#F1F5F9',
    textMuted: '#94A3B8',
    textSubtle: '#64748B',
    primary: '#1E293B',
    primaryDeep: '#0F172A',
    primarySoft: 'rgba(255, 255, 255, 0.05)',
    accent: palette.accent,
    accentSoft: 'rgba(245, 158, 11, 0.1)',
    success: '#10B981',
    successSoft: 'rgba(16, 185, 129, 0.1)',
    warning: palette.warning,
    warningSoft: 'rgba(245, 158, 11, 0.1)',
    danger: palette.danger,
    dangerSoft: 'rgba(239, 68, 68, 0.1)',
    info: palette.info,
    infoSoft: 'rgba(59, 130, 246, 0.1)',
    tabInactive: '#475569',
    tabActive: '#F1F5F9',
  },
  shadows: {
    soft: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4, elevation: 4 },
    premium: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.6, shadowRadius: 15, elevation: 10 },
    inner: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 }
  },
};

// Legacy support for appTheme (defaults to lightTheme)
export const appTheme = lightTheme;
export type AppTheme = typeof lightTheme;
