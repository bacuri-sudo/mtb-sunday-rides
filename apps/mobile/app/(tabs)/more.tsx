import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ExternalLink, Monitor, Moon, Sun } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { BodyM, Heading2, Heading3, PillButton } from '@/components/Themed';
import { colors as dsColors, spacing } from '@/constants/Theme';
import { useThemePreference } from '@/components/ThemeContext';
import { useI18n } from '@/components/I18nContext';

type Section =
  | { slug: string; title: string; content: string }
  | { url: string; title: string; content: string };

export default function MoreScreen() {
  const router = useRouter();
  const { preference, setPreference } = useThemePreference();
  const { t, preference: languagePreference, setPreference: setLanguagePreference } = useI18n();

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
        <View style={styles.themeToggle}>
          {themeOptions.map(opt => {
            const Icon = opt.icon;
            const isSelected = preference === opt.value;
            return (
              <PillButton
                key={opt.value}
                variant={isSelected ? 'primary' : 'ghost'}
                size="sm"
                style={{ flex: 1 }}
                icon={<Icon size={18} stroke={isSelected ? dsColors.deep : dsColors.terrain} />}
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
