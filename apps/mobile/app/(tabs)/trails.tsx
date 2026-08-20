import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  View as RNView,
} from 'react-native';

import { View, Heading2, BodyM } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { TrailListItem } from '@/components/TrailListItem';
import { DifficultyDropdown } from '@/components/DifficultyDropdown';
import { TrailSearchInput } from '@/components/TrailSearchInput';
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

const normalizeSearch = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export default function TrailsScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Trail[]>(allTrailsQuery);
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  const { refreshControl, gestureProps, indicator, translateY } = usePullToRefresh({
    refreshing,
    onRefresh: refresh,
  });

  const trails = data ?? [];

  const scrollRef = useRef<ScrollView>(null);
  const sectionRefs = useRef<Partial<Record<string, RNView | null>>>({});

  const sections: Section[] = difficultyOrder
    .map((d) => {
      const q = normalizeSearch(query);
      const filtered = trails
        .filter(
          (t) =>
            t.difficulty === d &&
            (q === '' ||
              normalizeSearch(t.name).includes(q) ||
              normalizeSearch(t.meetingPointLabel).includes(q))
        )
        .sort((a, b) => a.name.localeCompare(b.name));
      return { difficulty: d, data: filtered };
    })
    .filter((s) => s.data.length > 0);

  // Sticky header indices (native only — on web we apply CSS sticky directly
  // so we can measure the true content offset at scroll time).
  const stickyHeaderIndices = useMemo(() => {
    const indices: number[] = [];
    let idx = 0;
    for (const section of sections) {
      indices.push(idx);
      idx += 1 + section.data.length;
    }
    return indices;
  }, [sections]);

  // Scroll to a difficulty section.
  // On web, component refs resolve directly to the host DOM node, so we use the
  // browser's native `scrollIntoView` (it correctly accounts for `position: sticky`,
  // transforms, and the scroll container — this is far more robust than computing
  // offsets manually, which is what caused the repeated "wrong position" bugs).
  // On native we fall back to `measureLayout` against the scroll responder.
  const scrollToSection = (difficulty: TrailDifficulty) => {
    const scrollView = scrollRef.current;
    const headerNode = sectionRefs.current[difficulty];
    if (!scrollView || !headerNode) return;

    if (Platform.OS === 'web') {
      const headerEl = headerNode as unknown as HTMLElement | null;
      if (headerEl) {
        const prev = headerEl.style.position;
        // Neutralise `position: sticky` so scrollIntoView measures the header's
        // *static* position. Without this, a header that has already scrolled past
        // (e.g. scrolling up to "Easy" from "Hard") is stuck at `top: 0`, so
        // scrollIntoView treats it as already at block-start and short-circuits —
        // which is why upward scrolls did nothing.
        headerEl.style.position = 'relative';
        headerEl.scrollIntoView({
          block: 'start',
          inline: 'nearest',
          behavior: 'auto',
        });
        headerEl.style.position = prev;
      }
      return;
    }

    try {
      const inner =
        (scrollView as unknown as { getScrollResponder?: () => { getInnerViewNode?: () => unknown } })
          .getScrollResponder?.()
          ?.getInnerViewNode?.();
      type MeasureLayout = (
        relativeToNativeNode: unknown,
        onFail: () => void,
        onSuccess: (x: number, y: number, width: number, height: number) => void
      ) => void;
      const measure = (headerNode as unknown as { measureLayout?: MeasureLayout })
        .measureLayout;
      measure?.(
        inner as never,
        () => {},
        (_x: number, y: number) => {
          scrollView.scrollTo({ y, animated: true });
        }
      );
    } catch {
      /* no-op */
    }
  };

  const handleSelectDifficulty = (difficulty: TrailDifficulty) => {
    scrollToSection(difficulty);
  };

  return (
    <QueryStateView
      configured={configured}
      loading={loading}
      error={error}
      onRetry={refresh}>
      <View style={styles.screen}>
        <Animated.View style={{ flex: 1, transform: [{ translateY }] }}>
          {trails.length > 0 && (
            <View style={styles.headerRow}>
              <Heading2 style={styles.screenTitle}>{t('rebasDoCerrado')}</Heading2>
              <TrailSearchInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('searchTrails')}
              />
            </View>
          )}
          <ScrollView
            ref={scrollRef}
            style={styles.list}
            contentContainerStyle={[
              styles.listContent,
              trails.length === 0 && styles.listContentEmpty,
            ]}
            showsVerticalScrollIndicator
            refreshControl={refreshControl}
            {...(Platform.OS === 'web'
              ? {}
              : { stickyHeaderIndices })}
            {...gestureProps}>
            {sections.length === 0 ? (
              <View style={styles.empty}>
                <Heading2 style={{ marginBottom: spacing.sm }}>
                  {query.trim() ? t('noSearchResults') : t('noTrailsYet')}
                </Heading2>
                <BodyM style={{ color: dsColors.terrain, textAlign: 'center', maxWidth: 280 }}>
                  {query.trim() ? t('searchTrails') : t('noTrailsYetHint')}
                </BodyM>
              </View>
            ) : (
              sections.flatMap((section) => [
                <RNView
                  key={`header-${section.difficulty}`}
                  ref={(node) => {
                    sectionRefs.current[section.difficulty] = node;
                  }}
                  style={[
                    styles.sectionHeader,
                    { backgroundColor: Colors[colorScheme].background },
                    Platform.OS === 'web' && {
                      position: 'sticky',
                      top: 0,
                      zIndex: 10,
                    },
                  ]}>
                  <DifficultyDropdown
                    difficulty={section.difficulty}
                    options={sections.map((s) => s.difficulty)}
                    onSelect={handleSelectDifficulty}
                  />
                </RNView>,
                ...section.data.map((trail) => (
                  <TrailListItem key={trail._id} trail={trail} />
                )),
              ])
            )}
          </ScrollView>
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
    flexShrink: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    ...(Platform.OS === 'web'
      ? {
          // Extend the background into the list gutters so scrolled content
          // doesn't peek through beside the sticky header.
          marginHorizontal: -spacing.lg,
          paddingHorizontal: spacing.lg,
        }
      : {}),
  },
  empty: {
    paddingTop: spacing['4xl'],
    alignItems: 'center',
  },
});
