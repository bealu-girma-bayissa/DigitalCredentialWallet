import { Platform } from 'react-native';

export const palette = {
  ink: '#0B1B2B',
  slate: '#30465F',
  mist: '#7B8CA2',
  cloud: '#AAB7C7',
  frost: '#E8EDF4',
  paper: '#F7F9FC',
  white: '#FFFFFF',
  ocean: '#006DCC',
  teal: '#0A9EA8',
  success: '#147D52',
  warning: '#9D6706',
  danger: '#B42318',
  auraBlue: 'rgba(0, 109, 204, 0.13)',
  auraTeal: 'rgba(10, 158, 168, 0.12)',
  auraSlate: 'rgba(48, 70, 95, 0.10)',
};

export const appTheme = {
  colors: {
    background: palette.paper,
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceStrong: palette.white,
    border: 'rgba(123, 140, 162, 0.26)',
    text: palette.ink,
    textMuted: palette.slate,
    textSubtle: palette.mist,
    primary: palette.ocean,
    primarySoft: 'rgba(0, 109, 204, 0.10)',
    secondarySoft: 'rgba(10, 158, 168, 0.12)',
    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,
    tabInactive: '#5F738C',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    screenH: 18,
    screenTop: 10,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    pill: 999,
  },
  typography: {
    familyBody: Platform.select({
      ios: 'Avenir Next',
      android: 'sans-serif',
      default: 'System',
    }),
    familyHeading: Platform.select({
      ios: 'Avenir Next Demi Bold',
      android: 'serif',
      default: 'System',
    }),
    size: {
      caption: 12,
      body: 14,
      bodyLg: 16,
      title: 20,
      hero: 32,
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
  },
  shadow: {
    soft: {
      shadowColor: '#0B1B2B',
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 5 },
      elevation: 5,
    },
    strong: {
      shadowColor: '#0B1B2B',
      shadowOpacity: 0.16,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 10 },
      elevation: 11,
    },
  },
};

export type AppTheme = typeof appTheme;
