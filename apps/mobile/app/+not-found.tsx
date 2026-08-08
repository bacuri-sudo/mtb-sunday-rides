import { Link, Stack } from 'expo-router';

import { View, PillButton, Display } from '@/components/Themed';
import { useI18n } from '@/components/I18nContext';
import { spacing } from '@/constants/Theme';

export default function NotFoundScreen() {
  const { t } = useI18n();
  return (
    <>
      <Stack.Screen options={{ title: t('pageNotFound') }} />
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.xl,
        }}>
        <Display style={{ marginBottom: spacing.md }}>
          {t('screenDoesNotExist')}
        </Display>

        <Link href="/" asChild>
          <PillButton variant="primary">{t('goToHomeScreen')}</PillButton>
        </Link>
      </View>
    </>
  );
}
