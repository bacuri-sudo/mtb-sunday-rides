import { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Bell, BellOff, ExternalLink, Monitor, Moon, Sun } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { BodyM, Heading2, Heading3, PillButton } from '@/components/Themed';
import { colors as dsColors, spacing } from '@/constants/Theme';
import { useThemePreference } from '@/components/ThemeContext';
import { useI18n } from '@/components/I18nContext';
import {
  getPushStatus,
  subscribeToPush,
  syncPushLanguage,
  unsubscribeFromPush,
  type PushStatus,
} from '@/lib/push';

type Section =
  | { slug: string; title: string; content: string }
  | { url: string; title: string; content: string };

export default function MoreScreen() {
  const router = useRouter();
  const { preference, setPreference } = useThemePreference();
  const {
    t,
    language,
    preference: languagePreference,
    setPreference: setLanguagePreference,
  } = useI18n();

  const [pushStatus, setPushStatus] = useState<PushStatus>('loading');
  const [pushBusy, setPushBusy] = useState(false);
  const [pushError, setPushError] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let active = true;
    getPushStatus().then(status => {
      if (active) setPushStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || pushStatus !== 'subscribed') return;
    syncPushLanguage(language);
  }, [language, pushStatus]);

  async function handleTogglePush(enable: boolean) {
    if (pushBusy) return;
    setPushBusy(true);
    setPushError(null);
    try {
      const next = enable ? await subscribeToPush(language) : await unsubscribeFromPush();
      setPushStatus(next);
    } catch {
      setPushError(t('notificationsError'));
    } finally {
      setPushBusy(false);
    }
  }

  const sections: Section[] = [
    { slug: 'recommendations', title: t('recommendations'), content: t('recommendationsDesc') },
    {
      slug: 'how-to-participate',
      title: t('howToParticipate'),
      content: t('howToParticipateDesc'),
    },
    { slug: 'trailheads', title: t('trailheads'), content: t('trailheadsDesc') },
    { slug: 'about', title: t('about'), content: t('aboutDesc') },
    {
      slug: 'contact',
      title: t('contactAndCoordination'),
      content: t('contactAndCoordinationDesc'),
    },
    {
      slug: 'responsibility-terms',
      title: t('responsibilityTerms'),
      content: t('responsibilityTermsDesc'),
    },
    { url: 'https://loja.rebas.online/', title: t('store'), content: t('storeDesc') },
  ];

  const themeOptions = [
    { value: 'light' as const, icon: Sun, label: t('light') },
    { value: 'dark' as const, icon: Moon, label: t('dark') },
    { value: 'system' as const, icon: Monitor, label: t('system') },
  ];

  const [themeRowWidth, setThemeRowWidth] = useState<number | null>(null);
  const iconsFit = useMemo(() => {
    if (themeRowWidth == null) return true;
    const LABEL_PX_PER_CHAR = 8; // Space Mono 12px + 0.8 letter-spacing
    const BUTTON_PAD_X = 60; // widest pill padding (primary sm) + buffer
    const ICON_PX = 20;
    const ICON_GAP = 8;
    const BUTTON_GAP = 8;
    const labelsWidth = themeOptions.reduce(
      (sum, o) => sum + o.label.length * LABEL_PX_PER_CHAR,
      0
    );
    const buttonsWidth = labelsWidth + themeOptions.length * BUTTON_PAD_X;
    const iconsWidth = themeOptions.length * (ICON_PX + ICON_GAP);
    const gapsWidth = (themeOptions.length - 1) * BUTTON_GAP;
    return buttonsWidth + iconsWidth + gapsWidth <= themeRowWidth;
  }, [themeRowWidth]);

  const languageOptions = [
    { value: 'pt' as const, label: t('languagePortuguese') },
    { value: 'en' as const, label: t('languageEnglish') },
    { value: 'system' as const, label: t('languageAuto') },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Heading2 style={{ marginBottom: spacing.lg }}>{t('moreTitle')}</Heading2>

      {sections.map((section, i) => (
        <Pressable
          key={i}
          style={styles.section}
          onPress={() => {
            if ('url' in section) {
              Linking.openURL(section.url);
            } else {
              router.push(`/more/${section.slug}`);
            }
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingRight: spacing.sm,
            }}
          >
            <View style={{ flex: 1 }}>
              <Heading3>{section.title}</Heading3>
              <BodyM
                lightColor={dsColors.terrain}
                darkColor={dsColors.ice}
                style={{ marginTop: spacing.xs }}
              >
                {section.content}
              </BodyM>
            </View>
            {'url' in section && (
              <ExternalLink
                size={16}
                stroke={dsColors.terrain}
                style={{ marginLeft: spacing.md }}
              />
            )}
          </View>
        </Pressable>
      ))}

      <View style={styles.themeSection}>
        <Heading3>{t('appearance')}</Heading3>
        <View
          style={styles.themeToggle}
          onLayout={e => setThemeRowWidth(e.nativeEvent.layout.width)}
        >
          {themeOptions.map(opt => {
            const Icon = opt.icon;
            const isSelected = preference === opt.value;
            return (
              <PillButton
                key={opt.value}
                variant={isSelected ? 'primary' : 'ghost'}
                size="sm"
                style={{ flex: 1 }}
                icon={
                  iconsFit ? (
                    <Icon
                      size={20}
                      stroke={isSelected ? dsColors.deep : dsColors.terrain}
                      style={{ flexShrink: 0 }}
                    />
                  ) : undefined
                }
                onPress={() => setPreference(opt.value)}
              >
                {opt.label}
              </PillButton>
            );
          })}
        </View>
      </View>

      <View style={styles.themeSection}>
        <Heading3>{t('language')}</Heading3>
        <View style={styles.themeToggle}>
          {languageOptions.map(opt => {
            const isSelected = languagePreference === opt.value;
            return (
              <PillButton
                key={opt.value}
                variant={isSelected ? 'primary' : 'ghost'}
                size="sm"
                style={{ flex: 1 }}
                onPress={() => setLanguagePreference(opt.value)}
              >
                {opt.label}
              </PillButton>
            );
          })}
        </View>
      </View>

      {Platform.OS === 'web' && pushStatus !== 'loading' && pushStatus !== 'unconfigured' && (
        <View style={styles.themeSection}>
          <Heading3>{t('notifications')}</Heading3>
          <BodyM
            lightColor={dsColors.terrain}
            darkColor={dsColors.ice}
            style={{ marginTop: spacing.xs }}
          >
            {pushStatus === 'ios-install-required'
              ? t('notificationsIosInstall')
              : pushStatus === 'denied'
                ? t('notificationsDenied')
                : pushStatus === 'unsupported'
                  ? t('notificationsUnsupported')
                  : t('notificationsDesc')}
          </BodyM>

          {(pushStatus === 'subscribed' || pushStatus === 'unsubscribed') && (
            <View style={styles.themeToggle}>
              <PillButton
                variant={pushStatus === 'subscribed' ? 'primary' : 'ghost'}
                size="sm"
                style={{ flex: 1 }}
                loading={pushBusy && pushStatus === 'unsubscribed'}
                disabled={pushBusy}
                icon={
                  <Bell
                    size={18}
                    stroke={pushStatus === 'subscribed' ? dsColors.deep : dsColors.terrain}
                    style={{ flexShrink: 0 }}
                  />
                }
                onPress={() => {
                  if (pushStatus !== 'subscribed') handleTogglePush(true);
                }}
              >
                {t('notificationsOn')}
              </PillButton>
              <PillButton
                variant={pushStatus === 'unsubscribed' ? 'primary' : 'ghost'}
                size="sm"
                style={{ flex: 1 }}
                loading={pushBusy && pushStatus === 'subscribed'}
                disabled={pushBusy}
                icon={
                  <BellOff
                    size={18}
                    stroke={pushStatus === 'unsubscribed' ? dsColors.deep : dsColors.terrain}
                    style={{ flexShrink: 0 }}
                  />
                }
                onPress={() => {
                  if (pushStatus !== 'unsubscribed') handleTogglePush(false);
                }}
              >
                {t('notificationsOff')}
              </PillButton>
            </View>
          )}

          {pushError && (
            <BodyM
              lightColor={dsColors.terrain}
              darkColor={dsColors.yellow}
              style={{ marginTop: spacing.sm }}
            >
              {pushError}
            </BodyM>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  themeSection: {
    marginTop: spacing.xl,
  },
  themeToggle: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  section: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: dsColors.ice,
  },
});
