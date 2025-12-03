/**
 * Delayn't - Typography System
 * 
 * Bold, confident typography that inspires action
 */

import { TextStyle } from 'react-native';

export const FontFamily = {
  // Primary font - Bold and confident
  regular: 'System',
  medium: 'System',
  semibold: 'System',
  bold: 'System',
  black: 'System',
};

export const FontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
  '7xl': 72,
};

export const LineHeight = {
  tight: 1.1,
  snug: 1.25,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
};

export const LetterSpacing = {
  tighter: -0.5,
  tight: -0.25,
  normal: 0,
  wide: 0.5,
  wider: 1,
  widest: 2,
};

type TypographyStyle = {
  fontSize: number;
  fontWeight: TextStyle['fontWeight'];
  lineHeight: number;
  letterSpacing: number;
};

export const Typography: Record<string, TypographyStyle> = {
  // Display - For hero text and main headlines
  displayLarge: {
    fontSize: FontSize['6xl'],
    fontWeight: '900',
    lineHeight: FontSize['6xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tighter,
  },
  displayMedium: {
    fontSize: FontSize['5xl'],
    fontWeight: '900',
    lineHeight: FontSize['5xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tighter,
  },
  displaySmall: {
    fontSize: FontSize['4xl'],
    fontWeight: '800',
    lineHeight: FontSize['4xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tight,
  },

  // Headlines
  headlineLarge: {
    fontSize: FontSize['3xl'],
    fontWeight: '700',
    lineHeight: FontSize['3xl'] * LineHeight.snug,
    letterSpacing: LetterSpacing.tight,
  },
  headlineMedium: {
    fontSize: FontSize['2xl'],
    fontWeight: '700',
    lineHeight: FontSize['2xl'] * LineHeight.snug,
    letterSpacing: LetterSpacing.normal,
  },
  headlineSmall: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    lineHeight: FontSize.xl * LineHeight.snug,
    letterSpacing: LetterSpacing.normal,
  },

  // Titles
  titleLarge: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    lineHeight: FontSize.xl * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  },
  titleMedium: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    lineHeight: FontSize.lg * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  },
  titleSmall: {
    fontSize: FontSize.base,
    fontWeight: '600',
    lineHeight: FontSize.base * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  },

  // Body
  bodyLarge: {
    fontSize: FontSize.lg,
    fontWeight: '400',
    lineHeight: FontSize.lg * LineHeight.relaxed,
    letterSpacing: LetterSpacing.normal,
  },
  bodyMedium: {
    fontSize: FontSize.base,
    fontWeight: '400',
    lineHeight: FontSize.base * LineHeight.relaxed,
    letterSpacing: LetterSpacing.normal,
  },
  bodySmall: {
    fontSize: FontSize.sm,
    fontWeight: '400',
    lineHeight: FontSize.sm * LineHeight.relaxed,
    letterSpacing: LetterSpacing.normal,
  },

  // Labels
  labelLarge: {
    fontSize: FontSize.base,
    fontWeight: '500',
    lineHeight: FontSize.base * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  },
  labelMedium: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    lineHeight: FontSize.sm * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  },
  labelSmall: {
    fontSize: FontSize.xs,
    fontWeight: '500',
    lineHeight: FontSize.xs * LineHeight.normal,
    letterSpacing: LetterSpacing.wider,
  },

  // Special - Motivational quotes
  quote: {
    fontSize: FontSize['2xl'],
    fontWeight: '300',
    lineHeight: FontSize['2xl'] * LineHeight.relaxed,
    letterSpacing: LetterSpacing.normal,
  },

  // Special - Numbers/Stats
  statLarge: {
    fontSize: FontSize['5xl'],
    fontWeight: '800',
    lineHeight: FontSize['5xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tight,
  },
  statMedium: {
    fontSize: FontSize['3xl'],
    fontWeight: '700',
    lineHeight: FontSize['3xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tight,
  },

  // Button text
  buttonLarge: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    lineHeight: FontSize.lg * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  },
  buttonMedium: {
    fontSize: FontSize.base,
    fontWeight: '600',
    lineHeight: FontSize.base * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  },
  buttonSmall: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    lineHeight: FontSize.sm * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  },
};

export default Typography;
