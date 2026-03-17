/**
 * IconSymbol - Modern icon wrapper using Ionicons
 * Provides consistent styling and theming for icons
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface IconSymbolProps {
  name: IoniconsName;
  size?: number;
  color?: string;
  backgroundColor?: string;
  containerStyle?: ViewStyle;
  withBackground?: boolean;
}

export const IconSymbol: React.FC<IconSymbolProps> = ({
  name,
  size = 24,
  color,
  backgroundColor,
  containerStyle,
  withBackground = false,
}) => {
  const { theme, isDark } = useTheme();

  const iconColor = color || theme.text;
  const bgColor = backgroundColor || (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)');

  if (withBackground) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: bgColor,
            width: size * 1.8,
            height: size * 1.8,
            borderRadius: size * 0.9,
          },
          containerStyle,
        ]}
      >
        <Ionicons name={name} size={size} color={iconColor} />
      </View>
    );
  }

  return <Ionicons name={name} size={size} color={iconColor} style={containerStyle as any} />;
};

// Category icons mapping (replacing emojis)
export const getCategoryIcon = (category: string): IoniconsName => {
  const iconMap: Record<string, IoniconsName> = {
    health: 'fitness',
    education: 'book',
    creativity: 'color-palette',
    career: 'briefcase',
    finance: 'cash',
    relationships: 'heart',
    travel: 'airplane',
    personal: 'star',
    meditation: 'leaf',
    fitness: 'barbell',
  };
  return iconMap[category] || 'flag';
};

// Priority icons
export const getPriorityIcon = (priority: string): IoniconsName => {
  const iconMap: Record<string, IoniconsName> = {
    high: 'flame',
    medium: 'trending-up',
    low: 'leaf',
  };
  return iconMap[priority] || 'flag';
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default IconSymbol;
