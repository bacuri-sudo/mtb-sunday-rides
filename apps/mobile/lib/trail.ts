import type { TrailDifficulty } from '@/lib/sanity/types';

import { colors } from '@/constants/Theme';

export const difficultyConfig: Record<
  TrailDifficulty,
  { label: string; color: string }
> = {
  easy: { label: 'Easy', color: '#2d6a4f' },
  'easy-medium': { label: 'Easy / Medium', color: '#5a8f6b' },
  medium: { label: 'Medium', color: '#1d6ea5' },
  'medium-hard': { label: 'Medium / Hard', color: '#d4a847' },
  hard: { label: 'Hard', color: colors.yellow },
  extreme: { label: 'Extreme', color: colors.deep },
};

export function trailSlug(trail: { slug: { current: string } }): string {
  return trail.slug.current;
}
