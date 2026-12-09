import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useSegments } from 'expo-router';
import Head from 'expo-router/head';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { ThemeProvider as AppThemeProvider } from '@/components/ThemeContext';
import { I18nProvider, useI18n } from '@/components/I18nContext';
import { AgentationWrapper } from '@/components/AgentationWrapper';
import { appColors, fonts } from '@/constants/Theme';

// Google Fonts for the Santa Rita design system
import { Staatliches_400Regular } from '@expo-google-fonts/staatliches';
import {
  SpaceMono_400Regular,
  SpaceMono_400Regular_Italic,
  SpaceMono_700Bold,
} from '@expo-google-fonts/space-mono';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Staatliches_400Regular,
    SpaceMono_400Regular,
    SpaceMono_400Regular_Italic,
    SpaceMono_700Bold,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  // Register the PWA service worker on production web builds only.
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <AppThemeProvider>
      <I18nProvider>
        <RootLayoutNav />
      </I18nProvider>
    </AppThemeProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const segments = useSegments();
  const isFullBleed = segments[0] === 'trail';

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {Platform.OS === 'web' && (
        <>
          <Head>
            <title>Rebas</title>
            <meta name="description" content={t('metaDescription')} />
          </Head>
          <div
            className={
              isFullBleed
                ? 'ios-pwa-top-fix ios-pwa-top-fix--full-bleed'
                : 'ios-pwa-top-fix'
            }
            aria-hidden="true"
          />
        </>
      )}
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: appColors[colorScheme].background,
          },
          headerTintColor: appColors[colorScheme].text,
          headerTitleStyle: {
            fontFamily: fonts.mono,
            fontSize: 17,
          },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="trail/[slug]"
          options={{ title: t('trail'), headerBackTitle: t('back') }}
        />
        <Stack.Screen
          name="sandbox"
          options={{ title: 'Sandbox', headerBackTitle: t('back') }}
        />
        <Stack.Screen
          name="maps"
          options={{ title: 'Map providers', headerBackTitle: t('back') }}
        />
      </Stack>
      <AgentationWrapper />
    </ThemeProvider>
  );
}
