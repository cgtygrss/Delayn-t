/**
 * Delayn't - Warm Typography System
 * 
 * Using iOS System Fonts (San Francisco) for native feel
 * Friendly hierarchy that feels conversational, not corporate
 * Comfortable reading rhythm with generous line spacing
 * 
 * Philosophy:
 * - Large titles feel welcoming, not shouting
 * - Body text feels like a letter from a friend
 * - Labels are clear but gentle
 * - Numbers feel significant but not aggressive
 */

import { TextStyle, Platform } from 'react-native';

// iOS System Fonts - the gold standard for native feel
export const fontFamily = {
  regular: Platform.select({ ios: 'SF Pro Text', android: 'Roboto', default: 'System' }),
  medium: Platform.select({ ios: 'SF Pro Text', android: 'Roboto', default: 'System' }),
  semibold: Platform.select({ ios: 'SF Pro Text', android: 'Roboto', default: 'System' }),
  bold: Platform.select({ ios: 'SF Pro Display', android: 'Roboto', default: 'System' }),
  heavy: Platform.select({ ios: 'SF Pro Display', android: 'Roboto', default: 'System' }),
};

// Font weights that feel friendly
export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

// Type scale - slightly larger for warmth and readability
export const fontSize = {
  xs: 12,      // Captions, hints
  sm: 14,      // Secondary text
  base: 16,    // Body text
  lg: 18,      // Large body
  xl: 20,      // Small titles
  '2xl': 24,   // Section titles
  '3xl': 28,   // Large titles
  '4xl': 34,   // Hero text
  '5xl': 44,   // Display (use sparingly)
};

// Line heights for comfortable reading
export const lineHeight = {
  tight: 1.2,   // Headlines only
  snug: 1.3,    // Large text
  normal: 1.5,  // Body text
  relaxed: 1.6, // Reading text
};

// Letter spacing - subtle adjustments
export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1,
};

// Typography styles - warm and friendly
export const typography: Record<string, TextStyle> = {
  // Display - for special moments (achievements, celebrations)
  display: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.heavy,
    lineHeight: fontSize['5xl'] * lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  
  // Large Title - welcoming screen headers
  largeTitle: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    lineHeight: fontSize['4xl'] * lineHeight.snug,
    letterSpacing: letterSpacing.tight,
  },
  
  // Title 1 - section headers
  title1: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold,
    lineHeight: fontSize['3xl'] * lineHeight.snug,
    letterSpacing: letterSpacing.normal,
  },
  
  // Title 2 - card titles
  title2: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize['2xl'] * lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  
  // Title 3 - small headers
  title3: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.xl * lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  
  // Headline - emphasized text
  headline: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.lg * lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  
  // Body - main reading text (friendly and open)
  body: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: fontSize.base * lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
  },
  
  // Body Large - emphasized body text
  bodyLarge: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
    lineHeight: fontSize.lg * lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
  },
  
  // Body Small - secondary text
  bodySmall: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: fontSize.sm * lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  
  // Callout - highlighted information
  callout: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    lineHeight: fontSize.base * lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  
  // Subhead - supporting labels
  subhead: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: fontSize.sm * lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  
  // Footnote - hints and tips
  footnote: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
    lineHeight: fontSize.xs * lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  
  // Caption - smallest text
  caption: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: fontSize.xs * lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  
  // Stats - numbers that feel significant
  statLarge: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    lineHeight: fontSize['4xl'] * lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  
  statMedium: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold,
    lineHeight: fontSize['3xl'] * lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  
  statSmall: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize['2xl'] * lineHeight.tight,
    letterSpacing: letterSpacing.normal,
  },
  
  // Button text
  buttonLarge: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.lg * lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  
  button: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.base * lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  
  buttonSmall: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.sm * lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  
  // Quote - for inspirational moments
  quote: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.regular,
    lineHeight: fontSize['2xl'] * lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
    fontStyle: 'italic',
  },
};

// Legacy exports for backward compatibility
export const FontFamily = fontFamily;
export const FontSize = fontSize;
export const LineHeight = lineHeight;
export const LetterSpacing = letterSpacing;
export const Typography = typography;

export default typography;
