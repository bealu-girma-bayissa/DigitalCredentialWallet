import { useAppThemeMode } from '../contexts/ThemeContext';
import { darkTheme, lightTheme, AppTheme } from '../constants/design';

export function useAppTheme(): AppTheme {
  const { isDark } = useAppThemeMode();
  return isDark ? darkTheme : lightTheme;
}
