import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Path,
  G,
  Defs,
  RadialGradient,
  LinearGradient,
  Stop,
} from 'react-native-svg';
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
  interpolate,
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
      return 'M 41 64 Q 50 75 59 64';
    case 'thinking':
      return 'M 44 65 L 56 65';
    case 'curious':
    case 'encouraging':
      return 'M 43 64 Q 50 71 57 64';
    default:
      return 'M 45 64 Q 50 68 55 64';
  }
}

const AnimatedView = Animated.View;

const DelaAvatar: React.FC<DelaAvatarProps> = ({ state = 'idle', size = 120 }) => {
  const blinkRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // -- Core transforms --
  const floatY = useSharedValue(0);
  const floatX = useSharedValue(0);
  const breathScale = useSharedValue(1);
  const bounceY = useSharedValue(0);
  const bodyRotateZ = useSharedValue(0);

  // -- 3D tilt --
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  // -- Tail --
  const tailRotation = useSharedValue(0);

  // -- Eyes --
  const eyeScaleY = useSharedValue(1);
  const pupilOffsetX = useSharedValue(0);
  const pupilOffsetY = useSharedValue(0);

  // -- Ears --
  const leftEarRotate = useSharedValue(0);
  const rightEarRotate = useSharedValue(0);

  // -- Glow --
  const glowScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.15);

  // -- Cheek blush --
  const blushOpacity = useSharedValue(0.3);

  // ── Helpers ──────────────────────────────────────────────────────

  const animateFloat = (ampY: number, ampX: number, durY: number, durX: number) => {
    cancelAnimation(floatY);
    cancelAnimation(floatX);
    floatY.value = withRepeat(
      withSequence(
        withTiming(-ampY, { duration: durY, easing: Easing.inOut(Easing.sin) }),
        withTiming(ampY, { duration: durY, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
    floatX.value = withRepeat(
      withSequence(
        withTiming(ampX, { duration: durX, easing: Easing.inOut(Easing.sin) }),
        withTiming(-ampX, { duration: durX, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
  };

  const animateBreathing = (amp: number, dur: number) => {
    cancelAnimation(breathScale);
    breathScale.value = withRepeat(
      withSequence(
        withTiming(1 + amp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(1 - amp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
  };

  const animateTail = (amp: number, dur: number, reps: number) => {
    cancelAnimation(tailRotation);
    tailRotation.value = withRepeat(
      withSequence(
        withTiming(amp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(-amp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      reps, false,
    );
  };

  const animateEars = (amp: number, dur: number) => {
    cancelAnimation(leftEarRotate);
    cancelAnimation(rightEarRotate);
    leftEarRotate.value = withRepeat(
      withSequence(
        withTiming(-amp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(amp * 0.5, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
    rightEarRotate.value = withRepeat(
      withSequence(
        withDelay(dur * 0.3,
          withTiming(amp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        ),
        withTiming(-amp * 0.5, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
  };

  const animateTilt = (xAmp: number, yAmp: number, dur: number) => {
    cancelAnimation(tiltX);
    cancelAnimation(tiltY);
    tiltX.value = withRepeat(
      withSequence(
        withTiming(xAmp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(-xAmp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
    tiltY.value = withRepeat(
      withSequence(
        withTiming(yAmp, { duration: dur * 1.3, easing: Easing.inOut(Easing.sin) }),
        withTiming(-yAmp, { duration: dur * 1.3, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
  };

  const animateGlow = (scaleAmp: number, opacityMax: number, dur: number) => {
    cancelAnimation(glowScale);
    cancelAnimation(glowOpacity);
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1 + scaleAmp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(opacityMax, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(opacityMax * 0.5, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      ),
      -1, false,
    );
  };

  const triggerBounce = (height: number) => {
    cancelAnimation(bounceY);
    bounceY.value = withSequence(
      withTiming(-height, { duration: 180, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 5, stiffness: 200 }),
    );
  };

  const triggerWobble = () => {
    cancelAnimation(bodyRotateZ);
    bodyRotateZ.value = withSequence(
      withTiming(8, { duration: 100 }),
      withTiming(-8, { duration: 100 }),
      withTiming(5, { duration: 80 }),
      withTiming(-5, { duration: 80 }),
      withTiming(0, { duration: 100 }),
    );
  };

  const movePupils = (x: number, y: number, dur: number) => {
    cancelAnimation(pupilOffsetX);
    cancelAnimation(pupilOffsetY);
    if (x === 0 && y === 0) {
      pupilOffsetX.value = withTiming(0, { duration: dur });
      pupilOffsetY.value = withTiming(0, { duration: dur });
    } else {
      pupilOffsetX.value = withRepeat(
        withSequence(
          withTiming(x, { duration: dur, easing: Easing.inOut(Easing.sin) }),
          withTiming(-x, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        ),
        -1, false,
      );
      pupilOffsetY.value = withRepeat(
        withSequence(
          withTiming(y, { duration: dur * 1.5, easing: Easing.inOut(Easing.sin) }),
          withTiming(-y, { duration: dur * 1.5, easing: Easing.inOut(Easing.sin) }),
        ),
        -1, false,
      );
    }
  };

  // ── Blink loop ─────────────────────────────────────────────────

  useEffect(() => {
    const doBlink = () => {
      eyeScaleY.value = withSequence(
        withTiming(0.05, { duration: 70 }),
        withTiming(1, { duration: 90 }),
      );
      const next = 2500 + Math.random() * 2500;
      blinkRef.current = setTimeout(doBlink, next);
    };
    blinkRef.current = setTimeout(doBlink, 1500 + Math.random() * 1500);
    return () => { if (blinkRef.current) clearTimeout(blinkRef.current); };
  }, []);

  // ── State machine ──────────────────────────────────────────────

  useEffect(() => {
    switch (state) {
      case 'idle':
        animateFloat(6, 3, 2800, 3500);
        animateBreathing(0.035, 2200);
        animateTail(18, 1000, -1);
        animateEars(3, 2000);
        animateTilt(2, 1.5, 3000);
        animateGlow(0.08, 0.18, 2500);
        movePupils(1.5, 0.8, 2500);
        blushOpacity.value = withTiming(0.3, { duration: 300 });
        break;

      case 'greeting':
        animateFloat(8, 5, 2000, 2500);
        animateBreathing(0.04, 1800);
        triggerBounce(18);
        triggerWobble();
        animateTail(30, 200, 10);
        animateEars(6, 600);
        animateTilt(4, 3, 1500);
        animateGlow(0.15, 0.3, 1200);
        movePupils(0, 0, 200);
        blushOpacity.value = withTiming(0.5, { duration: 200 });
        break;

      case 'curious':
        animateFloat(4, 6, 3000, 2200);
        animateBreathing(0.03, 2400);
        animateTail(12, 1200, -1);
        animateEars(8, 800);
        // Head tilt to one side
        cancelAnimation(tiltX);
        cancelAnimation(tiltY);
        tiltY.value = withSpring(6, { damping: 8, stiffness: 120 });
        tiltX.value = withRepeat(
          withSequence(
            withTiming(2, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
            withTiming(-1, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
          ),
          -1, false,
        );
        animateGlow(0.1, 0.22, 2000);
        // Pupils look around curiously
        movePupils(2.5, 1.5, 1800);
        blushOpacity.value = withTiming(0.35, { duration: 300 });
        break;

      case 'thinking':
        animateFloat(2, 1, 4000, 5000);
        animateBreathing(0.015, 3500);
        animateTail(5, 2000, -1);
        animateEars(1, 3000);
        animateTilt(1, 0.5, 4000);
        animateGlow(0.05, 0.12, 3000);
        // Pupils look up-left (thinking)
        cancelAnimation(pupilOffsetX);
        cancelAnimation(pupilOffsetY);
        pupilOffsetX.value = withTiming(-2, { duration: 500 });
        pupilOffsetY.value = withTiming(-2, { duration: 500 });
        blushOpacity.value = withTiming(0.2, { duration: 300 });
        break;

      case 'encouraging':
        animateFloat(7, 4, 2200, 2800);
        animateBreathing(0.04, 2000);
        triggerBounce(12);
        animateTail(20, 600, -1);
        animateEars(5, 1000);
        animateTilt(3, 2, 2000);
        animateGlow(0.12, 0.25, 1800);
        movePupils(0, 0, 200);
        blushOpacity.value = withTiming(0.45, { duration: 200 });
        break;

      case 'celebrating':
        animateFloat(10, 8, 1500, 1800);
        animateBreathing(0.05, 1500);
        animateEars(10, 400);
        animateGlow(0.2, 0.4, 800);
        movePupils(0, 0, 150);
        blushOpacity.value = withTiming(0.6, { duration: 150 });
        // Multi-bounce celebration
        cancelAnimation(bounceY);
        bounceY.value = withSequence(
          withTiming(-22, { duration: 150, easing: Easing.out(Easing.quad) }),
          withSpring(0, { damping: 4, stiffness: 250 }),
          withDelay(200,
            withSequence(
              withTiming(-18, { duration: 150, easing: Easing.out(Easing.quad) }),
              withSpring(0, { damping: 5, stiffness: 200 }),
            ),
          ),
          withDelay(200,
            withSequence(
              withTiming(-12, { duration: 150, easing: Easing.out(Easing.quad) }),
              withSpring(0, { damping: 6, stiffness: 180 }),
            ),
          ),
        );
        // Spin wobble
        cancelAnimation(bodyRotateZ);
        bodyRotateZ.value = withSequence(
          withTiming(12, { duration: 80 }),
          withTiming(-12, { duration: 80 }),
          withTiming(10, { duration: 70 }),
          withTiming(-10, { duration: 70 }),
          withTiming(6, { duration: 60 }),
          withTiming(-6, { duration: 60 }),
          withTiming(0, { duration: 80 }),
        );
        animateTail(35, 150, 14);
        break;
    }
  }, [state]);

  // ── Animated styles ────────────────────────────────────────────

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: floatY.value + bounceY.value },
      { translateX: floatX.value },
      { scale: breathScale.value },
      { rotateZ: `${bodyRotateZ.value}deg` },
      { rotateX: `${tiltX.value}deg` },
      { rotateY: `${tiltY.value}deg` },
    ],
  }));

  const tailStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tailRotation.value}deg` }],
  }));

  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: eyeScaleY.value }],
  }));

  const leftEarStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${leftEarRotate.value}deg` }],
  }));

  const rightEarStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rightEarRotate.value}deg` }],
  }));

  const pupilStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: pupilOffsetX.value },
      { translateY: pupilOffsetY.value },
    ],
  }));

  const blushStyle = useAnimatedStyle(() => ({
    opacity: blushOpacity.value,
  }));

  const mouthPath = getMouthPath(state);

  return (
    <View style={[styles.wrapper, { width: size + 20, height: size + 20 }]}>
      {/* Pulsing glow */}
      <AnimatedView
        style={[
          styles.glowCircle,
          {
            width: size * 1.1,
            height: size * 1.1,
            borderRadius: size * 0.55,
            top: (size + 20 - size * 1.1) / 2,
            left: (size + 20 - size * 1.1) / 2,
          },
          glowStyle,
        ]}
      />

      {/* Shadow on ground */}
      <AnimatedView
        style={[
          styles.shadow,
          {
            width: size * 0.5,
            height: size * 0.08,
            borderRadius: size * 0.25,
            bottom: 0,
            left: (size + 20 - size * 0.5) / 2,
          },
          useAnimatedStyle(() => ({
            opacity: interpolate(floatY.value + bounceY.value, [-25, 0, 10], [0.08, 0.2, 0.25]),
            transform: [
              { scaleX: interpolate(floatY.value + bounceY.value, [-25, 0, 10], [0.7, 1, 1.15]) },
            ],
          })),
        ]}
      />

      {/* Main body container with all 3D transforms */}
      <AnimatedView style={[{ width: size, height: size, position: 'absolute', top: 10, left: 10 }, bodyStyle]}>

        {/* Tail (behind body) */}
        <AnimatedView style={[StyleSheet.absoluteFill, tailStyle, styles.tailContainer]}>
          <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="tailGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#F47B64" />
                <Stop offset="1" stopColor="#E05A45" />
              </LinearGradient>
            </Defs>
            <Ellipse cx={73} cy={78} rx={11} ry={18} fill="url(#tailGrad)" transform="rotate(-30 73 78)" />
            <Ellipse cx={73} cy={78} rx={6} ry={11} fill="#FFEEDD" transform="rotate(-30 73 78)" />
            {/* Tail highlight for 3D */}
            <Ellipse cx={71} cy={74} rx={4} ry={8} fill="rgba(255,255,255,0.15)" transform="rotate(-30 71 74)" />
          </Svg>
        </AnimatedView>

        {/* Left ear with independent animation */}
        <AnimatedView style={[styles.earLeft, { width: size, height: size }, leftEarStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="earLeftGrad" x1="0" y1="0" x2="0.5" y2="1">
                <Stop offset="0" stopColor="#F98C70" />
                <Stop offset="1" stopColor="#E05A45" />
              </LinearGradient>
            </Defs>
            <Path d="M 25 35 L 18 12 L 40 28 Z" fill="url(#earLeftGrad)" />
            <Path d="M 27 32 L 22 17 L 36 28 Z" fill="#FFB89A" />
            {/* Inner ear shadow */}
            <Path d="M 28 30 L 24 20 L 34 28 Z" fill="rgba(0,0,0,0.05)" />
          </Svg>
        </AnimatedView>

        {/* Right ear with independent animation */}
        <AnimatedView style={[styles.earRight, { width: size, height: size }, rightEarStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="earRightGrad" x1="0.5" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#F98C70" />
                <Stop offset="1" stopColor="#E05A45" />
              </LinearGradient>
            </Defs>
            <Path d="M 75 35 L 82 12 L 60 28 Z" fill="url(#earRightGrad)" />
            <Path d="M 73 32 L 78 17 L 64 28 Z" fill="#FFB89A" />
            <Path d="M 72 30 L 76 20 L 66 28 Z" fill="rgba(0,0,0,0.05)" />
          </Svg>
        </AnimatedView>

        {/* Fox body with 3D gradients */}
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="faceGrad" cx="45%" cy="40%" rx="35" ry="35">
              <Stop offset="0" stopColor="#FF9B80" />
              <Stop offset="0.5" stopColor="#F47B64" />
              <Stop offset="1" stopColor="#D9604A" />
            </RadialGradient>
            <RadialGradient id="bellyGrad" cx="50%" cy="35%" rx="22" ry="16">
              <Stop offset="0" stopColor="#FEEBD6" />
              <Stop offset="0.7" stopColor="#FDD9B5" />
              <Stop offset="1" stopColor="#F5C8A8" />
            </RadialGradient>
          </Defs>

          {/* Face with radial gradient for 3D depth */}
          <Circle cx={50} cy={55} r={35} fill="url(#faceGrad)" />

          {/* 3D highlight on forehead */}
          <Ellipse cx={44} cy={42} rx={14} ry={10} fill="rgba(255,255,255,0.12)" />

          {/* Belly with gradient */}
          <Ellipse cx={50} cy={68} rx={22} ry={16} fill="url(#bellyGrad)" />

          {/* Subtle chin shadow */}
          <Ellipse cx={50} cy={82} rx={18} ry={6} fill="rgba(0,0,0,0.06)" />

          {/* Eye whites with subtle shadow ring */}
          <Circle cx={38} cy={48} r={8} fill="rgba(0,0,0,0.04)" />
          <Circle cx={62} cy={48} r={8} fill="rgba(0,0,0,0.04)" />
          <Circle cx={38} cy={48} r={7} fill="white" />
          <Circle cx={62} cy={48} r={7} fill="white" />
        </Svg>

        {/* Eyes with blink + pupil movement */}
        <AnimatedView style={[StyleSheet.absoluteFill, eyeStyle]}>
          <AnimatedView style={[StyleSheet.absoluteFill, pupilStyle]}>
            <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
              <Defs>
                <RadialGradient id="pupilGradL" cx="55%" cy="40%">
                  <Stop offset="0" stopColor="#4A2810" />
                  <Stop offset="1" stopColor="#1A0A02" />
                </RadialGradient>
                <RadialGradient id="pupilGradR" cx="55%" cy="40%">
                  <Stop offset="0" stopColor="#4A2810" />
                  <Stop offset="1" stopColor="#1A0A02" />
                </RadialGradient>
              </Defs>
              {/* Left pupil with gradient */}
              <Circle cx={38} cy={48} r={5} fill="url(#pupilGradL)" />
              {/* Left eye shine (large) */}
              <Circle cx={40.5} cy={45.5} r={2} fill="white" />
              {/* Left eye shine (small) */}
              <Circle cx={36.5} cy={50} r={0.8} fill="rgba(255,255,255,0.6)" />

              {/* Right pupil with gradient */}
              <Circle cx={62} cy={48} r={5} fill="url(#pupilGradR)" />
              {/* Right eye shine (large) */}
              <Circle cx={64.5} cy={45.5} r={2} fill="white" />
              {/* Right eye shine (small) */}
              <Circle cx={60.5} cy={50} r={0.8} fill="rgba(255,255,255,0.6)" />
            </Svg>
          </AnimatedView>
        </AnimatedView>

        {/* Nose, mouth, whiskers, cheeks */}
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <RadialGradient id="noseGrad" cx="40%" cy="35%">
              <Stop offset="0" stopColor="#3D2215" />
              <Stop offset="1" stopColor="#1A0A02" />
            </RadialGradient>
          </Defs>

          {/* Nose with 3D gradient */}
          <Ellipse cx={50} cy={59.5} rx={4.5} ry={3.5} fill="url(#noseGrad)" />
          {/* Nose highlight */}
          <Ellipse cx={48.5} cy={58.5} rx={1.5} ry={1} fill="rgba(255,255,255,0.25)" />

          {/* Mouth */}
          <Path d={mouthPath} stroke="#2D1B0E" strokeWidth={1.8} strokeLinecap="round" fill="none" />

          {/* Whiskers left */}
          <Path d="M 28 56 L 15 53" stroke="rgba(45,27,14,0.2)" strokeWidth={0.7} strokeLinecap="round" />
          <Path d="M 28 59 L 14 59" stroke="rgba(45,27,14,0.2)" strokeWidth={0.7} strokeLinecap="round" />
          <Path d="M 28 62 L 15 65" stroke="rgba(45,27,14,0.2)" strokeWidth={0.7} strokeLinecap="round" />

          {/* Whiskers right */}
          <Path d="M 72 56 L 85 53" stroke="rgba(45,27,14,0.2)" strokeWidth={0.7} strokeLinecap="round" />
          <Path d="M 72 59 L 86 59" stroke="rgba(45,27,14,0.2)" strokeWidth={0.7} strokeLinecap="round" />
          <Path d="M 72 62 L 85 65" stroke="rgba(45,27,14,0.2)" strokeWidth={0.7} strokeLinecap="round" />
        </Svg>

        {/* Cheek blush with animated opacity */}
        <AnimatedView style={[StyleSheet.absoluteFill, blushStyle]}>
          <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Ellipse cx={28} cy={58} rx={7} ry={4.5} fill="rgba(255,130,100,0.5)" />
            <Ellipse cx={72} cy={58} rx={7} ry={4.5} fill="rgba(255,130,100,0.5)" />
          </Svg>
        </AnimatedView>
      </AnimatedView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  glowCircle: {
    position: 'absolute',
    backgroundColor: 'rgba(244,123,100,0.2)',
  },
  shadow: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  tailContainer: {
    transformOrigin: '50% 75%',
  },
  earLeft: {
    position: 'absolute',
    transformOrigin: '30% 35%',
  },
  earRight: {
    position: 'absolute',
    transformOrigin: '70% 35%',
  },
});

export default DelaAvatar;
