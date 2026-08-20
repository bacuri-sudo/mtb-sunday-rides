import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { BodyM, Heading3 } from '@/components/Themed';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, spacing } from '@/constants/Theme';

export function TrailRecommendations() {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <Pressable
      style={({ pressed }) => ({
        paddingVertical: spacing.md,
        borderTopWidth: 1,
        borderTopColor: dsColors.ice,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        opacity: pressed ? 0.6 : 1,
      })}
      onPress={() => router.push('/more/recommendations')}>
      <View style={{ flex: 1 }}>
        <Heading3>{t('recommendations')}</Heading3>
        <BodyM
          lightColor={dsColors.terrain}
          darkColor={dsColors.ice}
          style={{ marginTop: spacing.xs }}>
          {t('recommendationsDesc')}
        </BodyM>
      </View>
      <ChevronRight size={20} stroke={dsColors.terrain} />
    </Pressable>
  );
}