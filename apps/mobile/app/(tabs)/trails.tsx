import { Animated, SectionList, StyleSheet } from 'react-native';

import { View, Heading2, BodyM } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { TrailListItem } from '@/components/TrailListItem';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { allTrailsQuery } from '@/lib/sanity/queries';
import type { Trail, TrailDifficulty } from '@/lib/sanity/types';
import Colors from '@/constants/Colors';
import { colors as dsColors, spacing } from '@/constants/Theme';

const difficultyOrder: TrailDifficulty[] = ['easy', 'easy-medium', 'medium', 'medium-hard', 'hard', 'extreme'];

type Section = { difficulty: TrailDifficulty; data: Trail[] };

export default function TrailsScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Trail[]>(allTrailsQuery);
  const colorScheme = useColorScheme();
  const { t } = useI18n();

  const { refreshControl, gestureProps, indicator, translateY } = usePullToRefresh({
    refreshing,
    onRefresh: refresh,
  });

  const trails = data ?? [];

  const sections: Section[] = difficultyOrder
    .map((d) => {
      const filtered = trails
        .filter((t) => t.difficulty === d)
        .sort((a, b) => a.name.localeCompare(b.name));
      return { difficulty: d, data: filtered };
    })
    .filter((s) => s.data.length > 0);

  return (
    <QueryStateView
      configured={configured}
      loading={loading}
      error={error}
      onRetry={refresh}>
      <View style={styles.screen}>
        <Animated.View style={{ flex: 1, transform: [{ translateY }] }}>
          {trails.length > 0 && (
            <Heading2 style={styles.screenTitle}>{t('rebasDoCerrado')}</Heading2>
          )}
          <SectionList
            style={styles.list}
            sections={sections}
            keyExtractor={(item) => item._id}
            stickySectionHeadersEnabled
            contentContainerStyle={[
              styles.listContent,
              trails.length === 0 && styles.listContentEmpty,
            ]}
            showsVerticalScrollIndicator
            refreshControl={refreshControl}
            {...gestureProps}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Heading2 style={{ marginBottom: spacing.sm }}>{t('noTrailsYet')}</Heading2>
                <BodyM style={{ color: dsColors.terrain, textAlign: 'center', maxWidth: 280 }}>
                  {t('noTrailsYetHint')}
                </BodyM>
              </View>
            }
            renderItem={({ item }) => <TrailListItem trail={item} />}
            renderSectionHeader={({ section: { difficulty } }) => (
              <View
                style={[
                  styles.sectionHeader,
                  { backgroundColor: Colors[colorScheme].background },
                ]}>
                <DifficultyBadge difficulty={difficulty} />
              </View>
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
  screenTitle: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing.md,
  },
  empty: {
    paddingTop: spacing['4xl'],
    alignItems: 'center',
  },
});
