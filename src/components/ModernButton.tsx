/**
 * ModernButton - Sleek animated button with multiple variants
 * Based on UI/UX Pro Max guidelines:
 * - 44x44px minimum touch targets
 * - 150-300ms transitions
 * - Proper hover/press states
 */

import React from 'react';
import { StyleSheet, Text, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

interface ModernButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'danger';
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ModernButton: React.FC<ModernButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getSizeStyles = (): { button: ViewStyle; text: TextStyle } => {
    switch (size) {
      case 'small':
        return {
          button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
          text: { fontSize: 14 },
        };
      case 'large':
        return {
          button: { paddingHorizontal: 32, paddingVertical: 18, borderRadius: 20 },
          text: { fontSize: 18 },
        };
      default:
        return {
          button: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
          text: { fontSize: 16 },
        };
    }
  };

  const getVariantStyles = (): { button: ViewStyle; text: TextStyle; gradient?: string[] } => {
    const isDisabled = disabled || loading;
    
    switch (variant) {
      case 'secondary':
        return {
          button: {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : theme.surfaceSubtle,
          },
          text: { color: theme.text },
        };
      case 'outline':
        return {
          button: {
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderColor: isDisabled ? theme.textTertiary : theme.primary,
          },
          text: { color: isDisabled ? theme.textTertiary : theme.primary },
        };
      case 'ghost':
        return {
          button: { backgroundColor: 'transparent' },
          text: { color: theme.primary },
        };
      case 'success':
        return {
          button: {},
          text: { color: '#FFFFFF' },
          gradient: isDisabled ? ['#6EE7B7', '#6EE7B7'] : ['#10B981', '#059669'],
        };
      case 'danger':
        return {
          button: {},
          text: { color: '#FFFFFF' },
          gradient: isDisabled ? ['#FCA5A5', '#FCA5A5'] : ['#EF4444', '#DC2626'],
        };
      default:
        return {
          button: {},
          text: { color: '#FFFFFF' },
          gradient: isDisabled ? ['#FFB899', '#FFB899'] : ['#FF6B35', '#FF4D7D'],
        };
    }
  };

  const sizeStyles = getSizeStyles();
  const variantStyles = getVariantStyles();
  const isDisabled = disabled || loading;

  const buttonContent = (
    <>
      {loading ? (
        <ActivityIndicator color={variantStyles.text.color} size="small" />
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          <Text
            style={[
              styles.text,
              sizeStyles.text,
              variantStyles.text,
              icon && iconPosition === 'left' ? { marginLeft: 8 } : undefined,
              icon && iconPosition === 'right' ? { marginRight: 8 } : undefined,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </>
  );

  const buttonStyles = [
    styles.button,
    sizeStyles.button,
    variantStyles.button,
    fullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    style,
  ];

  if (variantStyles.gradient) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[animatedStyle, { borderRadius: sizeStyles.button.borderRadius }]}
      >
        <LinearGradient
          colors={variantStyles.gradient as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[buttonStyles, styles.gradientButton]}
        >
          {buttonContent}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[animatedStyle, buttonStyles]}
    >
      {buttonContent}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44, // Accessibility: minimum touch target
  },
  gradientButton: {
    overflow: 'hidden',
  },
  text: {
    fontWeight: '700',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.6,
  },
});

export default ModernButton;
