import { Animated, FlatList, StyleSheet } from 'react-native';

import { View, Heading2, BodyM } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { RideListItem } from '@/components/RideListItem';
import { useI18n } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { upcomingRidesQuery } from '@/lib/sanity/queries';
import type { Ride } from '@/lib/sanity/types';
import { colors as dsColors, spacing } from '@/constants/Theme';

export default function RidesScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Ride[]>(upcomingRidesQuery);
  const { t } = useI18n();

  const { refreshControl, gestureProps, indicator, translateY } = usePullToRefresh({
    refreshing,
    onRefresh: refresh,
  });

  const rides = data ?? [];

  return (
    <QueryStateView
      configured={configured}
      loading={loading}
      error={error}
      onRetry={refresh}>
      <View style={styles.screen}>
        <Animated.View style={{ flex: 1, transform: [{ translateY }] }}>
          <FlatList
            style={styles.list}
            data={rides}
            keyExtractor={(item) => item._id}
            contentContainerStyle={[
              styles.listContent,
              rides.length === 0 && styles.listContentEmpty,
            ]}
            showsVerticalScrollIndicator
            refreshControl={refreshControl}
            {...gestureProps}
            ListHeaderComponent={
              rides.length > 0 ? (
                <Heading2 style={{ marginBottom: spacing.lg }}>{t('nextRides')}</Heading2>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Heading2 style={{ marginBottom: spacing.sm }}>{t('noUpcomingRides')}</Heading2>
                <BodyM style={{ color: dsColors.terrain, textAlign: 'center', maxWidth: 280 }}>
                  {t('noUpcomingRidesHint')}
                </BodyM>
              </View>
            }
            renderItem={({ item, index }) => (
              <RideListItem ride={item} featured={index === 0} />
            )}
          />
        </Animated.View>
        {indicator}
      </View>
    </QueryStateView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    position: 'relative',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  empty: {
    paddingTop: spacing['4xl'],
    alignItems: 'center',
  },
});
