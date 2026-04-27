/**
 * Delayn't - AI Assistant Screen
 * Chat with AI for personalized goal recommendations, motivation, and guidance
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import DelaAvatar from '../components/dela/DelaAvatar';
import { useTheme } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import { chatWithAI, isAIAvailable, ChatGoalSuggestion, ChatHistoryMessage, DetailedPlan, PlanTask, getDailyUsage, incrementDailyUsage, FREE_DAILY_LIMIT } from '../services/aiService';
import { StorageService } from '../services/storage';

const { width } = Dimensions.get('window');

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  goalSuggestion?: ChatGoalSuggestion;
  goalAdded?: boolean;
  detailedPlan?: DetailedPlan;
}

const QUICK_PROMPTS = [
  { emoji: '🎯', text: 'Suggest a goal for me' },
  { emoji: '✈️', text: 'Plan a trip to Japan' },
  { emoji: '💪', text: 'Create a workout plan' },
  { emoji: '📚', text: 'Plan to learn programming' },
  { emoji: '💰', text: 'Help me build a savings plan' },
  { emoji: '🪄', text: 'Plan to start a side hustle' },
];

const GOAL_INTENT_KEYWORDS = [
  'goal',
  'goals',
  'set a goal',
  'create a goal',
  'add goal',
  'target',
  'milestone',
  'habit',
  'track progress',
  'action plan',
];

function shouldSuggestGoalForMessage(message: string): boolean {
  const normalized = message.toLowerCase();
  return GOAL_INTENT_KEYWORDS.some(keyword => normalized.includes(keyword));
}

const PlanCardComponent = ({ plan, theme }: { plan: DetailedPlan; theme: any }) => {
  const [expandedTasks, setExpandedTasks] = useState<Set<number>>(new Set());

  const toggleTask = (index: number) => {
    setExpandedTasks(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <View style={[planStyles.card, { backgroundColor: theme.card }]}>
      {/* Plan Header */}
      <View style={planStyles.header}>
        <Text style={planStyles.headerEmoji}>{plan.emoji || '📝'}</Text>
        <View style={planStyles.headerTextWrap}>
          <Text style={[planStyles.headerTitle, { color: theme.text }]}>{plan.title}</Text>
          {plan.summary ? (
            <Text style={[planStyles.headerSummary, { color: theme.textSecondary }]}>{plan.summary}</Text>
          ) : null}
        </View>
      </View>

      {/* Meta badges */}
      {(plan.estimatedBudget || plan.bestTimeToGo) ? (
        <View style={planStyles.metaRow}>
          {plan.estimatedBudget ? (
            <View style={[planStyles.metaBadge, { backgroundColor: theme.surfaceSubtle }]}>
              <Text style={planStyles.metaEmoji}>💰</Text>
              <Text style={[planStyles.metaText, { color: theme.text }]}>{plan.estimatedBudget}</Text>
            </View>
          ) : null}
          {plan.bestTimeToGo ? (
            <View style={[planStyles.metaBadge, { backgroundColor: theme.surfaceSubtle }]}>
              <Text style={planStyles.metaEmoji}>📅</Text>
              <Text style={[planStyles.metaText, { color: theme.text }]}>{plan.bestTimeToGo}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Tasks */}
      {plan.tasks.map((task, idx) => {
        const isExpanded = expandedTasks.has(idx);
        return (
          <View key={idx}>
            <TouchableOpacity
              style={[planStyles.taskHeader, { borderColor: theme.border }]}
              onPress={() => toggleTask(idx)}
              activeOpacity={0.7}
            >
              <Text style={planStyles.taskEmoji}>{task.emoji || '📋'}</Text>
              <Text style={[planStyles.taskTitle, { color: theme.text }]} numberOfLines={2}>{task.title}</Text>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.textSecondary}
              />
            </TouchableOpacity>

            {isExpanded && (
              <View style={planStyles.taskBody}>
                {task.description ? (
                  <Text style={[planStyles.taskDesc, { color: theme.textSecondary }]}>{task.description}</Text>
                ) : null}

                {/* Recommendations */}
                {task.recommendations && task.recommendations.length > 0 && (
                  <View style={planStyles.recsContainer}>
                    <Text style={[planStyles.recsLabel, { color: theme.text }]}>Top Picks</Text>
                    {task.recommendations.map((rec, rIdx) => (
                      <View key={rIdx} style={[planStyles.recCard, { backgroundColor: theme.surfaceSubtle }]}>
                        <View style={planStyles.recHeader}>
                          {rec.emoji ? <Text style={planStyles.recEmoji}>{rec.emoji}</Text> : null}
                          <Text style={[planStyles.recName, { color: theme.text }]}>{rec.name}</Text>
                          {rec.meta ? (
                            <View style={[planStyles.recMetaBadge, { backgroundColor: theme.primary + '20' }]}>
                              <Text style={[planStyles.recMeta, { color: theme.primary }]}>{rec.meta}</Text>
                            </View>
                          ) : null}
                        </View>
                        {rec.description ? (
                          <Text style={[planStyles.recDesc, { color: theme.textSecondary }]}>{rec.description}</Text>
                        ) : null}
                      </View>
                    ))}
                  </View>
                )}

                {/* Tips */}
                {task.tips && task.tips.length > 0 && (
                  <View style={planStyles.tipsContainer}>
                    {task.tips.map((tip, tIdx) => (
                      <View key={tIdx} style={planStyles.tipRow}>
                        <Text style={planStyles.tipBullet}>💡</Text>
                        <Text style={[planStyles.tipText, { color: theme.textSecondary }]}>{tip}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const AIAssistantScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const { isPremium } = usePremium();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [dailyUsage, setDailyUsage] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const aiAvailable = isAIAvailable();
  const dailyLimitReached = !isPremium && dailyUsage >= FREE_DAILY_LIMIT;
  const dailyRemaining = Math.max(0, FREE_DAILY_LIMIT - dailyUsage);

  useEffect(() => {
    getDailyUsage().then(setDailyUsage);
  }, []);

  useEffect(() => {
    const loadWelcome = async () => {
      const profile = await StorageService.getProfile();
      const onboardingProfile = await StorageService.getOnboardingProfile();
      const name = profile?.name || onboardingProfile?.displayName;
      const welcomeMsg: ChatMessage = {
        id: 'welcome',
        text: aiAvailable
          ? name
            ? `Hey ${name}! 🦊 Ready to chase some goals today? I remember everything about you — let's make progress!`
            : "Hey there! 🦊 I'm Dela, your clever fox coach. What would you like to work on today?"
          : "🦊 I'm having a fox nap moment — AI is temporarily unavailable. Check your internet connection and try again!",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([welcomeMsg]);
    };
    loadWelcome();
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !aiAvailable || isTyping || dailyLimitReached) return;

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Scroll to bottom
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      // Build context from user's goals
      const goals = await StorageService.getGoals();
      const profile = await StorageService.getProfile();
      const onboardingProfile = await StorageService.getOnboardingProfile();
      let context = `User has ${goals.length} active goals${goals.length > 0 ? `: ${goals.slice(0, 3).map(g => g.title).join(', ')}` : ''}. Level ${profile.level}, ${profile.xp} XP.`;
      if (onboardingProfile) {
        context += ` Name: ${onboardingProfile.displayName}. Focus: ${onboardingProfile.focusArea}. Blocker: ${onboardingProfile.blocker}. Daily time: ${onboardingProfile.dailyTime}. Motivation style: ${onboardingProfile.motivationStyle}.`;
      }

      // Build conversation history (skip the initial welcome message, take last 20)
      const history: ChatHistoryMessage[] = messages
        .filter(m => m.id !== messages[0]?.id) // exclude welcome message
        .slice(-20)
        .map(m => ({ role: m.isUser ? 'user' : 'assistant', text: m.text }));

      const response = await chatWithAI(text.trim(), context, history);
      const allowGoalSuggestion = shouldSuggestGoalForMessage(text.trim());

      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        text: response.text,
        isUser: false,
        timestamp: new Date(),
        goalSuggestion: allowGoalSuggestion ? response.goalSuggestion : undefined,
        detailedPlan: response.detailedPlan,
      };

      setMessages(prev => [...prev, aiMessage]);

      // Count against daily limit for free users
      if (!isPremium) {
        const next = await incrementDailyUsage();
        setDailyUsage(next);
      }
    } catch {
      const errorMsg: ChatMessage = {
        id: `error_${Date.now()}`,
        text: "Oops, I couldn't process that right now. Try again in a moment! 🙏",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    }

    setIsTyping(false);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleQuickPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  const handleAddGoal = async (messageId: string, suggestion: ChatGoalSuggestion) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const sourceMessage = messages.find(m => m.id === messageId);
      const plan = sourceMessage?.detailedPlan;
      const newGoal = await StorageService.createRandomGoal({
        title: suggestion.title,
        description: suggestion.description,
        category: suggestion.category,
        priority: suggestion.priority,
        subtasks: suggestion.subtasks,
        aiPlan: plan ? {
          summary: plan.summary,
          estimatedBudget: plan.estimatedBudget,
          bestTimeToGo: plan.bestTimeToGo,
          tasks: plan.tasks,
        } : undefined,
      }, isPremium);

      // Mark this message's goal as added
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, goalAdded: true } : msg
      ));

      // Add confirmation message
      const confirmMsg: ChatMessage = {
        id: `confirm_${Date.now()}`,
        text: `✅ Great! I've added "${suggestion.title}" to your goals with ${suggestion.subtasks.length} milestones. You're one step closer to making it happen! 🪄`,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, confirmMsg]);
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

      // Navigate to the goal detail
      setTimeout(() => {
        navigation?.navigate('GoalDetail', { goal: newGoal });
      }, 1500);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('FREE_ACTIVE_GOAL_LIMIT')) {
        Alert.alert(
          'Goal limit reached',
          'Free users can keep up to 3 active goals. Complete one goal or upgrade to Premium for unlimited goals.',
          [
            { text: 'Maybe later', style: 'cancel' },
            { text: 'Go Premium', onPress: () => navigation?.navigate('Premium') },
          ]
        );
        return;
      }
      Alert.alert('Error', 'Failed to create goal. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <LinearGradient colors={['#F47B64', '#F0A53A']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation?.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerAvatarRow}>
            <DelaAvatar state="greeting" size={36} />
            <View>
              <Text style={styles.headerTitle}>Dela</Text>
              <Text style={styles.headerSubtitle}>Your clever fox coach</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <KeyboardAvoidingView 
        style={styles.chatContainer} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, index) => (
            <Animated.View
              key={msg.id}
              entering={FadeInDown.delay(index === 0 ? 300 : 0).springify()}
            >
              <View
                style={[
                  styles.messageBubble,
                  msg.isUser ? styles.userBubble : styles.aiBubble,
                  { backgroundColor: msg.isUser ? theme.primary : theme.card },
                ]}
              >
                {!msg.isUser && (
                  <View style={styles.aiDot} />
                )}
                <Text style={[
                  msg.isUser ? styles.userMessageText : styles.aiMessageText,
                  { color: msg.isUser ? '#FFFFFF' : theme.text },
                ]}>
                  {msg.text}
                </Text>
              </View>
              {/* Goal suggestion button */}
              {msg.goalSuggestion && !msg.goalAdded && (
                <TouchableOpacity
                  style={[styles.addGoalButton, { backgroundColor: '#4CAF50' }]}
                  onPress={() => handleAddGoal(msg.id, msg.goalSuggestion!)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="add-circle" size={20} color="#FFF" />
                  <View style={styles.addGoalButtonTextContainer}>
                    <Text style={styles.addGoalButtonTitle}>Add Goal: {msg.goalSuggestion.title}</Text>
                    <Text style={styles.addGoalButtonSubtitle}>{msg.goalSuggestion.subtasks.length} milestones · {msg.goalSuggestion.category}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
                </TouchableOpacity>
              )}
              {msg.goalSuggestion && msg.goalAdded && (
                <View style={[styles.addGoalButton, { backgroundColor: '#81C784' }]}>
                  <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                  <Text style={styles.addGoalButtonTitle}>Goal added! ✨</Text>
                </View>
              )}
              {/* Detailed Plan Card */}
              {msg.detailedPlan && (
                <View style={{ marginLeft: 36, marginBottom: 10, maxWidth: width * 0.85 }}>
                  <PlanCardComponent plan={msg.detailedPlan} theme={theme} />
                </View>
              )}
            </Animated.View>
          ))}

          {isTyping && (
            <View style={[styles.messageBubble, styles.aiBubble, { backgroundColor: theme.card }]}>
              <View style={styles.aiDot} />
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.typingText, { color: theme.textSecondary }]}>Thinking...</Text>
            </View>
          )}

          {/* Quick Prompts - show when no user messages yet */}
          {messages.length <= 1 && aiAvailable && (
            <View style={styles.quickPromptsContainer}>
              <Text style={[styles.quickPromptsTitle, { color: theme.textSecondary }]}>
                Try asking:
              </Text>
              <View style={styles.quickPrompts}>
                {QUICK_PROMPTS.map((prompt, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.quickPromptChip, { backgroundColor: theme.card, borderColor: theme.border }]}
                    onPress={() => handleQuickPrompt(prompt.text)}
                    disabled={isTyping || dailyLimitReached}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.quickPromptEmoji}>{prompt.emoji}</Text>
                    <Text style={[styles.quickPromptText, { color: theme.text }]}>{prompt.text}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Daily limit reached — upgrade prompt */}
        {dailyLimitReached && (
          <TouchableOpacity
            style={[styles.upgradeBanner, { backgroundColor: theme.primary + '18', borderColor: theme.primary + '55' }]}
            onPress={() => navigation?.navigate('Premium')}
            activeOpacity={0.8}
          >
            <Ionicons name="star" size={18} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.upgradeBannerTitle, { color: theme.primary }]}>Daily limit reached</Text>
              <Text style={[styles.upgradeBannerSub, { color: theme.textSecondary }]}>Free plan: 10 messages/day. Upgrade for unlimited access.</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.primary} />
          </TouchableOpacity>
        )}

        {/* Free user quota vs premium unlimited */}
        {!isPremium && !dailyLimitReached && (
          <View style={[styles.usageBar, { borderTopColor: theme.border }]}>
            <Text style={[styles.usageText, { color: dailyUsage >= 7 ? theme.warning : theme.textTertiary }]}>
              {dailyRemaining} / {FREE_DAILY_LIMIT} free messages left today
            </Text>
          </View>
        )}
        {isPremium && (
          <View style={[styles.usageBar, { borderTopColor: theme.border }]}> 
            <Text style={[styles.usageText, { color: theme.primary }]}> 
              Premium active: unlimited AI messages
            </Text>
          </View>
        )}

        {/* Input Bar */}
        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
          <TextInput
            style={[styles.input, { color: dailyLimitReached ? theme.textTertiary : theme.text, backgroundColor: theme.surfaceSubtle }]}
            placeholder={
              dailyLimitReached ? "Upgrade for unlimited messages" :
              aiAvailable ? "Ask me anything..." :
              "AI service unavailable"
            }
            placeholderTextColor={theme.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={aiAvailable && !dailyLimitReached}
            onSubmitEditing={() => sendMessage(inputText)}
            blurOnSubmit
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: inputText.trim() && aiAvailable && !dailyLimitReached ? theme.primary : theme.surfaceSubtle },
            ]}
            onPress={() => dailyLimitReached ? navigation?.navigate('Premium') : sendMessage(inputText)}
            disabled={(!inputText.trim() || isTyping) && !dailyLimitReached}
          >
            <Ionicons
              name={dailyLimitReached ? "star" : "send"}
              size={20}
              color={inputText.trim() && aiAvailable && !dailyLimitReached ? '#FFFFFF' : theme.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backButton: { padding: 4 },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  headerSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  chatContainer: { flex: 1 },
  messagesContainer: { flex: 1 },
  messagesContent: { padding: 16, paddingBottom: 8 },
  messageBubble: {
    maxWidth: width * 0.8,
    padding: 14,
    borderRadius: 20,
    marginBottom: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  aiDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#F47B64', marginRight: 6, alignSelf: 'center' },
  headerAvatarRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  userMessageText: { fontSize: 15, lineHeight: 22 },
  aiMessageText: { fontSize: 15, lineHeight: 22, flex: 1, flexShrink: 1 },
  typingText: { fontSize: 14, marginLeft: 8 },
  quickPromptsContainer: { marginTop: 16, paddingHorizontal: 4 },
  quickPromptsTitle: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  quickPrompts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickPromptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  quickPromptEmoji: { fontSize: 16 },
  quickPromptText: { fontSize: 13, fontWeight: '500' },
  upgradeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  upgradeBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  upgradeBannerSub: {
    fontSize: 12,
    marginTop: 1,
  },
  usageBar: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
  usageText: {
    fontSize: 11,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    maxHeight: 100,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addGoalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: width * 0.8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    marginBottom: 10,
    marginLeft: 36,
    gap: 10,
  },
  addGoalButtonTextContainer: {
    flex: 1,
  },
  addGoalButtonTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  addGoalButtonSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    marginTop: 2,
  },
});

const planStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  headerEmoji: {
    fontSize: 28,
    marginTop: 2,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSummary: {
    fontSize: 13,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  metaEmoji: {
    fontSize: 12,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  taskEmoji: {
    fontSize: 18,
  },
  taskTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  taskBody: {
    paddingLeft: 28,
    paddingBottom: 8,
  },
  taskDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  recsContainer: {
    marginBottom: 8,
  },
  recsLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  recCard: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
  },
  recHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  recEmoji: {
    fontSize: 14,
  },
  recName: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  recMetaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  recMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  recDesc: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },
  tipsContainer: {
    marginTop: 4,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  tipBullet: {
    fontSize: 12,
    marginTop: 1,
  },
  tipText: {
    fontSize: 12,
    lineHeight: 16,
    flex: 1,
  },
});

export default AIAssistantScreen;
