import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ChatBubbleProps {
  text: string;
  isUser: boolean;
  delay?: number;
}

export default function ChatBubble({ text, isUser, delay = 0 }: ChatBubbleProps) {
  const entering = isUser
    ? FadeInUp.delay(delay).springify()
    : FadeInDown.delay(delay).springify();

  if (isUser) {
    return (
      <Animated.View entering={entering} style={[styles.container, styles.userContainer]}>
        <View style={[styles.bubble, styles.userBubble]}>
          <Text style={[styles.text, styles.userText]}>{text}</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={entering} style={[styles.container, styles.delaContainer]}>
      <View style={styles.dot} />
      <View style={[styles.bubble, styles.delaBubble]}>
        <Text style={[styles.text, styles.delaText]}>{text}</Text>
      </View>
    </Animated.View>
  );
}

interface TypingIndicatorProps {
  delay?: number;
}

export function TypingIndicator({ delay = 0 }: TypingIndicatorProps) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify()}
      style={[styles.container, styles.delaContainer]}
    >
      <View style={styles.dot} />
      <View style={[styles.bubble, styles.delaBubble]}>
        <Text style={styles.typingDots}>...</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 16,
    alignItems: 'flex-end',
  },
  delaContainer: {
    justifyContent: 'flex-start',
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F47B64',
    marginRight: 8,
    marginBottom: 14,
  },
  bubble: {
    maxWidth: SCREEN_WIDTH * 0.7,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: '#F47B64',
    borderBottomRightRadius: 4,
  },
  delaBubble: {
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#FFFFFF',
  },
  delaText: {
    color: '#E2E8F0',
  },
  typingDots: {
    color: '#94A3B8',
    fontSize: 24,
    letterSpacing: 4,
  },
});
