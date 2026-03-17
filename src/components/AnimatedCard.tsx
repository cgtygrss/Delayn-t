/**
 * AnimatedCard - Modern glassmorphism card with animations
 * Uses Reanimated for smooth 60fps animations
 * Based on UI/UX Pro Max: Glassmorphism + Aurora UI styles
 */

import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

interface AnimatedCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  delay?: number;
  variant?: 'glass' | 'solid' | 'gradient' | 'glow';
  gradientColors?: string[];
  glowColor?: string;
  disabled?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  style,
  onPress,
  delay = 0,
  variant = 'solid',
  gradientColors,
  glowColor,
  disabled = false,
}) => {
  const { theme, isDark } = useTheme();
  
  // Entrance animation
  const progress = useSharedValue(0);
  // Press animation
  const pressed = useSharedValue(0);
  
  useEffect(() => {
    progress.value = withTiming(1, { duration: 400 + delay });
  }, [delay]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      progress.value,
      [0, 1],
      [30, 0],
      Extrapolate.CLAMP
    );
    
    const opacity = interpolate(
      progress.value,
      [0, 1],
      [0, 1],
      Extrapolate.CLAMP
    );

    const scale = interpolate(
      pressed.value,
      [0, 1],
      [1, 0.98],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ translateY }, { scale }],
      opacity,
    };
  });

  const handlePressIn = () => {
    if (!disabled && onPress) {
      pressed.value = withSpring(1, { damping: 15, stiffness: 300 });
    }
  };

  const handlePressOut = () => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  };

  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: 24,
      overflow: 'hidden',
    };

    switch (variant) {
      case 'glass':
        return {
          ...baseStyle,
          backgroundColor: isDark 
            ? 'rgba(255, 255, 255, 0.08)' 
            : 'rgba(255, 255, 255, 0.7)',
          borderWidth: 1,
          borderColor: isDark 
            ? 'rgba(255, 255, 255, 0.12)' 
            : 'rgba(255, 255, 255, 0.5)',
        };
      case 'glow':
        return {
          ...baseStyle,
          backgroundColor: theme.card,
          shadowColor: glowColor || theme.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 8,
        };
      case 'gradient':
        return baseStyle;
      default:
        return {
          ...baseStyle,
          backgroundColor: theme.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.08,
          shadowRadius: 8,
          elevation: 4,
        };
    }
  };

  const content = (
    <Animated.View style={[styles.content, { padding: 20 }]}>
      {children}
    </Animated.View>
  );

  if (variant === 'gradient' && gradientColors) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || !onPress}
        style={[animatedContainerStyle, getCardStyle(), style]}
      >
        <LinearGradient
          colors={gradientColors as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {content}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || !onPress}
      style={[animatedContainerStyle, getCardStyle(), style]}
    >
      {content}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
});

export default AnimatedCard;
