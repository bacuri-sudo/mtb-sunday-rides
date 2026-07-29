import { useThemePreference } from './ThemeContext';

export function useColorScheme() {
  const { resolved } = useThemePreference();
  return resolved;
}
