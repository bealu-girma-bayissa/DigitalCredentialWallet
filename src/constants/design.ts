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
  // Advanced Professional Palette
  ink: '#04091A',
  slate: '#0F172A',
  mist: '#64748B',
  cloud: '#94A3B8',
  frost: '#F8FAFC',
  white: '#FFFFFF',

  // Modern HSL Brand Colors (for precise transparency and harmony)
  primary: 'hsl(215, 85%, 15%)',    // Deep Royal Blue
  primaryMid: 'hsl(215, 70%, 25%)',
  primaryLight: 'hsl(215, 60%, 45%)',
  
  accent: 'hsl(35, 95%, 55%)',     // Advanced Gold/Amber
  success: 'hsl(145, 65%, 35%)',   // Secure Green
  danger: 'hsl(0, 75%, 45%)',      // Professional Error Red
  info: 'hsl(200, 80%, 45%)',
  warning: 'hsl(38, 90%, 50%)',

  // Elite Glassmorphic Colors
  glassPrimary: 'rgba(15, 23, 42, 0.85)',
  glassWhite: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  glassAccent: 'rgba(212, 175, 55, 0.15)',
};

export const appTheme = {
  colors: {
    background: '#F1F5F9',
    surface: palette.white,
    surfaceGlass: palette.glassWhite,
    surfaceElevated: palette.white,
    surfaceSubtle: '#F8FAFC',
    surfaceStrong: '#E2E8F0',
    
    border: 'rgba(15, 23, 42, 0.08)',
    borderStrong: 'rgba(15, 23, 42, 0.15)',
    
    text: palette.ink,
    textMuted: palette.slate,
    textSubtle: palette.mist,
    
    primary: palette.primary,
    primaryDeep: 'hsl(215, 90%, 10%)',
    primarySoft: 'rgba(15, 23, 42, 0.06)',
    
    accent: palette.accent,
    accentSoft: 'rgba(245, 158, 11, 0.1)',
    
    success: palette.success,
    successSoft: 'rgba(22, 101, 52, 0.08)',
    
    warning: palette.warning,
    warningSoft: 'rgba(180, 83, 9, 0.08)',
    
    danger: palette.danger,
    dangerSoft: 'rgba(153, 27, 27, 0.08)',
    
    info: palette.info,
    infoSoft: 'rgba(14, 165, 233, 0.08)',
    
    // Offline status & Connectivity
    offline: '#6366F1',
    syncing: '#F59E0B',
    
    // Navigation
    tabInactive: '#94A3B8',
    tabActive: palette.primary,
  },
  layout: {
    window: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
    isSmallDevice: SCREEN_WIDTH < 375,
    isTablet: SCREEN_WIDTH >= 768,
    maxWidth: 1100,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    screenH: 24,
  },
  radius: {
    xs: 8,
    sm: 12,
    md: 18,
    lg: 24,
    xl: 32,
    pill: 999,
  },
  typography: {
    familyBody: Platform.select({
      ios: 'System',
      android: 'System',
      web: 'system-ui, sans-serif',
    }),
    size: {
      caption: 12,
      body: 14,
      bodyMd: 16,
      bodyLg: 18,
      title: 20,
      titleMd: 24,
      titleLg: 32,
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '900' as const,
    },
  },
  shadows: {
    soft: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    premium: {
      shadowColor: palette.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 8,
    },
    inner: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    }
  },
};

export type AppTheme = typeof appTheme;
