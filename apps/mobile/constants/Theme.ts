/**
 * Santa Rita Design System — Theme
 * Adapted from design-system/design-system.html
 *
 * Colors, fonts, spacing, and typography presets.
 * Fonts: Staatliches (display) · Space Mono (everything else)
 */
import type { TextStyle } from 'react-native';

// ─── Colors ───────────────────────────────────────────────────────────────
export const colors = {
  deep: '#161b13',
  olive: '#2d3329',
  terrain: '#84907f',
  ice: '#dde2e4',
  white: '#ffffff',
  yellow: '#f8b275',
  forest: '#e2ffcc',
  brand: '#2d6a4f',
  sage: '#578872',
  featuredBg: '#f3f4f3',
  white70: 'rgba(255,255,255,0.7)',
  white60: 'rgba(255,255,255,0.6)',
} as const;

// Difficulty accent palette (trail difficulty marker colors)
export const difficultyColors = {
  easy: colors.brand,
  'easy-medium': '#5a8f6b',
  medium: '#1d6ea5',
  'medium-hard': '#d4a847',
  hard: colors.yellow,
  extreme: colors.deep,
} as const;

// ─── Light / Dark app themes ──────────────────────────────────────────────
export const appColors = {
  light: {
    text: colors.deep,
    body: colors.deep,
    background: colors.white,
    tint: colors.yellow,
    tabIconDefault: colors.terrain,
    tabIconSelected: colors.yellow,
    card: colors.white,
    cardBorder: colors.ice,
    section: colors.white,
    divider: colors.ice,
  },
  dark: {
    text: colors.white,
    body: colors.ice,
    background: colors.deep,
    tint: colors.yellow,
    tabIconDefault: colors.terrain,
    tabIconSelected: colors.yellow,
    card: colors.olive,
    cardBorder: 'rgba(255,255,255,0.08)',
    section: colors.olive,
    divider: colors.olive,
  },
} as const;

// ─── Fonts ────────────────────────────────────────────────────────────────
export const fonts = {
  display: 'Staatliches_400Regular',
  displayFallback: 'Staatliches',
  mono: 'SpaceMono_400Regular',
  monoFallback: 'Space Mono',
  monoBold: 'SpaceMono_700Bold',
  monoItalic: 'SpaceMono_400Regular_Italic',
} as const;

// ─── Spacing ──────────────────────────────────────────────────────────────
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
  '5xl': 80,
} as const;

// ─── Border Radius ────────────────────────────────────────────────────────
export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 20,
  full: 9999,
} as const;

// ─── Shadows ──────────────────────────────────────────────────────────────
export const shadows = {
  card: {
    boxShadow: '0 2px 8px 0 rgba(0,0,0,0.04)',
    elevation: 2,
  },
  cardHover: {
    boxShadow: '0 8px 24px 0 rgba(0,0,0,0.08)',
    elevation: 8,
  },
  yellow: {
    boxShadow: `0 8px 24px 0 ${colors.yellow}4D`,
    elevation: 8,
  },
  bar: {
    boxShadow: '0 -4px 16px 0 rgba(22,27,19,0.08)',
    elevation: 8,
  },
} as const;

// ─── Typography Presets ───────────────────────────────────────────────────
type TypographyPreset = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontWeight?: TextStyle['fontWeight'];
  letterSpacing?: number;
  textTransform?: 'uppercase' | 'lowercase' | 'capitalize' | 'none';
};

export const typography: Record<string, TypographyPreset> = {
  display: {
    fontFamily: fonts.display,
    fontSize: 56,
    lineHeight: 62,
  },
  h1: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 41,
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 29,
  },
  h3: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 23,
  },
  bodyLarge: {
    fontFamily: fonts.mono,
    fontSize: 16,
    lineHeight: 26,
  },
  body: {
    fontFamily: fonts.mono,
    fontSize: 14,
    lineHeight: 22,
  },
  small: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  button: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  nav: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 18,
  },
} as const;
