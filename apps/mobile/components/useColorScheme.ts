import { useThemePreference } from './ThemeContext';

export const useColorScheme = () => {
  const { resolved } = useThemePreference();
  return resolved;
};
