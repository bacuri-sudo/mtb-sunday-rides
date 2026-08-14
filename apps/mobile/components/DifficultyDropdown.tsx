import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';

import { DifficultyBadge } from '@/components/DifficultyBadge';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { difficultyConfig } from '@/lib/trail';
import type { TrailDifficulty } from '@/lib/sanity/types';
import Colors from '@/constants/Colors';
import { colors as dsColors, fonts, radii, shadows, spacing } from '@/constants/Theme';

type Props = {
  difficulty: TrailDifficulty;
  options: TrailDifficulty[];
  onSelect: (difficulty: TrailDifficulty) => void;
};

export function DifficultyDropdown({ difficulty, options, onSelect }: Props) {
  const colorScheme = useColorScheme();
  const { t } = useI18n();

  const anchorRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const openMenu = () => {
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  };

  const close = () => setOpen(false);

  const select = (d: TrailDifficulty) => {
    setOpen(false);
    onSelect(d);
  };

  return (
    <>
      <View
        ref={anchorRef}
        style={styles.anchor}
        accessibilityRole="button"
        accessibilityLabel={`${t(difficultyConfig[difficulty].labelKey)} — ${t('difficultyFilterHint')}`}
        onStartShouldSetResponder={() => true}
        onResponderRelease={openMenu}>
        <DifficultyBadge difficulty={difficulty} />
        <ChevronDown
          size={14}
          color={colorScheme === 'dark' ? dsColors.white60 : dsColors.terrain}
        />
      </View>
      <Modal visible={open} transparent animationType="none" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close}>
          <View
            style={[
              styles.menu,
              {
                left: anchor?.x ?? 0,
                top: (anchor?.y ?? 0) + (anchor?.height ?? 0) + spacing.sm,
                backgroundColor: Colors[colorScheme].background,
                borderColor: Colors[colorScheme].divider,
              },
            ]}>
            {options.map((d) => {
              const selected = d === difficulty;
              return (
                <Pressable
                  key={d}
                  onPress={() => select(d)}
                  style={({ pressed }) => [
                    styles.item,
                    pressed && { backgroundColor: Colors[colorScheme].divider },
                  ]}>
                  <DifficultyBadge difficulty={d} />
                  <Text
                    numberOfLines={1}
                    style={[styles.itemLabel, { color: Colors[colorScheme].body }]}>
                    {t(difficultyConfig[d].labelKey)}
                  </Text>
                  {selected && (
                    <Check
                      size={14}
                      color={colorScheme === 'dark' ? dsColors.white70 : dsColors.brand}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  anchor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backdrop: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    minWidth: 200,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.xs,
    ...shadows.cardHover,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  itemLabel: {
    flex: 1,
    fontSize: 12,
    fontFamily: fonts.mono,
  },
});
