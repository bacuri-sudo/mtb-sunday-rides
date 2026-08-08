import { Linking, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ExternalLink, Monitor, Moon, Sun } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { BodyM, Heading2, Heading3 } from '@/components/Themed';
import { colors as dsColors, radii, spacing } from '@/constants/Theme';
import { useThemePreference } from '@/components/ThemeContext';

type Section =
  | { slug: string; title: string; content: string }
  | { url: string; title: string; content: string };

const sections: Section[] = [
  { slug: 'recommendations', title: 'Recommendations', content: 'Tips and recommendations for your rides.' },
  { slug: 'how-to-participate', title: 'How to participate', content: 'Everything you need to know to join the group rides.' },
  { slug: 'about', title: 'About', content: 'About Rebas do Cerrado and our mission.' },
  { slug: 'contact', title: 'Contact and coordination', content: 'Get in touch with the organizers.' },
  { slug: 'responsibility-terms', title: 'Terms of Responsibility', content: 'As there are risks involved in mountain biking, read our Terms of Responsibility before riding with us.' },
  { url: 'https://loja.rebas.online/', title: 'Store', content: 'Rebas do Cerrado online store.' },
];

const themeOptions = [
  { value: 'light' as const, icon: Sun, label: 'Light' },
  { value: 'dark' as const, icon: Moon, label: 'Dark' },
  { value: 'system' as const, icon: Monitor, label: 'System' },
];

export default function MoreScreen() {
  const router = useRouter();
  const { preference, setPreference } = useThemePreference();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Heading2 style={{ marginBottom: spacing.lg }}>More</Heading2>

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
        <Heading3>Appearance</Heading3>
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
                <BodyM style={{ color: isSelected ? dsColors.deep : dsColors.terrain, marginTop: spacing.xs }}>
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
    alignItems: 'center',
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
