import { appTheme } from './design';

export const typography = {
  fontFamily: appTheme.typography.familyBody,
  headingFamily: appTheme.typography.familyHeading,

  fontSize: {
    xs: appTheme.typography.size.caption,
    sm: 13,
    md: appTheme.typography.size.body,
    lg: 15,
    xl: appTheme.typography.size.bodyLg,
    xxl: appTheme.typography.size.title,
    xxxl: 24,
    display: appTheme.typography.size.hero,
  },

  fontWeight: {
    regular: appTheme.typography.weight.regular,
    medium: appTheme.typography.weight.medium,
    semibold: appTheme.typography.weight.semibold,
    bold: appTheme.typography.weight.bold,
  },
};
