import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, Path, G } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';

export type DelaState =
  | 'idle'
  | 'greeting'
  | 'curious'
  | 'thinking'
  | 'encouraging'
  | 'celebrating';

interface DelaAvatarProps {
  state?: DelaState;
  size?: number;
}

function getMouthPath(state: DelaState): string {
  switch (state) {
    case 'greeting':
    case 'celebrating':
      // Wide smile
      return 'M 43 64 Q 50 72 57 64';
    case 'thinking':
      // Flat line
      return 'M 44 65 L 56 65';
    case 'curious':
    case 'encouraging':
      // Medium smile
      return 'M 44 64 Q 50 70 56 64';
    default:
      // Small smile (idle)
      return 'M 45 64 Q 50 68 55 64';
  }
}

const AnimatedG = Animated.createAnimatedComponent(G);

const DelaAvatar: React.FC<DelaAvatarProps> = ({ state = 'idle', size = 120 }) => {
  // Breathing scale
  const breathScale = useSharedValue(1);
  // Vertical bounce / translateY
  const translateY = useSharedValue(0);
  // Tail rotation
  const tailRotation = useSharedValue(0);
  // Eye blink scale (scaleY on eye circles)
  const eyeScaleY = useSharedValue(1);

  // ── Breathing animation ─────────────────────────────────────────────────────
  const startBreathing = (amplitude: number, duration: number) => {
    cancelAnimation(breathScale);
    breathScale.value = withRepeat(
      withSequence(
        withTiming(1 + amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
        withTiming(1 - amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  };

  // ── Tail wag animation ──────────────────────────────────────────────────────
  const startTailWag = (amplitude: number, duration: number, reps: number) => {
    cancelAnimation(tailRotation);
    if (reps < 0) {
      // Infinite repeat
      tailRotation.value = withRepeat(
        withSequence(
          withTiming(amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      );
    } else {
      tailRotation.value = withRepeat(
        withSequence(
          withTiming(amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
        ),
        reps,
        false,
      );
    }
  };

  // ── Bounce animation ────────────────────────────────────────────────────────
  const triggerBounce = (height: number) => {
    cancelAnimation(translateY);
    translateY.value = withSequence(
      withTiming(-height, { duration: 200, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 6, stiffness: 180 }),
    );
  };

  // ── Eye blink ───────────────────────────────────────────────────────────────
  const scheduleBlink = () => {
    const delay = 3000 + Math.random() * 2000;
    eyeScaleY.value = withDelay(
      delay,
      withSequence(
        withTiming(0.1, { duration: 80 }),
        withTiming(1, { duration: 80 }),
      ),
    );
  };

  // Blink loop using JS interval to reschedule after each blink
  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout>;

    const doBlink = () => {
      eyeScaleY.value = withSequence(
        withTiming(0.1, { duration: 80 }),
        withTiming(1, { duration: 80 }),
      );
      const nextDelay = 3000 + Math.random() * 2000;
      blinkTimeout = setTimeout(doBlink, nextDelay);
    };

    const initialDelay = 2000 + Math.random() * 1500;
    blinkTimeout = setTimeout(doBlink, initialDelay);

    return () => clearTimeout(blinkTimeout);
  }, []);

  // ── State-driven effects ────────────────────────────────────────────────────
  useEffect(() => {
    switch (state) {
      case 'idle':
        startBreathing(0.03, 2000);
        startTailWag(15, 1200, -1);
        break;

      case 'greeting':
      case 'celebrating':
        startBreathing(0.03, 2000);
        triggerBounce(15);
        startTailWag(25, 300, 6);
        break;

      case 'thinking':
        startBreathing(0.01, 3000);
        startTailWag(5, 1500, -1);
        break;

      case 'curious':
      case 'encouraging':
        startBreathing(0.03, 2000);
        triggerBounce(10);
        startTailWag(15, 900, -1);
        break;

      default:
        startBreathing(0.03, 2000);
        startTailWag(15, 1200, -1);
    }
  }, [state]);

  // ── Animated styles ─────────────────────────────────────────────────────────
  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: breathScale.value },
    ],
  }));

  const tailStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tailRotation.value}deg` }],
  }));

  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: eyeScaleY.value }],
  }));

  const mouthPath = getMouthPath(state);

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      {/* Coral glow background */}
      <View
        style={[
          styles.glowCircle,
          {
            width: size * 0.9,
            height: size * 0.9,
            borderRadius: size * 0.45,
            top: size * 0.05,
            left: size * 0.05,
          },
        ]}
      />

      {/* Main animated container */}
      <Animated.View style={[StyleSheet.absoluteFill, containerStyle]}>
        {/* Tail (behind body) */}
        <Animated.View style={[StyleSheet.absoluteFill, tailStyle, styles.tailContainer]}>
          <Svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={StyleSheet.absoluteFill}
          >
            {/* Tail: a teardrop/oval behind lower-right of body */}
            <Ellipse
              cx={72}
              cy={80}
              rx={10}
              ry={16}
              fill="#F47B64"
              transform="rotate(-30 72 80)"
            />
            <Ellipse
              cx={72}
              cy={80}
              rx={6}
              ry={10}
              fill="#FFEEDD"
              transform="rotate(-30 72 80)"
            />
          </Svg>
        </Animated.View>

        {/* Fox body SVG */}
        <Svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          style={StyleSheet.absoluteFill}
        >
          {/* Left ear */}
          <Path d="M 25 35 L 20 15 L 38 28 Z" fill="#F47B64" />
          {/* Left ear inner */}
          <Path d="M 26 32 L 23 19 L 35 28 Z" fill="#FFB89A" />

          {/* Right ear */}
          <Path d="M 75 35 L 80 15 L 62 28 Z" fill="#F47B64" />
          {/* Right ear inner */}
          <Path d="M 74 32 L 77 19 L 65 28 Z" fill="#FFB89A" />

          {/* Main face circle */}
          <Circle cx={50} cy={55} r={35} fill="#F47B64" />

          {/* Cream belly ellipse */}
          <Ellipse cx={50} cy={65} rx={25} ry={22} fill="#FFEEDD" />

          {/* Left eye white highlight */}
          <Circle cx={38} cy={48} r={7} fill="white" />
          {/* Right eye white highlight */}
          <Circle cx={62} cy={48} r={7} fill="white" />
        </Svg>

        {/* Eyes with blink animation */}
        <Animated.View style={[StyleSheet.absoluteFill, eyeStyle]}>
          <Svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={StyleSheet.absoluteFill}
          >
            {/* Left eye pupil */}
            <Circle cx={38} cy={48} r={5} fill="#2D1B0E" />
            {/* Left eye shine */}
            <Circle cx={40} cy={46} r={1.5} fill="white" />

            {/* Right eye pupil */}
            <Circle cx={62} cy={48} r={5} fill="#2D1B0E" />
            {/* Right eye shine */}
            <Circle cx={64} cy={46} r={1.5} fill="white" />
          </Svg>
        </Animated.View>

        {/* Nose and Mouth (static layer on top) */}
        <Svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          {/* Nose */}
          <Ellipse cx={50} cy={60} rx={4} ry={3} fill="#2D1B0E" />

          {/* Mouth — shape changes by state */}
          <Path
            d={mouthPath}
            stroke="#2D1B0E"
            strokeWidth={1.8}
            strokeLinecap="round"
            fill="none"
          />

          {/* Cheek blush left */}
          <Ellipse cx={30} cy={58} rx={6} ry={4} fill="rgba(255,150,120,0.3)" />
          {/* Cheek blush right */}
          <Ellipse cx={70} cy={58} rx={6} ry={4} fill="rgba(255,150,120,0.3)" />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    backgroundColor: 'rgba(244,123,100,0.15)',
  },
  tailContainer: {
    // Tail pivots from the body center-bottom area
    transformOrigin: '50% 75%',
  },
});

export default DelaAvatar;
