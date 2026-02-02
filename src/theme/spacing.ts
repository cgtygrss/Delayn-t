/**
 * Delayn't - Generous Spacing System
 * 
 * Philosophy: Space creates calm. Generous breathing room makes the app feel
 * uncluttered and premium. Every element should have room to breathe.
 * 
 * 8px base unit for clean divisions
 * Ample padding for touch-friendly, stress-free interactions
 */

// Base unit
const UNIT = 8;

// Spacing scale - generous and breathable
export const spacing = {
  // Micro spacing
  '0': 0,
  '0.5': UNIT * 0.5,  // 4
  '1': UNIT,          // 8
  '1.5': UNIT * 1.5,  // 12
  
  // Standard spacing
  '2': UNIT * 2,      // 16
  '2.5': UNIT * 2.5,  // 20
  '3': UNIT * 3,      // 24
  '3.5': UNIT * 3.5,  // 28
  
  // Large spacing
  '4': UNIT * 4,      // 32
  '5': UNIT * 5,      // 40
  '6': UNIT * 6,      // 48
  '8': UNIT * 8,      // 64
  '10': UNIT * 10,    // 80
  '12': UNIT * 12,    // 96
  '16': UNIT * 16,    // 128
  '20': UNIT * 20,    // 160
  '24': UNIT * 24,    // 192
  '32': UNIT * 32,    // 256
  '40': UNIT * 40,    // 320
  '48': UNIT * 48,    // 384
  '56': UNIT * 56,    // 448
  '64': UNIT * 64,    // 512
};

// Legacy Spacing export for backward compatibility
const LegacySpacing = {
  none: 0,
  xs: UNIT * 0.5,     // 4
  sm: UNIT,           // 8
  md: UNIT * 1.5,     // 12
  base: UNIT * 2,     // 16
  lg: UNIT * 2.5,     // 20
  xl: UNIT * 3,       // 24
  '2xl': UNIT * 4,    // 32
  '3xl': UNIT * 5,    // 40
  '4xl': UNIT * 6,    // 48
  '5xl': UNIT * 8,    // 64
  '6xl': UNIT * 10,   // 80
  '7xl': UNIT * 12,   // 96
};

// Border radius - soft and friendly
export const borderRadius = {
  none: 0,
  xs: 4,      // Small elements
  sm: 8,      // Buttons, inputs
  base: 12,   // Cards, containers
  md: 16,     // Large cards
  lg: 20,     // Modals, sheets
  xl: 24,     // Hero cards
  '2xl': 32,  // Special highlights
  full: 9999, // Pills, circles
};

// Shadows - subtle depth, never harsh
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  
  // Subtle - for cards at rest
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  
  // Default - for elevated cards
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  
  // Medium - for modals, floating elements
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  
  // Large - for prominent elements
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  
  // Special - warm glow for primary actions
  glow: {
    shadowColor: '#F47B64',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  
  // Success glow
  glowSuccess: {
    shadowColor: '#22C784',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  
  // Accent glow
  glowAccent: {
    shadowColor: '#F5BE5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  
  // XL shadow for modals
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
};

// Layout constants
export const layout = {
  // Screen padding - generous for breathing room
  screenPadding: spacing['5'],      // 40
  screenPaddingHorizontal: spacing['5'],
  screenPaddingVertical: spacing['4'],
  
  // Content max width for readability
  contentMaxWidth: 440,
  
  // Card padding
  cardPadding: spacing['5'],
  cardPaddingSmall: spacing['4'],
  
  // Section spacing
  sectionGap: spacing['6'],
  itemGap: spacing['3'],
  
  // Touch targets (minimum 44px per Apple HIG)
  touchTarget: {
    min: 44,
    comfortable: 48,
    generous: 56,
  },
  
  // Button heights - legacy aliases for backward compatibility
  buttonHeight: {
    sm: 36,
    base: 44,
    lg: 52,
    xl: 60,
  },
  buttonHeightSm: 36,
  buttonHeightMd: 44,
  buttonHeightLg: 52,
  
  // Input heights
  inputHeight: {
    sm: 40,
    base: 48,
    lg: 56,
  },
  
  // Icon sizes
  icon: {
    xs: 12,
    sm: 16,
    base: 20,
    lg: 24,
    xl: 32,
    '2xl': 40,
    '3xl': 48,
  },
  
  // Avatar sizes
  avatar: {
    sm: 32,
    base: 40,
    lg: 56,
    xl: 72,
    '2xl': 96,
  },
  
  // Progress ring sizes
  progressRing: {
    sm: 32,
    base: 48,
    lg: 64,
    xl: 80,
  },
};

// Legacy exports for backward compatibility
export const Spacing = LegacySpacing;
export const BorderRadius = borderRadius;
export const Shadows = shadows;
export const Layout = layout;

export default {
  spacing,
  borderRadius,
  shadows,
  layout,
};
