/**
 * Delayn't - Gradient Background Component
 * 
 * Beautiful gradient backgrounds that inspire action
 */

import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme';

export type GradientType = 
  | 'sunrise' 
  | 'morning' 
  | 'golden' 
  | 'passion' 
  | 'growth' 
  | 'sunset' 
  | 'darkPremium' 
  | 'cardGlow';

interface GradientBackgroundProps {
  type?: GradientType;
  colors?: string[];
  style?: ViewStyle;
  children?: React.ReactNode;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  type = 'sunrise',
  colors,
  style,
  children,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
}) => {
  const gradientColors = colors || Colors.gradients[type] || Colors.gradients.sunrise;

  return (
    <LinearGradient
      colors={gradientColors as any}
      start={start}
      end={end}
      style={[styles.gradient, style]}
    >
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

export default GradientBackground;
