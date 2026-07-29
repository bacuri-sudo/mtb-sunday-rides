import { SectionList, RefreshControl, StyleSheet } from 'react-native';

import { View, Heading2, BodyM, ButtonText } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { TrailListItem } from '@/components/TrailListItem';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { allTrailsQuery } from '@/lib/sanity/queries';
import { difficultyConfig } from '@/lib/trail';
import type { Trail, TrailDifficulty } from '@/lib/sanity/types';
import { colors as dsColors, spacing } from '@/constants/Theme';

const difficultyOrder: TrailDifficulty[] = ['easy', 'easy-medium', 'medium', 'medium-hard', 'hard', 'extreme'];

type Section = { title: string; color: string; data: Trail[] };

export default function TrailsScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Trail[]>(allTrailsQuery);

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
      <SectionList
        style={styles.list}
        sections={sections}
        keyExtractor={(item) => item._id}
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
        ListHeaderComponent={
          trails.length > 0 ? (
            <Heading2 style={{ marginBottom: spacing.lg }}>Rebas do Cerrado</Heading2>
          ) : null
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md, marginTop: spacing['2xl'] }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
            <ButtonText>{title}</ButtonText>
          </View>
        )}
      />
    </QueryStateView>
  );
}

const styles = StyleSheet.create({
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
