/**
 * Delayn't - Theme Index
 * 
 * Central theme export for the entire app
 */

// Export new naming conventions
export { 
  lightTheme, 
  darkTheme, 
  gradients, 
  categoryColors, 
  semantic,
  primary,
  secondary,
  accent,
  success,
  warning,
  error,
  neutral,
} from './colors';

// Export legacy naming for backward compatibility
export { 
  Colors, 
  default as colors 
} from './colors';

// Export typography
export { 
  typography,
  fontFamily,
  fontWeight,
  fontSize,
  lineHeight,
  letterSpacing,
  // Legacy exports
  Typography, 
  FontSize, 
  LineHeight, 
  LetterSpacing, 
  FontFamily 
} from './typography';

// Export spacing
export { 
  spacing,
  borderRadius,
  shadows,
  layout,
  // Legacy exports
  Spacing, 
  BorderRadius, 
  Shadows, 
  Layout 
} from './spacing';

// Theme object for easy access (legacy structure)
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
