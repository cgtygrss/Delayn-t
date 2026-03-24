/**
 * Delayn't - Warm & Premium Color System
 * 
 * Emotional Design Philosophy:
 * - Warm neutrals that feel like a cozy blanket, not cold corporate gray
 * - Soft accents that encourage without overwhelming
 * - Gentle gradients that create depth without distraction
 * - Colors that make productivity feel safe and inviting
 * 
 * Light Mode: Like a sunny morning in a comfortable café
 * Dark Mode: Like a warm evening by soft lamplight
 */

// Primary - Soft Coral (Warm, friendly energy)
// Not aggressive orange, but a gentle sunrise warmth
export const primary = {
  50: '#FFF8F6',
  100: '#FFEFEB',
  200: '#FFDED6',
  300: '#FFC4B8',
  400: '#FFA08C',
  500: '#F47B64', // Main brand - Soft Coral
  600: '#E06550',
  700: '#BA4F3D',
  800: '#964234',
  900: '#7A3A2F',
};

// Secondary - Gentle Sage (Growth, calm progress)
// Nature-inspired, never harsh
export const secondary = {
  50: '#F6FAF7',
  100: '#E8F5EB',
  200: '#D1EBD7',
  300: '#ABD9B6',
  400: '#7DBD8C',
  500: '#5A9F6C', // Gentle Sage
  600: '#468256',
  700: '#3A6846',
  800: '#31523B',
  900: '#294432',
};

// Accent - Warm Honey (Small delights, achievements)
// Golden but soft, like afternoon sunlight
export const accent = {
  50: '#FFFBF5',
  100: '#FEF5E7',
  200: '#FCE8C5',
  300: '#F9D694',
  400: '#F5BE5C',
  500: '#F0A53A', // Warm Honey
  600: '#D68A2A',
  700: '#B06E22',
  800: '#8F5920',
  900: '#75491D',
};

// Success - Mint Green (Gentle accomplishment)
// Fresh but not clinical
export const success = {
  50: '#F0FDF7',
  100: '#DCFCEE',
  200: '#BBF7D8',
  300: '#86EFC5',
  400: '#4ADE9B',
  500: '#22C784', // Mint Green
  600: '#16A36E',
  700: '#158255',
  800: '#166645',
  900: '#14543B',
};

// Warning - Soft Amber (Gentle reminder, not alarm)
export const warning = {
  50: '#FFFBEB',
  100: '#FEF3C7',
  200: '#FDE68A',
  300: '#FCD34D',
  400: '#FBBF24',
  500: '#F59E0B',
  600: '#D97706',
  700: '#B45309',
  800: '#92400E',
  900: '#78350F',
};

// Error - Soft Rose (Concern without panic)
export const error = {
  50: '#FFF1F2',
  100: '#FFE4E6',
  200: '#FECDD3',
  300: '#FDA4AF',
  400: '#FB7185',
  500: '#F43F5E',
  600: '#E11D3D',
  700: '#BE123C',
  800: '#9F1239',
  900: '#881337',
};

// Neutral - Warm Grays (The foundation of calm)
// Each step feels intentionally warm, never cold
export const neutral = {
  50: '#FAFAF8',  // Warm white - like fresh cotton
  100: '#F5F5F3', // Soft cloud
  200: '#E8E6E3', // Warm concrete
  300: '#D4D0CA', // Gentle stone
  400: '#A8A39D', // Soft gray
  500: '#78726C', // Warm gray
  600: '#5C5752', // Deep warm gray
  700: '#45413D', // Charcoal warm
  800: '#2D2A28', // Near black warm
  900: '#1A1816', // Warm black
};

// Semantic Colors
export const semantic = {
  // Priority colors - soft and clear
  priorityHigh: error[500],
  priorityMedium: accent[500],
  priorityLow: secondary[500],

  // Status colors
  active: primary[500],
  completed: success[500],
  delayed: error[400],

  // Interactive states
  pressed: 'rgba(0, 0, 0, 0.05)',
  pressedDark: 'rgba(255, 255, 255, 0.1)',
  disabled: neutral[300],
  disabledDark: neutral[600],
};

// Light Theme - Like morning light through linen curtains
export const lightTheme = {
  // Backgrounds
  background: '#FFFBF9', // Warm off-white
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: neutral[50],
  surfaceLight: neutral[50], // Legacy alias

  // Cards
  card: '#FFFFFF',
  cardPressed: neutral[50],

  // Text
  text: neutral[800],
  textSecondary: neutral[600],
  textTertiary: neutral[400],
  textMuted: neutral[400], // Legacy alias
  textInverse: '#FFFFFF',

  // Primary
  primary: primary[500],
  primaryLight: primary[100],
  primaryLighter: primary[50],

  // Accents
  secondary: secondary[500],
  accent: accent[500],

  // Status
  success: success[500],
  warning: warning[500],
  error: error[500],

  // UI Elements
  border: neutral[200],
  borderSubtle: neutral[100],
  divider: neutral[100],

  // Input
  inputBackground: neutral[50],
  inputBorder: neutral[200],
  placeholder: neutral[400],

  // Overlays
  overlay: 'rgba(26, 24, 22, 0.4)',
  overlayStrong: 'rgba(26, 24, 22, 0.7)',

  // Tab Bar
  tabBar: '#FFFFFF',
  tabBarBorder: neutral[100],

  // Shadows (for light theme)
  shadowColor: 'rgba(92, 87, 82, 0.08)',
  shadowColorStrong: 'rgba(92, 87, 82, 0.15)',
};

// Dark Theme - Like a cozy evening with warm lighting
// Muted and easy on the eyes — nothing should glow or flash
export const darkTheme = {
  // Backgrounds - warm mid-dark, not black
  background: '#28251F', // Lifted warm brown-gray
  surface: '#302D27',    // Elevated surfaces
  surfaceElevated: '#383430',
  surfaceSubtle: '#403C37',
  surfaceLight: '#403C37', // Legacy alias

  // Cards
  card: '#332F2A',
  cardPressed: '#403C37',

  // Text - deliberately subdued, never glaring
  text: '#D4D0CA',          // Muted warm white — easy on the eyes
  textSecondary: '#9A958F', // Soft warm gray
  textTertiary: '#6B665F',  // Muted warm gray
  textMuted: '#6B665F',     // Legacy alias
  textInverse: '#1A1816',

  // Primary - desaturated coral, no glow
  primary: '#C8796B',
  primaryLight: 'rgba(200, 121, 107, 0.14)',
  primaryLighter: 'rgba(200, 121, 107, 0.07)',

  // Accents - muted so they don't compete with content
  secondary: '#6A9E76',   // Muted sage
  accent: '#C9A04E',      // Muted honey

  // Status - softer tones, still distinguishable
  success: '#5EAE82',
  warning: '#C9A84A',
  error: '#C4616C',

  // UI Elements
  border: '#353230',
  borderSubtle: '#3D3A36',
  divider: '#353230',

  // Input
  inputBackground: '#302D29',
  inputBorder: '#3D3A36',
  placeholder: '#6B665F',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.6)',
  overlayStrong: 'rgba(0, 0, 0, 0.85)',

  // Tab Bar
  tabBar: '#2C2923',
  tabBarBorder: '#3A3630',

  // Shadows (barely visible in dark)
  shadowColor: 'rgba(0, 0, 0, 0.3)',
  shadowColorStrong: 'rgba(0, 0, 0, 0.5)',
};

// Gradient presets for delightful moments
export const gradients = {
  // Soft sunrise - for hero moments
  sunrise: ['#F47B64', '#F9A570', '#F5BE5C'],
  morning: ['#F9A570', '#F47B64', '#F5BE5C'],
  golden: ['#F5BE5C', '#F0A53A', '#F47B64'],
  passion: ['#F47B64', '#F9A570', '#F5BE5C'],
  sunset: ['#F47B64', '#E06550', '#BA4F3D'],
  darkPremium: ['#383430', '#28251F', '#1C1A16'],
  cardGlow: ['rgba(200, 121, 107, 0.08)', 'rgba(200, 121, 107, 0.03)', 'rgba(201, 160, 78, 0.08)'],

  // Gentle growth - for progress
  growth: ['#7DBD8C', '#5A9F6C', '#4ADE9B'],

  // Warm achievement - for completions
  achievement: ['#F5BE5C', '#F0A53A', '#F47B64'],

  // Calm neutral - for backgrounds
  calm: ['#FAFAF8', '#F5F5F3', '#FFFFFF'],
  calmDark: ['#28251F', '#302D27', '#383430'],

  // Subtle glow - for cards
  glow: ['rgba(244, 123, 100, 0.08)', 'rgba(244, 123, 100, 0.02)'],
  glowDark: ['rgba(200, 121, 107, 0.08)', 'rgba(200, 121, 107, 0.02)'],
};

// Category colors - soft and friendly
export const categoryColors = {
  health: { bg: '#E8F5EB', icon: '#5A9F6C', darkBg: 'rgba(90, 159, 108, 0.12)', darkIcon: '#6A9E76' },
  career: { bg: '#FFF0EB', icon: '#F47B64', darkBg: 'rgba(200, 121, 107, 0.12)', darkIcon: '#C8796B' },
  education: { bg: '#FEF5E7', icon: '#F0A53A', darkBg: 'rgba(201, 160, 78, 0.12)', darkIcon: '#C9A04E' },
  finance: { bg: '#FFF8E7', icon: '#F5BE5C', darkBg: 'rgba(201, 168, 74, 0.12)', darkIcon: '#C9A84A' },
  relationships: { bg: '#FFF1F2', icon: '#FB7185', darkBg: 'rgba(196, 97, 108, 0.12)', darkIcon: '#C4616C' },
  creativity: { bg: '#F3E8FF', icon: '#A855F7', darkBg: 'rgba(140, 85, 200, 0.12)', darkIcon: '#9A72C4' },
  travel: { bg: '#ECFEFF', icon: '#06B6D4', darkBg: 'rgba(60, 150, 170, 0.12)', darkIcon: '#5A9EAE' },
  personal: { bg: '#F0FDF4', icon: '#22C784', darkBg: 'rgba(94, 174, 130, 0.12)', darkIcon: '#5EAE82' },
};

// Legacy color object for backward compatibility with components
export const Colors = {
  // Direct color access
  primary,
  secondary,
  accent,
  success,
  warning,
  error,
  neutral,
  gradients,
  category: categoryColors,
  semantic,

  // Theme properties for compatibility
  background: {
    light: lightTheme.background,
    dark: darkTheme.background,
    card: lightTheme.card,
    cardDark: darkTheme.card,
  },
  text: {
    primary: lightTheme.text,
    secondary: lightTheme.textSecondary,
    tertiary: lightTheme.textTertiary,
    inverse: lightTheme.textInverse,
    muted: lightTheme.textTertiary, // alias
  },

  // Full themes
  light: lightTheme,
  dark: darkTheme,
};


export const getPriorityColor = (p: string) => {
  const map: Record<string, string> = {
    high: '#F43F5E',   // Soft rose
    medium: '#F0A53A', // Warm honey
    low: '#5A9F6C'     // Gentle sage
  };
  return map[p] || '#78726C';
};

export default Colors;
