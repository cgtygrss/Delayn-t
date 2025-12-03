/**
 * Delayn't - Theme Index
 * 
 * Central theme export for the entire app
 */

export { Colors, default as colors } from './colors';
export { Typography, FontSize, LineHeight, LetterSpacing, FontFamily } from './typography';
export { Spacing, BorderRadius, Shadows, Layout } from './spacing';

// Theme object for easy access
import { Colors } from './colors';
import { Typography } from './typography';
import { Spacing, BorderRadius, Shadows, Layout } from './spacing';

export const theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
  layout: Layout,
};

export type Theme = typeof theme;

export default theme;
