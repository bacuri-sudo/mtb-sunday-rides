import { useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';

import { DifficultyBadge } from '@/components/DifficultyBadge';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { difficultyConfig } from '@/lib/trail';
import type { TrailDifficulty } from '@/lib/sanity/types';
import Colors from '@/constants/Colors';
import { colors as dsColors, radii, shadows, spacing } from '@/constants/Theme';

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
    if (Platform.OS === 'web') {
      // Opening the modal captures the current focus (the trigger button).
      // When the modal closes, focus is restored to that button and the
      // browser auto-scrolls it into view, overriding any programmatic scroll
      // (e.g. jumping up past the currently visible section). Drop focus first
      // so nothing off-screen gets focus-restored on close.
      (document.activeElement as HTMLElement | null)?.blur?.();
    }
    const node = anchorRef.current;
    if (node) {
      try {
        node.measureInWindow((x, y, width, height) => {
          setAnchor({ x, y, width, height });
          setOpen(true);
        });
      } catch {
        setAnchor({ x: 0, y: 0, width: 0, height: 0 });
        setOpen(true);
      }
    } else {
      setOpen(true);
    }
  };

  const close = () => {
    setOpen(false);
    setAnchor(null);
  };

  const select = (d: TrailDifficulty) => {
    close();
    onSelect(d);
  };

  return (
    <>
      <Pressable
        ref={anchorRef}
        style={styles.anchor}
        accessibilityRole="button"
        accessibilityLabel={`${t(difficultyConfig[difficulty].labelKey)} — ${t('difficultyFilterHint')}`}
        onPress={openMenu}>
        <DifficultyBadge difficulty={difficulty} />
        <ChevronDown
          size={14}
          color={colorScheme === 'dark' ? dsColors.white60 : dsColors.terrain}
        />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={close}
        presentationStyle="overFullScreen">
        <Pressable style={styles.backdrop} onPress={close} accessibilityRole="button">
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
});