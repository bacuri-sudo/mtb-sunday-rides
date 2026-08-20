import { Linking, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ExternalLink, Monitor, Moon, Sun } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { BodyM, Heading2, Heading3 } from '@/components/Themed';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';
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
    { slug: 'how-to-participate', title: t('howToParticipate'), content: t('howToParticipateDesc') },
    { slug: 'trailheads', title: t('trailheads'), content: t('trailheadsDesc') },
    { slug: 'about', title: t('about'), content: t('aboutDesc') },
    { slug: 'contact', title: t('contactAndCoordination'), content: t('contactAndCoordinationDesc') },
    { slug: 'responsibility-terms', title: t('responsibilityTerms'), content: t('responsibilityTermsDesc') },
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
          }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Heading3>{section.title}</Heading3>
              <BodyM lightColor={dsColors.terrain} darkColor={dsColors.ice} style={{ marginTop: spacing.xs }}>
                {section.content}
              </BodyM>
            </View>
            {'url' in section && <ExternalLink size={16} stroke={dsColors.terrain} style={{ marginLeft: spacing.md }} />}
          </View>
        </Pressable>
      ))}

      <View style={styles.themeSection}>
        <Heading3>{t('appearance')}</Heading3>
        <View style={styles.themeToggle}>
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = preference === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                activeOpacity={0.7}
                style={[styles.themeOption, isSelected && styles.themeOptionSelected]}
                onPress={() => setPreference(opt.value)}>
                <Icon size={18} stroke={isSelected ? dsColors.deep : dsColors.terrain} />
                <BodyM style={{ color: isSelected ? dsColors.deep : dsColors.terrain }}>
                  {opt.label}
                </BodyM>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.themeSection}>
        <Heading3>{t('language')}</Heading3>
        <View style={styles.themeToggle}>
          {languageOptions.map((opt) => {
            const isSelected = languagePreference === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                activeOpacity={0.7}
                style={[styles.themeOption, isSelected && styles.themeOptionSelected]}
                onPress={() => setLanguagePreference(opt.value)}>
                <BodyM style={{ color: isSelected ? dsColors.deep : dsColors.terrain }}>
                  {opt.label}
                </BodyM>
              </TouchableOpacity>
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
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: dsColors.ice,
  },
  themeOptionSelected: {
    backgroundColor: dsColors.yellow,
    borderColor: dsColors.yellow,
  },
  section: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: dsColors.ice,
  },
});
