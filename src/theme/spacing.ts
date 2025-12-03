/**
 * Delayn't - Spacing & Layout System
 */

// Base unit is 4px
const BASE = 4;

export const Spacing = {
  // Atomic spacing
  none: 0,
  xs: BASE,         // 4
  sm: BASE * 2,     // 8
  md: BASE * 3,     // 12
  base: BASE * 4,   // 16
  lg: BASE * 5,     // 20
  xl: BASE * 6,     // 24
  '2xl': BASE * 8,  // 32
  '3xl': BASE * 10, // 40
  '4xl': BASE * 12, // 48
  '5xl': BASE * 16, // 64
  '6xl': BASE * 20, // 80
  '7xl': BASE * 24, // 96
};

export const BorderRadius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  full: 9999,
};

export const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  // Special glow shadows for motivational elements
  glow: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  glowSuccess: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  glowAccent: {
    shadowColor: '#FFC233',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const Layout = {
  // Screen padding
  screenPaddingHorizontal: Spacing.lg,
  screenPaddingVertical: Spacing.xl,
  
  // Card dimensions
  cardPadding: Spacing.lg,
  cardMargin: Spacing.base,
  
  // Button dimensions
  buttonHeightSm: 40,
  buttonHeightMd: 48,
  buttonHeightLg: 56,
  
  // Input dimensions
  inputHeight: 56,
  
  // Icon sizes
  iconSm: 16,
  iconMd: 24,
  iconLg: 32,
  iconXl: 48,
  
  // Avatar sizes
  avatarSm: 32,
  avatarMd: 48,
  avatarLg: 64,
  avatarXl: 96,
};

export default {
  Spacing,
  BorderRadius,
  Shadows,
  Layout,
};
