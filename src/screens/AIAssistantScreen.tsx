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
import { useTheme } from '../context/ThemeContext';
import { chatWithAI, isAIAvailable, ChatGoalSuggestion } from '../services/aiService';
import { StorageService } from '../services/storage';

const { width } = Dimensions.get('window');

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  goalSuggestion?: ChatGoalSuggestion;
  goalAdded?: boolean;
}

const QUICK_PROMPTS = [
  { emoji: '🎯', text: 'Suggest a goal for me' },
  { emoji: '💪', text: 'I need motivation' },
  { emoji: '📚', text: 'What should I learn?' },
  { emoji: '✈️', text: 'Where should I travel?' },
  { emoji: '💰', text: 'Finance tips for beginners' },
  { emoji: '🧘', text: 'Help me reduce stress' },
];

const AIAssistantScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const aiAvailable = isAIAvailable();

  useEffect(() => {
    // Welcome message
    const welcomeMsg: ChatMessage = {
      id: 'welcome',
      text: aiAvailable 
        ? "Hey there! 👋 I'm your AI assistant. I can help you find goals, give you motivation, suggest things to learn, places to visit, and more. What would you like to explore today?"
        : "👋 AI features require a Gemini API key. Add GEMINI_API_KEY to your .env file to unlock AI-powered suggestions! Visit https://aistudio.google.com/apikey to get a free key.",
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !aiAvailable) return;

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
      const context = `User has ${goals.length} active goals${goals.length > 0 ? `: ${goals.slice(0, 3).map(g => g.title).join(', ')}` : ''}. Level ${profile.level}, ${profile.xp} XP.`;

      const response = await chatWithAI(text.trim(), context);

      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        text: response.text,
        isUser: false,
        timestamp: new Date(),
        goalSuggestion: response.goalSuggestion,
      };

      setMessages(prev => [...prev, aiMessage]);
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
      const newGoal = await StorageService.createRandomGoal({
        title: suggestion.title,
        description: suggestion.description,
        category: suggestion.category,
        priority: suggestion.priority,
        subtasks: suggestion.subtasks,
      });

      // Mark this message's goal as added
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, goalAdded: true } : msg
      ));

      // Add confirmation message
      const confirmMsg: ChatMessage = {
        id: `confirm_${Date.now()}`,
        text: `✅ Great! I've added "${suggestion.title}" to your goals with ${suggestion.subtasks.length} milestones. You're one step closer to making it happen! 🚀`,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, confirmMsg]);
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

      // Navigate to the goal detail
      setTimeout(() => {
        navigation?.navigate('GoalDetail', { goal: newGoal });
      }, 1500);
    } catch {
      Alert.alert('Error', 'Failed to create goal. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation?.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>✨ AI Assistant</Text>
          <Text style={styles.headerSubtitle}>Powered by Gemini</Text>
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
                  <Text style={styles.aiAvatar}>🤖</Text>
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
            </Animated.View>
          ))}

          {isTyping && (
            <View style={[styles.messageBubble, styles.aiBubble, { backgroundColor: theme.card }]}>
              <Text style={styles.aiAvatar}>🤖</Text>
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

        {/* Input Bar */}
        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
          <TextInput
            style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceSubtle }]}
            placeholder={aiAvailable ? "Ask me anything..." : "Add GEMINI_API_KEY to .env"}
            placeholderTextColor={theme.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={aiAvailable}
            onSubmitEditing={() => sendMessage(inputText)}
            blurOnSubmit
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: inputText.trim() && aiAvailable ? theme.primary : theme.surfaceSubtle },
            ]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim() || !aiAvailable || isTyping}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={inputText.trim() && aiAvailable ? '#FFFFFF' : theme.textTertiary} 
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
  aiAvatar: { fontSize: 20, marginTop: 2 },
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

export default AIAssistantScreen;
