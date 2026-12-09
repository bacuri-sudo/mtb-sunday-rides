import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, useColorScheme as useRNColorScheme } from 'react-native';
import { appColors } from '@/constants/Theme';

type ThemePreference = 'light' | 'dark' | 'system';
type ResolvedScheme = 'light' | 'dark';

const STORAGE_KEY = 'theme-preference';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// Static HTML is rendered on a server with no matchMedia, so it is always
// 'light'. React does not reliably patch react-navigation's inline styles
// (tab bar / scene) during the hydration commit, which leaves the light SSR
// styles in place until something triggers a re-render. To avoid that, the
// first client render during static hydration is forced to match the SSR
// output ('light'), then flipped to the real scheme right after mount so a
// normal post-hydration commit applies the theme everywhere.
const isStaticHydration =
  Platform.OS === 'web' &&
  typeof globalThis !== 'undefined' &&
  (globalThis as unknown as { __EXPO_ROUTER_HYDRATE__?: boolean }).__EXPO_ROUTER_HYDRATE__ === true;

function getSystemScheme(): ResolvedScheme {
  if (typeof window === 'undefined') return 'light';
  if (typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

function useSystemScheme(): ResolvedScheme {
  // Hooks must run unconditionally: use the platform's color scheme hook on
  // native, and read matchMedia directly on web (react-native-web only
  // updates the Appearance value on *change* events, so the initial value
  // stays "light" when the page loads already in dark mode).
  const rnScheme = useRNColorScheme();
  const isWeb = Platform.OS === 'web';
  const [scheme, setScheme] = useState<ResolvedScheme>(getSystemScheme);
  useEffect(() => {
    if (!isWeb) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(DARK_QUERY);
    const apply = () => setScheme(mq.matches ? 'dark' : 'light');
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [isWeb]);
  return isWeb ? scheme : rnScheme === 'dark' ? 'dark' : 'light';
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
  const systemScheme = useSystemScheme();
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

  const [hydrated, setHydrated] = useState(!isStaticHydration);
  useEffect(() => {
    if (!isStaticHydration) return;
    // Flip after the next paint so the hydration commit renders 'light'
    // (matching SSR) and this update lands as a normal post-hydration commit.
    const raf = requestAnimationFrame(() => setHydrated(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const resolved = useMemo(() => {
    if (!hydrated) return 'light';
    return preference === 'system' ? systemScheme : preference;
  }, [preference, systemScheme, hydrated]);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
  }, []);

  const value = useMemo(() => ({ preference, setPreference, resolved }), [preference, setPreference, resolved]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const bg = appColors[resolved].background;
    document.body.style.backgroundColor = bg;
    document.documentElement.style.backgroundColor = bg;
    document.documentElement.style.setProperty('--sr-bg', bg);
    document.documentElement.style.colorScheme = resolved;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', bg);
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
