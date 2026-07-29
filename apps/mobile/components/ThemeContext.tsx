import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';
import { appColors } from '@/constants/Theme';

type ThemePreference = 'light' | 'dark' | 'system';
type ResolvedScheme = 'light' | 'dark';

const STORAGE_KEY = 'theme-preference';

function getSystemScheme(): ResolvedScheme {
  if (typeof window === 'undefined') return 'light';
  if (typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolve(pref: ThemePreference): ResolvedScheme {
  return pref === 'system' ? getSystemScheme() : pref;
}

type Store = {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  resolved: ResolvedScheme;
};

const ThemeContext = createContext<Store>({
  preference: 'system',
  setPreference: () => {},
  resolved: 'light',
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useRNColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    } catch {}
    return 'system';
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, preference); } catch {}
  }, [preference]);

  const resolved = useMemo(() => {
    if (preference === 'system') {
      return systemScheme === 'dark' ? 'dark' : 'light';
    }
    return preference;
  }, [preference, systemScheme]);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
  }, []);

  const value = useMemo(() => ({ preference, setPreference, resolved }), [preference, setPreference, resolved]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.backgroundColor = appColors[resolved].background;
    document.documentElement.style.backgroundColor = appColors[resolved].background;
  }, [resolved]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemePreference(): Store {
  return useContext(ThemeContext);
}
