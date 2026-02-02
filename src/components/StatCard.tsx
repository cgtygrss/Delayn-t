/**
 * StatCard - Modern stat display with animations
 * Used for displaying metrics like streak, XP, goals count
 */

import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';

interface StatCardProps {
  value: number | string;
  label: string;
  icon: React.ReactNode;
  delay?: number;
  accentColor?: string;
  size?: 'small' | 'medium' | 'large';
}

export const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  icon,
  delay = 0,
  accentColor,
  size = 'medium',
}) => {
  const { theme, isDark } = useTheme();
  const progress = useSharedValue(0);
  const valueProgress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 100 }));
    valueProgress.value = withDelay(delay + 100, withTiming(1, { duration: 600 }));
  }, [delay]);

  const containerStyle = useAnimatedStyle(() => {
    const scale = interpolate(progress.value, [0, 1], [0.8, 1], Extrapolate.CLAMP);
    const opacity = interpolate(progress.value, [0, 1], [0, 1], Extrapolate.CLAMP);

    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const valueStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      valueProgress.value,
      [0, 1],
      [10, 0],
      Extrapolate.CLAMP
    );
    return {
      transform: [{ translateY }],
      opacity: valueProgress.value,
    };
  });

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: { padding: 12 },
          icon: { fontSize: 20, marginBottom: 4 },
          value: { fontSize: 18 },
          label: { fontSize: 10 },
        };
      case 'large':
        return {
          container: { padding: 24 },
          icon: { fontSize: 32, marginBottom: 12 },
          value: { fontSize: 32 },
          label: { fontSize: 14 },
        };
      default:
        return {
          container: { padding: 16 },
          icon: { fontSize: 24, marginBottom: 8 },
          value: { fontSize: 24 },
          label: { fontSize: 12 },
        };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <Animated.View
      style={[
        styles.container,
        sizeStyles.container,
        {
          backgroundColor: isDark 
            ? 'rgba(255, 255, 255, 0.06)' 
            : theme.card,
          borderColor: accentColor 
            ? `${accentColor}30` 
            : isDark 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(0, 0, 0, 0.05)',
        },
        containerStyle,
      ]}
    >
      <View style={[styles.iconContainer, sizeStyles.icon]}>
        {icon}
      </View>
      <Animated.Text
        style={[
          styles.value,
          sizeStyles.value,
          { color: accentColor || theme.text },
          valueStyle,
        ]}
      >
        {value}
      </Animated.Text>
      <Text style={[styles.label, sizeStyles.label, { color: theme.textTertiary }]}>
        {label}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  label: {
    marginTop: 2,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default StatCard;
