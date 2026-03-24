import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive scaling helpers
const scale = SCREEN_WIDTH / 375; // Based on standard iPhone width
export const normalize = (size: number) => {
  if (Platform.OS === 'web') {
    const clampedScale = Math.min(Math.max(scale, 0.95), 1.1);
    return Math.round(size * clampedScale);
  }

  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }

  return Math.max(Math.round(newSize) - 2, size - 1);
};

export const palette = {
  // National Credentials Wallet - Premium Palette
  ink: '#0A1128',
  slate: '#1B263B',
  mist: '#415A77',
  cloud: '#778DA9',
  frost: '#E0E1DD',
  paper: '#F8F9FA',
  white: '#FFFFFF',

  // Brand - Deep Professional Teal & Royal Blue
  brandPrimary: '#005F6B',
  brandSecondary: '#003554',
  brandAccent: '#FF9F1C',
  brandSuccess: '#2D6A4F',
  brandDanger: '#BC4749',
  brandInfo: '#2A9D8F',
  brandWarning: '#F4A261',

  // National - Elite Colors
  royal: '#002855',
  gold: '#D4AF37',
  emerald: '#065535',
  burgundy: '#800020',

  // Ethiopian Flag (Muted for Professional UI)
  flagGreen: '#2D6A4F',
  flagYellow: '#FFB627',
  flagRed: '#BC4749',

  // Auras & Surfaces
  auraTeal: 'rgba(0, 95, 107, 0.08)',
  auraBlue: 'rgba(0, 53, 84, 0.08)',
  auraGold: 'rgba(255, 159, 28, 0.08)',
  surfaceSubtle: '#F8F9FA',
  surfaceCard: '#FFFFFF',
};

export const appTheme = {
  colors: {
    // ... rest of colors stay same
    background: '#F1F4F8',
    surface: palette.white,
    surfaceElevated: palette.white,
    surfaceSubtle: palette.surfaceSubtle,
    surfaceStrong: '#E9ECEF',
    border: 'rgba(0, 53, 84, 0.08)',
    borderStrong: 'rgba(0, 53, 84, 0.15)',
    text: '#0A1128',
    textMuted: '#495057',
    textSubtle: '#6C757D',
    primary: palette.brandPrimary,
    primaryDeep: palette.brandSecondary,
    primarySoft: palette.auraTeal,
    accent: palette.brandAccent,
    accentSoft: palette.auraGold,
    accentBright: '#FFAE3D',
    success: palette.brandSuccess,
    successSoft: 'rgba(45, 106, 79, 0.1)',
    warning: palette.brandWarning,
    warningSoft: 'rgba(244, 162, 97, 0.1)',
    danger: palette.brandDanger,
    dangerSoft: 'rgba(188, 71, 73, 0.1)',
    info: palette.brandInfo,
    tabInactive: '#A5AAB5',
    // Modern Gradient
    gradient: [palette.brandPrimary, palette.brandSecondary],
  },
  layout: {
    window: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
    isSmallDevice: SCREEN_WIDTH < 375,
    isTablet: SCREEN_WIDTH >= 768,
    maxWidth: 1100,
    authMaxWidth: 520,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
    screenH: 24, 
    screenTop: 20,
  },
  radius: {
    xs: 6,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    pill: 999,
  },
  typography: {
    familyBody: Platform.select({
      ios: 'System',
      android: 'System',
      web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      default: 'System',
    }),
    familyHeading: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      web: '"Georgia", "Times New Roman", serif',
      default: 'System',
    }),
    size: {
      caption: 12,
      captionMd: 13,
      body: 14,
      bodyMd: 16,
      bodyLg: 18,
      title: 20,
      titleMd: 24,
      titleLg: 28,
      hero: 36,
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '900' as const,
    },
  },
  shadow: {
    xs: {
      shadowColor: '#002855',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    soft: {
      shadowColor: '#002855',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    medium: {
      shadowColor: '#002855',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
      elevation: 8,
    },
    strong: {
      shadowColor: '#002855',
      shadowOffset: { width: 0, height: 20 },
      shadowOpacity: 0.15,
      shadowRadius: 30,
      elevation: 12,
    },
  },
};

export type AppTheme = typeof appTheme;
