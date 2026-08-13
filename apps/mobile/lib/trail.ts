import type { TrailDifficulty } from '@/lib/sanity/types';
import type { TranslationKey } from '@/lib/i18n/en';

import { difficultyColors } from '@/constants/Theme';

export const difficultyOrder: TrailDifficulty[] = ['easy', 'easy-medium', 'medium', 'medium-hard', 'hard', 'extreme'];

export const difficultyConfig: Record<
  TrailDifficulty,
  { labelKey: TranslationKey; color: string }
> = {
  easy: { labelKey: 'difficultyEasy', color: difficultyColors.easy },
  'easy-medium': { labelKey: 'difficultyEasyMedium', color: difficultyColors['easy-medium'] },
  medium: { labelKey: 'difficultyMedium', color: difficultyColors.medium },
  'medium-hard': { labelKey: 'difficultyMediumHard', color: difficultyColors['medium-hard'] },
  hard: { labelKey: 'difficultyHard', color: difficultyColors.hard },
  extreme: { labelKey: 'difficultyExtreme', color: difficultyColors.extreme },
};

export function trailSlug(trail: { slug: { current: string } }): string {
  return trail.slug.current;
}
