import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as Localization from 'expo-localization';

import { en, type TranslationKey, type Translations } from '@/lib/i18n/en';
import { pt } from '@/lib/i18n/pt';

export type LanguagePreference = 'system' | 'pt' | 'en';
export type Language = 'pt' | 'en';

const STORAGE_KEY = 'language';

const dictionaries: Record<Language, Translations> = { en, pt };

// Static HTML is rendered on a server with no access to the browser locale, so
// it is always 'pt' (the default). The first client render during static
// hydration is forced to match the SSR output, then flipped to the real
// preference right after mount (same pattern as ThemeContext).
const isStaticHydration =
  Platform.OS === 'web' &&
  typeof globalThis !== 'undefined' &&
  (globalThis as unknown as { __EXPO_ROUTER_HYDRATE__?: boolean }).__EXPO_ROUTER_HYDRATE__ === true;

function getSystemLanguage(): Language {
  try {
    const code = Localization.getLocales()[0]?.languageCode ?? '';
    return code.toLowerCase().startsWith('pt') ? 'pt' : 'en';
  } catch {
    return 'en';
  }
}

type Store = {
  preference: LanguagePreference;
  setPreference: (p: LanguagePreference) => void;
  language: Language;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<Store>({
  preference: 'system',
  setPreference: () => {},
  language: 'pt',
  t: (key) => dictionaries.pt[key],
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<LanguagePreference>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'pt' || stored === 'en' || stored === 'system') return stored;
    } catch {}
    return 'system';
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, preference); } catch {}
  }, [preference]);

  const [hydrated, setHydrated] = useState(!isStaticHydration);
  useEffect(() => {
    if (!isStaticHydration) return;
    const raf = requestAnimationFrame(() => setHydrated(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const language = useMemo<Language>(() => {
    if (!hydrated) return 'pt';
    return preference === 'system' ? getSystemLanguage() : preference;
  }, [preference, hydrated]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
  }, [language]);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>): string => {
      let str: string = dictionaries[language][key];
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          str = str.replaceAll(`{{${k}}}`, String(v));
        }
      }
      return str;
    },
    [language]
  );

  const setPreference = useCallback((p: LanguagePreference) => {
    setPreferenceState(p);
  }, []);

  const value = useMemo(
    () => ({ preference, setPreference, language, t }),
    [preference, setPreference, language, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Store {
  return useContext(I18nContext);
}
