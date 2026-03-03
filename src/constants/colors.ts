import { appTheme, palette } from './design';

export const colors = {
  primary: appTheme.colors.primary,
  primaryLight: appTheme.colors.primarySoft,
  primaryDark: '#0059A6',

  success: appTheme.colors.success,
  successLight: '#E8F7F1',
  warning: appTheme.colors.warning,
  warningLight: '#FFF5E5',
  error: appTheme.colors.danger,
  errorLight: '#FEECEB',

  white: palette.white,
  background: appTheme.colors.background,
  cardBackground: appTheme.colors.surfaceStrong,

  textPrimary: appTheme.colors.text,
  textSecondary: appTheme.colors.textMuted,
  textTertiary: appTheme.colors.textSubtle,
  textInverse: palette.white,

  border: appTheme.colors.border,
  borderLight: '#EEF3F8',

  tabActive: appTheme.colors.primary,
  tabInactive: appTheme.colors.tabInactive,
};
