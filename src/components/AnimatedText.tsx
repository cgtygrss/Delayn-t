/**
 * AnimatedText - Fade-in text with stagger animations
 * Adds polish to headings and important text
 */

import React, { useEffect } from 'react';
import { TextStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

interface AnimatedTextProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  delay?: number;
  duration?: number;
  slideFrom?: 'left' | 'right' | 'bottom' | 'top';
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  children,
  style,
  delay = 0,
  duration = 400,
  slideFrom = 'bottom',
}) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [delay, duration]);

  const animatedStyle = useAnimatedStyle(() => {
    const slideDistance = 20;
    
    let translateX = 0;
    let translateY = 0;
    
    switch (slideFrom) {
      case 'left':
        translateX = (1 - progress.value) * -slideDistance;
        break;
      case 'right':
        translateX = (1 - progress.value) * slideDistance;
        break;
      case 'top':
        translateY = (1 - progress.value) * -slideDistance;
        break;
      case 'bottom':
      default:
        translateY = (1 - progress.value) * slideDistance;
        break;
    }

    return {
      opacity: progress.value,
      transform: [{ translateX }, { translateY }],
    };
  });

  return (
    <Animated.Text style={[style, animatedStyle]}>
      {children}
    </Animated.Text>
  );
};

export default AnimatedText;
