import { SectionList, RefreshControl, StyleSheet } from 'react-native';

import { View, Heading2, BodyM, ButtonText } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { TrailListItem } from '@/components/TrailListItem';
import { useColorScheme } from '@/components/useColorScheme';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { allTrailsQuery } from '@/lib/sanity/queries';
import { difficultyConfig } from '@/lib/trail';
import type { Trail, TrailDifficulty } from '@/lib/sanity/types';
import Colors from '@/constants/Colors';
import { colors as dsColors, spacing } from '@/constants/Theme';

const difficultyOrder: TrailDifficulty[] = ['easy', 'easy-medium', 'medium', 'medium-hard', 'hard', 'extreme'];

type Section = { title: string; color: string; data: Trail[] };

export default function TrailsScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Trail[]>(allTrailsQuery);
  const colorScheme = useColorScheme();

  const trails = data ?? [];

  const sections: Section[] = difficultyOrder
    .map((d) => {
      const filtered = trails
        .filter((t) => t.difficulty === d)
        .sort((a, b) => a.name.localeCompare(b.name));
      return { title: difficultyConfig[d].label, color: difficultyConfig[d].color, data: filtered };
    })
    .filter((s) => s.data.length > 0);

  return (
    <QueryStateView
      configured={configured}
      loading={loading}
      error={error}
      onRetry={refresh}>
      <View style={styles.screen}>
        {trails.length > 0 && (
          <Heading2 style={styles.screenTitle}>Rebas do Cerrado</Heading2>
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={dsColors.yellow}
              colors={[dsColors.yellow]}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Heading2 style={{ marginBottom: spacing.sm }}>No trails yet</Heading2>
              <BodyM style={{ color: dsColors.terrain, textAlign: 'center', maxWidth: 280 }}>
                Add trails in Sanity Studio to build the group catalog.
              </BodyM>
            </View>
          }
          renderItem={({ item }) => <TrailListItem trail={item} />}
          renderSectionHeader={({ section: { title, color } }) => (
            <View
              style={[
                styles.sectionHeader,
                { backgroundColor: Colors[colorScheme].background },
              ]}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
              <ButtonText>{title}</ButtonText>
            </View>
          )}
        />
      </View>
    </QueryStateView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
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
