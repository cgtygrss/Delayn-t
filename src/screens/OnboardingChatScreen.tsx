import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import DelaAvatar, { DelaState } from '../components/dela/DelaAvatar';
import ChatBubble, { TypingIndicator } from '../components/dela/ChatBubble';
import ChoiceChips from '../components/dela/ChoiceChips';
import {
  DELA_INTRO_MESSAGES,
  DELA_GOAL_CREATED_MESSAGES,
  DELA_GOAL_FALLBACK_MESSAGE,
  buildSteps,
  STEP_NAME,
  STEP_FOCUS_AREA,
  DelaChoice,
  DelaStep,
} from '../data/delaScript';
import { StorageService, OnboardingProfile } from '../services/storage';
import { FirestoreService } from '../services/firestoreService';
import { generateOnboardingGoal, ChatGoalSuggestion } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { usePremium } from '../context/PremiumContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OnboardingChatProps {
  onComplete: () => void;
}

interface ChatItem {
  id: string;
  type: 'dela' | 'user' | 'typing' | 'choices' | 'text-input' | 'goal-card';
  text?: string;
  choices?: DelaChoice[];
  selectedChoiceId?: string;
  goalSuggestion?: ChatGoalSuggestion;
}

const MESSAGE_DELAY = 600;
const TYPING_DELAY = 1200;

function getReaction(step: DelaStep, choiceId: string, name: string): string {
  const reaction =
    step.reactions.find((r) => r.choiceId === choiceId) ||
    step.reactions.find((r) => r.choiceId === '_any');
  if (!reaction) return '';
  const line = reaction.lines[Math.floor(Math.random() * reaction.lines.length)];
  return line.replace(/\{name\}/g, name);
}

function replaceName(text: string, name: string): string {
  return text.replace(/\{name\}/g, name);
}

export default function OnboardingChatScreen({ onComplete }: OnboardingChatProps) {
  const { user } = useAuth();
  const { isPremium } = usePremium();

  const [chatItems, setChatItems] = useState<ChatItem[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [delaState, setDelaState] = useState<DelaState>('greeting');
  const [textValue, setTextValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [showFinishButton, setShowFinishButton] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const profileRef = useRef<Partial<OnboardingProfile>>({});
  const nameRef = useRef('');
  const hasStartedRef = useRef(false);
  // Steps are rebuilt dynamically after focus area is selected
  const stepsRef = useRef<DelaStep[]>(buildSteps('career'));

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, []);

  const addChatItems = useCallback(
    (newItems: ChatItem[]) => {
      setChatItems((prev) => [...prev, ...newItems]);
      scrollToBottom();
    },
    [scrollToBottom],
  );

  const removeTypingIndicator = useCallback(() => {
    setChatItems((prev) => prev.filter((item) => item.type !== 'typing'));
  }, []);

  const showDelaBubbles = useCallback(
    async (messages: string[], startDelay = 0) => {
      for (let i = 0; i < messages.length; i++) {
        if (i > 0 || startDelay > 0) {
          // Show typing indicator
          const typingId = `typing-${Date.now()}`;
          addChatItems([{ id: typingId, type: 'typing' }]);
          await new Promise((resolve) => setTimeout(resolve, TYPING_DELAY));
          removeTypingIndicator();
        }

        const msg = replaceName(messages[i], nameRef.current);
        addChatItems([{ id: `dela-${Date.now()}-${i}`, type: 'dela', text: msg }]);
        await new Promise((resolve) => setTimeout(resolve, MESSAGE_DELAY));
      }
    },
    [addChatItems, removeTypingIndicator],
  );

  // Run intro sequence on mount
  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const runIntro = async () => {
      setDelaState('greeting');
      await showDelaBubbles(DELA_INTRO_MESSAGES, 500);
      await new Promise((resolve) => setTimeout(resolve, 300));
      setCurrentStep(0);
    };

    runIntro();
  }, [showDelaBubbles]);

  // When currentStep changes, show step messages and input
  useEffect(() => {
    if (currentStep < 0 || currentStep >= stepsRef.current.length) return;

    const step = stepsRef.current[currentStep];

    const runStep = async () => {
      setDelaState(step.riveState as DelaState);
      await showDelaBubbles(step.delaMessages);

      if (step.inputType === 'choices' && step.choices) {
        addChatItems([
          {
            id: `choices-${step.id}`,
            type: 'choices',
            choices: step.choices,
          },
        ]);
      } else if (step.inputType === 'text') {
        setShowTextInput(true);
      }
    };

    runStep();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const advanceStep = useCallback(async () => {
    const nextStep = currentStep + 1;

    if (nextStep < stepsRef.current.length) {
      setCurrentStep(nextStep);
    } else {
      // Goal generation phase
      await handleGoalGeneration();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const handleChoiceSelect = useCallback(
    async (choice: DelaChoice) => {
      if (isProcessing) return;
      setIsProcessing(true);

      const step = stepsRef.current[currentStep];

      // Mark the choice as selected
      setChatItems((prev) =>
        prev.map((item) =>
          item.id === `choices-${step.id}`
            ? { ...item, selectedChoiceId: choice.id }
            : item,
        ),
      );

      // Show user bubble
      addChatItems([
        {
          id: `user-${Date.now()}`,
          type: 'user',
          text: `${choice.emoji} ${choice.label}`,
        },
      ]);

      // Save to profile
      const profileKey = step.profileKey as keyof OnboardingProfile;
      profileRef.current = { ...profileRef.current, [profileKey]: choice.id };
      await StorageService.saveOnboardingProfile({ [profileKey]: choice.id });

      // Rebuild remaining steps when focus area is chosen
      if (step.id === 'focusArea') {
        stepsRef.current = buildSteps(choice.id);
      }

      // Show reaction
      await new Promise((resolve) => setTimeout(resolve, 400));
      const reactionText = getReaction(step, choice.id, nameRef.current);
      if (reactionText) {
        const typingId = `typing-reaction-${Date.now()}`;
        addChatItems([{ id: typingId, type: 'typing' }]);
        await new Promise((resolve) => setTimeout(resolve, TYPING_DELAY));
        removeTypingIndicator();
        addChatItems([{ id: `dela-reaction-${Date.now()}`, type: 'dela', text: reactionText }]);
        await new Promise((resolve) => setTimeout(resolve, MESSAGE_DELAY));
      }

      setIsProcessing(false);
      await advanceStep();
    },
    [isProcessing, currentStep, addChatItems, removeTypingIndicator, advanceStep],
  );

  const handleTextSubmit = useCallback(async () => {
    const trimmed = textValue.trim();
    if (!trimmed || isProcessing) return;

    const step = stepsRef.current[currentStep];

    // BUG #1: Validate name — must contain at least one letter
    if (step.id === 'name' && !/[a-zA-ZÀ-ÿ]/.test(trimmed)) {
      addChatItems([
        {
          id: `dela-name-error-${Date.now()}`,
          type: 'dela',
          text: "Hmm, that doesn't look like a name 🤔 Please use at least one letter!",
        },
      ]);
      return;
    }

    setIsProcessing(true);
    setShowTextInput(false);

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Haptics not available
    }

    // Show user bubble
    addChatItems([
      { id: `user-${Date.now()}`, type: 'user', text: trimmed },
    ]);

    // Save to profile
    const profileKey = step.profileKey as keyof OnboardingProfile;
    profileRef.current = { ...profileRef.current, [profileKey]: trimmed };
    await StorageService.saveOnboardingProfile({ [profileKey]: trimmed });

    // If this is the name step, store name for template replacement
    if (step.id === 'name') {
      nameRef.current = trimmed;
      // Also update user profile name
      await StorageService.updateProfileName(trimmed);
    }

    setTextValue('');

    // Show reaction
    await new Promise((resolve) => setTimeout(resolve, 400));
    const reactionText = getReaction(step, '_any', nameRef.current);
    if (reactionText) {
      const typingId = `typing-reaction-${Date.now()}`;
      addChatItems([{ id: typingId, type: 'typing' }]);
      await new Promise((resolve) => setTimeout(resolve, TYPING_DELAY));
      removeTypingIndicator();
      addChatItems([{ id: `dela-reaction-${Date.now()}`, type: 'dela', text: reactionText }]);
      await new Promise((resolve) => setTimeout(resolve, MESSAGE_DELAY));
    }

    setIsProcessing(false);
    await advanceStep();
  }, [textValue, isProcessing, currentStep, addChatItems, removeTypingIndicator, advanceStep]);

  const handleGoalGeneration = useCallback(async () => {
    setDelaState('thinking');

    // Show thinking indicator
    addChatItems([{ id: 'typing-goal', type: 'typing' }]);

    const profile = profileRef.current;
    let goalSuggestion: ChatGoalSuggestion | null = null;
    let usedFallback = false;

    try {
      goalSuggestion = await generateOnboardingGoal({
        displayName: profile.displayName || nameRef.current || 'Friend',
        focusArea: profile.focusArea || 'personal',
        blocker: profile.blocker || 'no_time',
        dailyTime: profile.dailyTime || '15min',
        motivationStyle: profile.motivationStyle || 'gentle',
        delayedDream: profile.delayedDream || 'Build a better routine',
      });
    } catch {
      usedFallback = true;
    }

    removeTypingIndicator();

    if (usedFallback || !goalSuggestion) {
      // Fallback message
      addChatItems([
        { id: `dela-fallback-${Date.now()}`, type: 'dela', text: DELA_GOAL_FALLBACK_MESSAGE },
      ]);
      await new Promise((resolve) => setTimeout(resolve, MESSAGE_DELAY));

      // Create a generic goal from profile
      goalSuggestion = {
        title: profile.delayedDream || 'Start building better habits',
        description: `Your personal goal to stop delaying: ${profile.delayedDream || 'building better habits'}`,
        category: profile.focusArea || 'personal',
        priority: 'high',
        subtasks: [
          'Break this down into one tiny first step',
          `Spend ${profile.dailyTime || '15 minutes'} on this today`,
          'Track your progress for 3 days straight',
          'Celebrate your first small win',
        ],
      };
    }

    // Show goal created messages
    setDelaState('celebrating');
    await showDelaBubbles(DELA_GOAL_CREATED_MESSAGES);

    // Show goal card
    addChatItems([
      {
        id: `goal-card-${Date.now()}`,
        type: 'goal-card',
        goalSuggestion,
      },
    ]);
    scrollToBottom();

    // Create the goal in storage
    try {
      await StorageService.createRandomGoal(
        {
          title: goalSuggestion.title,
          description: goalSuggestion.description,
          category: goalSuggestion.category,
          priority: goalSuggestion.priority as 'high' | 'medium' | 'low',
          subtasks: goalSuggestion.subtasks,
        },
        isPremium,
      );
    } catch (error) {
      console.error('Failed to create onboarding goal:', error);
    }

    await new Promise((resolve) => setTimeout(resolve, 600));
    setShowFinishButton(true);
    scrollToBottom();
  }, [addChatItems, removeTypingIndicator, showDelaBubbles, scrollToBottom, isPremium]);

  const handleFinish = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Haptics not available
    }

    // Complete onboarding
    const finalProfile: OnboardingProfile = {
      displayName: nameRef.current || 'Friend',
      ...profileRef.current,
      completedAt: new Date().toISOString(),
    };

    await StorageService.saveOnboardingProfile(finalProfile);
    await StorageService.completeOnboarding();

    // Sync to Firestore
    try {
      await FirestoreService.saveOnboardingProfile(finalProfile as OnboardingProfile);
    } catch {
      // Non-critical, continue
    }

    onComplete();
  }, [onComplete]);

  const renderChatItem = (item: ChatItem) => {
    switch (item.type) {
      case 'dela':
        return <ChatBubble key={item.id} text={item.text || ''} isUser={false} />;

      case 'user':
        return <ChatBubble key={item.id} text={item.text || ''} isUser={true} />;

      case 'typing':
        return <TypingIndicator key={item.id} />;

      case 'choices':
        return (
          <View key={item.id} style={styles.choicesContainer}>
            <ChoiceChips
              choices={item.choices || []}
              onSelect={handleChoiceSelect}
              disabled={!!item.selectedChoiceId || isProcessing}
              selectedId={item.selectedChoiceId}
            />
          </View>
        );

      case 'goal-card':
        if (!item.goalSuggestion) return null;
        return (
          <Animated.View
            key={item.id}
            entering={FadeInDown.delay(200).springify()}
            style={styles.goalCard}
          >
            <Text style={styles.goalCardTitle}>{item.goalSuggestion.title}</Text>
            <Text style={styles.goalCardDescription}>
              {item.goalSuggestion.description}
            </Text>
            {item.goalSuggestion.subtasks.length > 0 && (
              <View style={styles.milestonesContainer}>
                <Text style={styles.milestonesLabel}>Milestones:</Text>
                {item.goalSuggestion.subtasks.map((task, idx) => (
                  <View key={idx} style={styles.milestoneRow}>
                    <Text style={styles.milestoneBullet}>{'  \u2022  '}</Text>
                    <Text style={styles.milestoneText}>{task}</Text>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>
        );

      default:
        return null;
    }
  };

  const currentStepData = currentStep >= 0 && currentStep < stepsRef.current.length
    ? stepsRef.current[currentStep]
    : null;
  const isTextStep = currentStepData?.inputType === 'text';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Decorative circles */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />
      <View style={styles.decorCircle3} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* DelaAvatar at top */}
        <Animated.View entering={FadeIn.delay(300)} style={styles.avatarContainer}>
          <DelaAvatar state={delaState} size={100} />
        </Animated.View>

        {/* Chat scroll area */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollToBottom()}
        >
          {chatItems.map(renderChatItem)}

          {/* Finish button */}
          {showFinishButton && (
            <Animated.View entering={FadeInDown.delay(200).springify()}>
              <TouchableOpacity
                style={styles.finishButton}
                onPress={handleFinish}
                activeOpacity={0.8}
              >
                <Text style={styles.finishButtonText}>Let's Go!</Text>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Bottom padding */}
          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Text input bar */}
        {showTextInput && isTextStep && !isProcessing && (
          <Animated.View entering={FadeInDown.springify()} style={styles.inputBar}>
            <TextInput
              style={styles.textInput}
              value={textValue}
              onChangeText={setTextValue}
              placeholder={currentStepData?.placeholder || 'Type here...'}
              placeholderTextColor="#64748B"
              autoFocus={currentStep === 0}
              returnKeyType="send"
              onSubmitEditing={handleTextSubmit}
              editable={!isProcessing}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                !textValue.trim() && styles.sendButtonDisabled,
              ]}
              onPress={handleTextSubmit}
              disabled={!textValue.trim() || isProcessing}
              activeOpacity={0.7}
            >
              <Text style={styles.sendButtonText}>{'>'}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  flex: {
    flex: 1,
  },
  avatarContainer: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  choicesContainer: {
    marginVertical: 4,
  },
  // Goal card
  goalCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  goalCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F1F5F9',
    marginBottom: 8,
  },
  goalCardDescription: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
    marginBottom: 12,
  },
  milestonesContainer: {
    marginTop: 4,
  },
  milestonesLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#CBD5E1',
    marginBottom: 6,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  milestoneBullet: {
    color: '#10B981',
    fontSize: 14,
  },
  milestoneText: {
    flex: 1,
    fontSize: 13,
    color: '#CBD5E1',
    lineHeight: 18,
  },
  // Text input bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    backgroundColor: '#0F172A',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#F1F5F9',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F47B64',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  // Finish button
  finishButton: {
    marginHorizontal: 32,
    marginTop: 16,
    backgroundColor: '#10B981',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  // Decorative circles
  decorCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(244, 123, 100, 0.05)',
    top: -60,
    right: -60,
  },
  decorCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    bottom: 100,
    left: -50,
  },
  decorCircle3: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    top: SCREEN_HEIGHT * 0.4,
    right: -30,
  },
});
