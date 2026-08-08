import type { TrailDifficulty } from '@/lib/sanity/types';

import { difficultyColors } from '@/constants/Theme';

export const difficultyConfig: Record<
  TrailDifficulty,
  { label: string; color: string }
> = {
  easy: { label: 'Easy', color: difficultyColors.easy },
  'easy-medium': { label: 'Easy / Medium', color: difficultyColors['easy-medium'] },
  medium: { label: 'Medium', color: difficultyColors.medium },
  'medium-hard': { label: 'Medium / Hard', color: difficultyColors['medium-hard'] },
  hard: { label: 'Hard', color: difficultyColors.hard },
  extreme: { label: 'Extreme', color: difficultyColors.extreme },
};

export function trailSlug(trail: { slug: { current: string } }): string {
  return trail.slug.current;
}
