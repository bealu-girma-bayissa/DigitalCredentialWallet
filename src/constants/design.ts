import { Platform } from 'react-native';

export const palette = {
  // Core neutrals
  ink: '#0D1B2A',
  slate: '#2C3E50',
  mist: '#6B7C93',
  cloud: '#A8B8CC',
  frost: '#E4ECF5',
  paper: '#F5F8FC',
  white: '#FFFFFF',

  // Brand
  ocean: '#1A6FE8',
  oceanDeep: '#1258C4',
  teal: '#0ABFCC',
  tealDeep: '#089AAA',

  // Semantic
  success: '#0F9D6A',
  successDeep: '#0A7A52',
  warning: '#E07B00',
  warningDeep: '#B86500',
  danger: '#D93025',
  dangerDeep: '#B02419',

  // Soft auras
  auraBlue: 'rgba(26, 111, 232, 0.10)',
  auraTeal: 'rgba(10, 191, 204, 0.10)',
  auraSuccess: 'rgba(15, 157, 106, 0.10)',
  auraWarning: 'rgba(224, 123, 0, 0.10)',
  auraDanger: 'rgba(217, 48, 37, 0.10)',
};

export const appTheme = {
  colors: {
    background: palette.paper,
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: 'rgba(107, 124, 147, 0.18)',
    borderStrong: 'rgba(107, 124, 147, 0.32)',
    text: palette.ink,
    textMuted: palette.slate,
    textSubtle: palette.mist,
    primary: palette.ocean,
    primaryDeep: palette.oceanDeep,
    primarySoft: palette.auraBlue,
    teal: palette.teal,
    tealSoft: palette.auraTeal,
    success: palette.success,
    successSoft: palette.auraSuccess,
    warning: palette.warning,
    warningSoft: palette.auraWarning,
    danger: palette.danger,
    dangerSoft: palette.auraDanger,
    tabInactive: '#7A8FA6',
    // Gradient stops (used as plain colors in RN)
    gradientStart: '#1A6FE8',
    gradientEnd: '#0ABFCC',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    screenH: 20,
    screenTop: 12,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,
    xxl: 28,
    pill: 999,
  },
  typography: {
    familyBody: Platform.select({
      ios: 'SF Pro Text',
      android: 'Roboto',
      default: 'System',
    }),
    familyHeading: Platform.select({
      ios: 'SF Pro Display',
      android: 'Roboto',
      default: 'System',
    }),
    size: {
      caption: 11,
      captionMd: 12,
      body: 14,
      bodyMd: 15,
      bodyLg: 16,
      title: 20,
      titleLg: 24,
      hero: 30,
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '800' as const,
    },
  },
  shadow: {
    xs: {
      shadowColor: '#0D1B2A',
      shadowOpacity: 0.05,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    soft: {
      shadowColor: '#0D1B2A',
      shadowOpacity: 0.08,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },
    medium: {
      shadowColor: '#0D1B2A',
      shadowOpacity: 0.12,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
      elevation: 8,
    },
    strong: {
      shadowColor: '#0D1B2A',
      shadowOpacity: 0.18,
      shadowRadius: 28,
      shadowOffset: { width: 0, height: 12 },
      elevation: 14,
    },
    colored: {
      shadowColor: '#1A6FE8',
      shadowOpacity: 0.30,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
  },
};

export type AppTheme = typeof appTheme;
