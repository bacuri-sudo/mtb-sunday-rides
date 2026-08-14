import { useRef } from 'react';
import { Animated, Platform, SectionList, StyleSheet, View as RNView } from 'react-native';

import { View, Heading2, BodyM } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { TrailListItem } from '@/components/TrailListItem';
import { DifficultyDropdown } from '@/components/DifficultyDropdown';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { allTrailsQuery } from '@/lib/sanity/queries';
import { difficultyOrder } from '@/lib/trail';
import type { Trail, TrailDifficulty } from '@/lib/sanity/types';
import Colors from '@/constants/Colors';
import { colors as dsColors, spacing } from '@/constants/Theme';

type Section = { difficulty: TrailDifficulty; data: Trail[] };

const now = (): number => Date.now();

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

  const listRef = useRef<SectionList<Trail, Section>>(null);
  const headerNodes = useRef<Partial<Record<TrailDifficulty, RNView | null>>>({});
  const pendingJump = useRef<{ difficulty: TrailDifficulty; at: number } | null>(null);

  const scrollToSectionByIndex = (difficulty: TrailDifficulty) => {
    const index = sections.findIndex((s) => s.difficulty === difficulty);
    if (index < 0) return;
    pendingJump.current = { difficulty, at: now() };
    listRef.current?.scrollToLocation({
      sectionIndex: index,
      itemIndex: 1,
      viewPosition: 0,
      animated: Platform.OS === 'web' ? false : true,
    });
  };

  const scrollToSection = (difficulty: TrailDifficulty) => {
    scrollToSectionByIndex(difficulty);
  };

  const handleSelectDifficulty = (difficulty: TrailDifficulty) => {
    pendingJump.current = { difficulty, at: now() };
    scrollToSection(difficulty);
  };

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
          <SectionList<Trail, Section>
            ref={listRef}
            style={styles.list}
            sections={sections}
            keyExtractor={(item) => item._id}
            stickySectionHeadersEnabled
            onScrollToIndexFailed={(info) => {
              const pending = pendingJump.current;
              if (!pending) return;
              listRef.current
                ?.getScrollResponder()
                ?.scrollTo({ y: info.averageItemLength * info.index, animated: false });
            }}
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
              <RNView
                ref={(node) => {
                  headerNodes.current[difficulty] = node;
                  const pending = pendingJump.current;
                  if (
                    node &&
                    pending &&
                    pending.difficulty === difficulty &&
                    Date.now() - pending.at < 2000
                  ) {
                    scrollToSection(difficulty);
                  }
                }}
                style={[
                  styles.sectionHeader,
                  { backgroundColor: Colors[colorScheme].background },
                ]}>
                <DifficultyDropdown
                  difficulty={difficulty}
                  options={sections.map((s) => s.difficulty)}
                  onSelect={handleSelectDifficulty}
                />
              </RNView>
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
