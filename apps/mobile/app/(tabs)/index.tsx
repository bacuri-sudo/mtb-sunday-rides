import { useMemo } from 'react';
import { Animated, FlatList, StyleSheet } from 'react-native';

import { View, Heading2, BodyM, Eyebrow } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { RideListItem } from '@/components/RideListItem';
import { useI18n, type Language } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { upcomingRidesQuery } from '@/lib/sanity/queries';
import type { Ride } from '@/lib/sanity/types';
import { formatMonthHeader } from '@/lib/format';
import { difficultyOrder } from '@/lib/trail';
import { colors as dsColors, spacing } from '@/constants/Theme';

type MonthItem = { type: 'month'; key: string; label: string };
type RideItem = { type: 'ride'; key: string; ride: Ride; featured: boolean };
type ListItem = MonthItem | RideItem;

function buildListItems(rides: Ride[], language: Language): ListItem[] {
  const items: ListItem[] = [];
  let lastMonthKey = '';
  const nextSunday = rides[0]?.date.slice(0, 10);
  rides.forEach((ride) => {
    const monthKey = ride.date.slice(0, 7);
    if (monthKey !== lastMonthKey) {
      items.push({
        type: 'month',
        key: `month-${monthKey}`,
        label: formatMonthHeader(ride.date, language),
      });
      lastMonthKey = monthKey;
    }
    items.push({
      type: 'ride',
      key: `ride-${ride._id}`,
      ride,
      featured: ride.date.slice(0, 10) === nextSunday,
    });
  });
  return items;
}

export default function RidesScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Ride[]>(upcomingRidesQuery);
  const { t, language } = useI18n();

  const { refreshControl, gestureProps, indicator, translateY } = usePullToRefresh({
    refreshing,
    onRefresh: refresh,
  });

  const rides = useMemo(() => {
    const rank = new Map(difficultyOrder.map((difficulty, index) => [difficulty, index]));
    return [...(data ?? [])].sort((a, b) => {
      const byDate = a.date.localeCompare(b.date);
      if (byDate !== 0) return byDate;
      return (rank.get(b.trail.difficulty) ?? 0) - (rank.get(a.trail.difficulty) ?? 0);
    });
  }, [data]);
  const items = useMemo(() => buildListItems(rides, language), [rides, language]);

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
            data={items}
            keyExtractor={(item) => item.key}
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
            renderItem={({ item }) =>
              item.type === 'month' ? (
                <View style={styles.monthHeader}>
                  <Eyebrow style={{ color: dsColors.terrain }}>{item.label}</Eyebrow>
                </View>
              ) : (
                <RideListItem ride={item.ride} featured={item.featured} />
              )
            }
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
  monthHeader: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  empty: {
    paddingTop: spacing['4xl'],
    alignItems: 'center',
  },
});
