import { View } from 'react-native';

import { Heading2, BodyM } from '@/components/Themed';
import { useI18n } from '@/components/I18nContext';
import { spacing } from '@/constants/Theme';

export function ConfigRequired() {
  const { t } = useI18n();
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing['2xl'],
      }}>
      <Heading2 style={{ marginBottom: spacing.md }}>
        {t('sanityNotConfigured')}
      </Heading2>
      <BodyM
        style={{
          textAlign: 'center',
          maxWidth: 320,
        }}>
        {t('sanityConfigHint')}
      </BodyM>
    </View>
  );
}
