/**
 * Delayn't - Streak Counter Component
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Shadows, Spacing } from '../theme';

interface StreakCounterProps {
  streak: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StreakCounter: React.FC<StreakCounterProps> = ({
  streak,
  label = 'Day Streak',
  size = 'md',
}) => {
  const sizes = {
    sm: { container: 60, icon: 16, number: 18, label: 8 },
    md: { container: 80, icon: 24, number: 28, label: 10 },
    lg: { container: 120, icon: 36, number: 42, label: 14 },
  };

  const currentSize = sizes[size];

  return (
    <LinearGradient
      colors={[Colors.accent[500], Colors.primary[500]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        {
          width: currentSize.container,
          height: currentSize.container,
          borderRadius: currentSize.container / 2,
        },
        Shadows.glowAccent,
      ]}
    >
      <Ionicons 
        name="flame" 
        size={currentSize.icon} 
        color="#FFF" 
        style={styles.icon}
      />
      <Text style={[styles.number, { fontSize: currentSize.number }]}>
        {streak}
      </Text>
      <Text style={[styles.label, { fontSize: currentSize.label }]}>
        {label}
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
  },
  icon: {
    position: 'absolute',
    top: 8,
    opacity: 0.8,
  },
  number: {
    fontWeight: '900',
    color: '#FFF',
    marginTop: 8,
  },
  label: {
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
});

export default StreakCounter;
