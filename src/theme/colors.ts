/**
 * Delayn't - Theme Colors
 * 
 * A vibrant, life-affirming color palette inspired by:
 * - Sunrises (new beginnings)
 * - Warm energy (motivation)
 * - Growth and nature (achievement)
 * 
 * These colors push people to LIVE and ACHIEVE!
 */

export const Colors = {
  // Primary - Energizing Orange/Coral (Sunrise Energy)
  primary: {
    50: '#FFF5F0',
    100: '#FFEBE0',
    200: '#FFD4BD',
    300: '#FFB899',
    400: '#FF9B70',
    500: '#FF6B35', // Main brand color - Vibrant Sunrise Orange
    600: '#E85A2A',
    700: '#CC4A20',
    800: '#A63D1A',
    900: '#803015',
  },

  // Secondary - Warm Coral Pink (Passion & Heart)
  secondary: {
    50: '#FFF0F3',
    100: '#FFE1E8',
    200: '#FFC7D4',
    300: '#FFA3B8',
    400: '#FF7A9A',
    500: '#FF4D7D', // Passionate Pink
    600: '#E63D6B',
    700: '#CC2D5A',
    800: '#A6244A',
    900: '#801B3A',
  },

  // Accent - Golden Yellow (Achievement & Success)
  accent: {
    50: '#FFFBEB',
    100: '#FFF6D6',
    200: '#FFECAD',
    300: '#FFE085',
    400: '#FFD35C',
    500: '#FFC233', // Golden Achievement
    600: '#E6AE2E',
    700: '#CC9A29',
    800: '#A67D21',
    900: '#806119',
  },

  // Success - Vibrant Green (Growth & Progress)
  success: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    200: '#A7F3D0',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#10B981', // Growth Green
    600: '#059669',
    700: '#047857',
    800: '#065F46',
    900: '#064E3B',
  },

  // Warning - Amber (Gentle Reminder)
  warning: {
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
  },

  // Error - Red (Urgency)
  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },

  // Neutral - Warm Grays (Soft & Inviting)
  neutral: {
    50: '#FAFAF9',
    100: '#F5F5F4',
    200: '#E7E5E4',
    300: '#D6D3D1',
    400: '#A8A29E',
    500: '#78716C',
    600: '#57534E',
    700: '#44403C',
    800: '#292524',
    900: '#1C1917',
  },

  // Background Colors
  background: {
    light: '#FFFBF7', // Warm white
    dark: '#1A1512',  // Warm dark
    card: '#FFFFFF',
    cardDark: '#262220',
  },

  // Text Colors
  text: {
    primary: '#1C1917',
    secondary: '#57534E',
    tertiary: '#78716C',
    inverse: '#FFFFFF',
    muted: '#A8A29E',
  },

  // Gradient Presets (for LinearGradient)
  gradients: {
    // Main sunrise gradient - most used
    sunrise: ['#FF6B35', '#FF4D7D', '#FFC233'],
    
    // Morning energy
    morning: ['#FF9B70', '#FF6B35', '#E85A2A'],
    
    // Golden hour (achievement)
    golden: ['#FFC233', '#FF6B35', '#FF4D7D'],
    
    // Passion & motivation
    passion: ['#FF4D7D', '#FF6B35', '#FFC233'],
    
    // Growth & success
    growth: ['#10B981', '#34D399', '#6EE7B7'],
    
    // Calm sunset (reflection)
    sunset: ['#FF6B35', '#CC4A20', '#803015'],
    
    // Premium dark
    darkPremium: ['#292524', '#1C1917', '#0F0D0C'],
    
    // Card backgrounds
    cardGlow: ['rgba(255, 107, 53, 0.1)', 'rgba(255, 77, 125, 0.05)', 'rgba(255, 194, 51, 0.1)'],
  },

  // Transparent variants
  transparent: {
    primary10: 'rgba(255, 107, 53, 0.1)',
    primary20: 'rgba(255, 107, 53, 0.2)',
    primary30: 'rgba(255, 107, 53, 0.3)',
    secondary10: 'rgba(255, 77, 125, 0.1)',
    secondary20: 'rgba(255, 77, 125, 0.2)',
    accent10: 'rgba(255, 194, 51, 0.1)',
    accent20: 'rgba(255, 194, 51, 0.2)',
    black10: 'rgba(0, 0, 0, 0.1)',
    black20: 'rgba(0, 0, 0, 0.2)',
    black50: 'rgba(0, 0, 0, 0.5)',
    white10: 'rgba(255, 255, 255, 0.1)',
    white20: 'rgba(255, 255, 255, 0.2)',
    white50: 'rgba(255, 255, 255, 0.5)',
    white80: 'rgba(255, 255, 255, 0.8)',
  },
};

export default Colors;
