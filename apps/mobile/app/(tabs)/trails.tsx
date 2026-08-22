import { useMemo, useRef, useState } from 'react';
import { Animated, Platform, ScrollView, StyleSheet, View as RNView } from 'react-native';

import { View, Heading2, BodyM } from '@/components/Themed';
import { QueryStateView } from '@/components/QueryStateView';
import { TrailListItem } from '@/components/TrailListItem';
import { DifficultyDropdown } from '@/components/DifficultyDropdown';
import { TrailSearchInput } from '@/components/TrailSearchInput';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { useSanityQuery } from '@/hooks/useSanityQuery';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useDebounce } from '@/hooks/useDebounce';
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

// Climb from an element to its nearest scrollable ancestor (the element with
// `overflow-y: auto/scroll`). Used as a fallback for the web scroll-to-section
// logic when the RNW `getScrollableNode` API is unavailable.
function findScrollParent(el: HTMLElement): HTMLElement | null {
  let p = el.parentElement;
  while (p) {
    const overflowY = window.getComputedStyle(p).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') return p;
    p = p.parentElement;
  }
  return null;
}

export default function TrailsScreen() {
  const { data, loading, error, refreshing, refresh, configured } =
    useSanityQuery<Trail[]>(allTrailsQuery);
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  // Debounce search query to avoid re-rendering on every keystroke
  // This significantly improves performance for large trail lists
  const debouncedQuery = useDebounce(query, 300);

  const { refreshControl, gestureProps, indicator, translateY } = usePullToRefresh({
    refreshing,
    onRefresh: refresh,
  });

  const trails = data ?? [];

  const scrollRef = useRef<ScrollView>(null);
  const sectionRefs = useRef<Partial<Record<string, RNView | null>>>({});

  // Use debounced query for filtering to avoid expensive recalculations on every keystroke
  const sections: Section[] = useMemo(
    () =>
      difficultyOrder
        .map(d => {
          const q = normalizeSearch(debouncedQuery);
          const filtered = trails
            .filter(
              t =>
                t.difficulty === d &&
                (q === '' ||
                  normalizeSearch(t.name).includes(q) ||
                  normalizeSearch(t.meetingPointLabel).includes(q))
            )
            .sort((a, b) => a.name.localeCompare(b.name));
          return { difficulty: d, data: filtered };
        })
        .filter(s => s.data.length > 0),
    [trails, debouncedQuery]
  );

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

  // Scroll to a difficulty section so its header lands at the top of the list.
  //
  // Web: a CSS-stuck header (`position: sticky`) that is currently pinned at
  // the top of the viewport measures at the current scroll position. Any
  // measurement made without neutralizing it — scrollIntoView, measureLayout —
  // computes a target equal to the current scrollTop, so the scroll is a
  // no-op (this is why jumping up to a section above the viewport fails). We
  // temporarily set the header to `position: relative`, measure its natural
  // offset against the scroll container, restore it, then jump directly via
  // `scrollTop` (the `scrollTo` API smooth-animates and reads back stale
  // values synchronously).
  //
  // Native: sticky headers are a scroll-time visual adjustment that does not
  // affect layout coordinates, so `measureLayout` against the inner content
  // container already returns the header's natural offset.
  const scrollToSection = (difficulty: TrailDifficulty) => {
    const scrollView = scrollRef.current;
    const headerNode = sectionRefs.current[difficulty];
    if (!scrollView || !headerNode) return;

    if (Platform.OS === 'web') {
      const headerEl = headerNode as unknown as HTMLElement;
      const scrollEl =
        (
          scrollView as unknown as {
            getScrollableNode?: () => HTMLElement | null;
          }
        ).getScrollableNode?.() ?? findScrollParent(headerEl);
      if (!headerEl || !scrollEl) return;
      const previousPosition = headerEl.style.position;
      headerEl.style.position = 'relative';
      const target =
        headerEl.getBoundingClientRect().top -
        scrollEl.getBoundingClientRect().top +
        scrollEl.scrollTop;
      headerEl.style.position = previousPosition;

      // The dropdown blurs its trigger before opening, so closing the modal
      // restores focus to nothing and the browser won't auto-scroll a focused
      // button back into view on top of this jump.
      scrollEl.scrollTop = target;
      return;
    }

    const inner = (
      scrollView as unknown as { getInnerViewNode?: () => unknown }
    ).getInnerViewNode?.();
    type MeasureLayout = (
      relativeToNativeNode: unknown,
      onSuccess: (x: number, y: number, width: number, height: number) => void,
      onFail: () => void
    ) => void;
    const measure = (headerNode as unknown as { measureLayout?: MeasureLayout }).measureLayout;
    measure?.(
      inner as never,
      (_x: number, y: number) => {
        scrollView.scrollTo({ y, animated: true });
      },
      () => {}
    );
  };

  const handleSelectDifficulty = (difficulty: TrailDifficulty) => {
    scrollToSection(difficulty);
  };

  return (
    <QueryStateView configured={configured} loading={loading} error={error} onRetry={refresh}>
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
            {...(Platform.OS === 'web' ? {} : { stickyHeaderIndices })}
            {...gestureProps}
          >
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
              // Note: Search filters are debounced by 300ms for better performance
              sections.flatMap(section => [
                <RNView
                  key={`header-${section.difficulty}`}
                  ref={node => {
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
                  ]}
                >
                  <DifficultyDropdown
                    difficulty={section.difficulty}
                    options={sections.map(s => s.difficulty)}
                    onSelect={handleSelectDifficulty}
                  />
                </RNView>,
                ...section.data.map(trail => <TrailListItem key={trail._id} trail={trail} />),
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
