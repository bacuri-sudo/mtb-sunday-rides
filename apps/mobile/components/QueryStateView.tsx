import type { ReactNode } from 'react';
import { ActivityIndicator } from 'react-native';

import { ConfigRequired } from '@/components/ConfigRequired';
import { View, BodyM, PillButton } from '@/components/Themed';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, spacing } from '@/constants/Theme';

type Props = {
  configured: boolean;
  loading: boolean;
  error: Error | null;
  onRetry: () => void;
  children: ReactNode;
};

export function QueryStateView({
  configured,
  loading,
  error,
  onRetry,
  children,
}: Props) {
  const { t } = useI18n();

  if (!configured) {
    return <ConfigRequired />;
  }

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: spacing['2xl'],
        }}>
        <ActivityIndicator size="large" color={dsColors.yellow} />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: spacing['2xl'],
        }}>
        <BodyM
          style={{
            fontWeight: '700',
            marginBottom: spacing.sm,
          }}>
          {t('couldNotLoadData')}
        </BodyM>
        <BodyM
          style={{
            color: dsColors.terrain,
            textAlign: 'center',
            marginBottom: spacing.lg,
            maxWidth: 280,
          }}>
          {error.message}
        </BodyM>
        <PillButton variant="primary" onPress={onRetry}>
          {t('tryAgain')}
        </PillButton>
      </View>
    );
  }

  return <View style={{ flex: 1 }}>{children}</View>;
}
