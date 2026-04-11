/**
 * Delayn't - Home Screen (Warm & Reassuring Redesign)
 * 
 * Emotional Design Goals:
 * - Feels like a gentle morning check-in with a friend
 * - No pressure, no guilt - just encouragement
 * - Small moments of delight that don't distract
 * - Everything feels achievable and safe
 * 
 * Design Changes:
 * - Softer colors that don't shout
 * - Generous spacing for calm breathing room
 * - Gentle animations that feel like a warm hug
 * - Encouraging language, never judgmental
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import {
  StorageService,
  Goal,
  StreakData,
  UserProfile,
  Achievement,
  calculateDaysDelayed,
  FREE_SURPRISE_ME_LIMIT,
  PREMIUM_SURPRISE_ME_LIMIT,
} from '../services/storage';
import { FirestoreService } from '../services/firestoreService';
import { ADMOB_BANNER_UNIT_ID, BannerAd, BannerAdSize } from '../services/admobService';
import { usePremium } from '../context/PremiumContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getRandomGoal, RandomGoalTemplate } from '../data/randomGoals';
import { motivationalQuotes } from '../data/motivationalData';
import { generateMotivationalQuote, generateInspireGoal, isAIAvailable, prefetchInspireGoals } from '../services/aiService';
import { getWeeklyMotivation } from '../services/motivationalService';
import {
  QuoteCard,
  StreakCard,
  GoalCard,
  EmptyState,
  Quote,
  AchievementPopup,
  RandomGoalPreview
} from '../components/home';
import { StatCard, IconSymbol, getCategoryIcon } from '../components';
import { categoryColors, gradients, getPriorityColor } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

const { width } = Dimensions.get('window');

// Warm, encouraging quotes - like advice from a kind friend
const defaultQuotes: Quote[] = motivationalQuotes.map(quote => ({
  id: quote.id,
  text: quote.text,
  author: quote.author,
}));

function getWeekNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - start.getTime();
  return Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
}

function getWeeklyQuote(quoteList: Quote[]): Quote {
  if (!quoteList.length) {
    return { id: 'fallback_quote', text: 'Small steps every day lead to big changes.', author: 'Your Future Self' };
  }
  const weekNum = getWeekNumber();
  return quoteList[weekNum % quoteList.length];
}

const THINKING_MESSAGES_PRIMARY = [
  'Finding a goal that fits your momentum...',
  'Mixing practical ideas with motivation...',
  'Designing your next small win...',
];

const THINKING_MESSAGES_RETRY = [
  'Trying a new angle for you...',
  'Building another fresh idea...',
  'Tuning it to your current journey...',
];

const MIN_THINKING_VISIBLE_MS = 650;



const HomeScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const { dataVersion } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastCheckIn: null,
    totalCheckIns: 0,
    weeklyCheckIns: [false, false, false, false, false, false, false]
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [quote, setQuote] = useState<Quote>(() => getWeeklyQuote(defaultQuotes));
  const [popularGoalIds, setPopularGoalIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null);
  const [showRandomGoalPreview, setShowRandomGoalPreview] = useState(false);
  const [randomGoalTemplate, setRandomGoalTemplate] = useState<RandomGoalTemplate | null>(null);
  const [isGeneratingGoal, setIsGeneratingGoal] = useState(false);
  const [isRetryingGoal, setIsRetryingGoal] = useState(false);
  const [goalThinkingText, setGoalThinkingText] = useState(THINKING_MESSAGES_PRIMARY[0]);
  const thinkingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopThinkingAnimation = useCallback(() => {
    if (thinkingIntervalRef.current) {
      clearInterval(thinkingIntervalRef.current);
      thinkingIntervalRef.current = null;
    }
  }, []);

  const startThinkingAnimation = useCallback((messages: string[]) => {
    stopThinkingAnimation();
    let index = 0;
    setGoalThinkingText(messages[index]);

    thinkingIntervalRef.current = setInterval(() => {
      index = (index + 1) % messages.length;
      setGoalThinkingText(messages[index]);
    }, 900);
  }, [stopThinkingAnimation]);

  const ensureMinimumThinkingTime = useCallback(async (startedAt: number) => {
    const elapsed = Date.now() - startedAt;
    if (elapsed >= MIN_THINKING_VISIBLE_MS) return;
    await new Promise(resolve => setTimeout(resolve, MIN_THINKING_VISIBLE_MS - elapsed));
  }, []);

  useEffect(() => {
    return () => {
      stopThinkingAnimation();
    };
  }, [stopThinkingAnimation]);

  const loadData = async () => {
    const goalsData = await StorageService.getGoals();
    setGoals(goalsData.filter(g => !g.isCompleted));
    const streakData = await StorageService.getStreakData();
    setStreak(streakData);
    const profileData = await StorageService.getProfile();
    setProfile(profileData);
    const today = new Date().toISOString().split('T')[0];
    setCheckedInToday(streakData.lastCheckIn === today);

    if (isAIAvailable()) {
      const recentGoals = goalsData
        .slice(-5)
        .map(g => ({ title: g.title, category: g.category, priority: g.priority }));
      void prefetchInspireGoals(recentGoals);
    }

    // 🌟 Load Dynamic Content
    try {
      // 1. Fetch popular goals for "High Demand" badges
      const popularIds = await FirestoreService.getPopularGoals(10);
      setPopularGoalIds(popularIds);

      // 2. Weekly motivational quote from Firestore (like Discover page)
      const weeklyMotivation = await getWeeklyMotivation();
      if (weeklyMotivation?.quote?.text) {
        setQuote({
          id: `weekly_${weeklyMotivation.weekId || 'current'}`,
          text: weeklyMotivation.quote.text,
          author: weeklyMotivation.quote.author,
        });
        return;
      }

      // 3. AI-generated quote (falls back to static if AI unavailable)
      if (isAIAvailable()) {
        const aiQuote = await generateMotivationalQuote();
        setQuote({ id: 'ai_quote', text: aiQuote.text, author: aiQuote.author });
      } else {
        // 4. Fallback: try legacy content quotes, then static
        const dynamicQuotes = await FirestoreService.fetchDynamicQuotes();
        if (dynamicQuotes && dynamicQuotes.length > 0) {
          const formattedQuotes: Quote[] = dynamicQuotes.map((q, idx) => ({
            id: `dyn_${idx}`,
            text: q.text,
            author: q.author
          }));
          setQuote(getWeeklyQuote(formattedQuotes));
        } else {
          setQuote(getWeeklyQuote(defaultQuotes));
        }
      }
    } catch (error) {
      console.error('Error loading dynamic content:', error);
      setQuote(getWeeklyQuote(defaultQuotes));
    }
  };

  const { isPremium } = usePremium();

  useFocusEffect(useCallback(() => { loadData(); }, [dataVersion]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCheckIn = async () => {
    if (checkedInToday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const result = await StorageService.checkIn();
    setStreak(result.streak);
    setCheckedInToday(true);
    if (result.newAchievement) setNewAchievement(result.newAchievement);
  };

  const handleGoalPress = (goal: Goal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('GoalDetail', { goal });
  };

  const handleRandomGoal = async () => {
    const canAddGoal = await StorageService.canAddGoal(isPremium);
    if (!canAddGoal.allowed) {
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

    const surpriseQuota = await StorageService.canUseSurpriseMe(isPremium);
    if (!surpriseQuota.allowed) {
      const dailyLimit = isPremium ? PREMIUM_SURPRISE_ME_LIMIT : FREE_SURPRISE_ME_LIMIT;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Daily limit reached',
        isPremium
          ? `You've used all ${dailyLimit} Inspire Me suggestions for today. Come back tomorrow for more.`
          : `You've used all ${dailyLimit} free Inspire Me suggestions for today. Upgrade for ${PREMIUM_SURPRISE_ME_LIMIT} daily suggestions.`,
        [
          { text: 'Maybe later', style: 'cancel' },
          ...(!isPremium ? [{ text: 'Go Premium', onPress: () => navigation?.navigate('Premium') }] : []),
        ]
      );
      return;
    }

    await StorageService.incrementSurpriseMeUses();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const startedAt = Date.now();
    startThinkingAnimation(THINKING_MESSAGES_PRIMARY);
    setIsGeneratingGoal(true);
    let nextTemplate: RandomGoalTemplate | null = null;

    try {
      // Try AI first, fall back to static random goals
      if (isAIAvailable()) {
        try {
          const allGoals = await StorageService.getGoals();
          const recentGoals = allGoals.slice(-5).map(g => ({ title: g.title, category: g.category, priority: g.priority }));
          const aiGoal = await generateInspireGoal(recentGoals);
          nextTemplate = aiGoal;
        } catch {
          const template = getRandomGoal();
          nextTemplate = template;
        }
      } else {
        const template = getRandomGoal();
        nextTemplate = template;
      }
    } finally {
      await ensureMinimumThinkingTime(startedAt);
      setIsGeneratingGoal(false);
      stopThinkingAnimation();

      if (nextTemplate) {
        setRandomGoalTemplate(nextTemplate);
        setShowRandomGoalPreview(true);
      }
    }
  };

  const handleApproveRandomGoal = async () => {
    if (!randomGoalTemplate) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      const newGoal = await StorageService.createRandomGoal(randomGoalTemplate, isPremium);

      setShowRandomGoalPreview(false);
      setRandomGoalTemplate(null);
      await loadData();
      navigation?.navigate('GoalDetail', { goal: newGoal });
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
      Alert.alert('Error', 'Could not add this goal right now. Please try again.');
    }
  };

  const handleRetryRandomGoal = async () => {
    if (isRetryingGoal) return;

    const surpriseQuota = await StorageService.canUseSurpriseMe(isPremium);
    if (!surpriseQuota.allowed) {
      const dailyLimit = isPremium ? PREMIUM_SURPRISE_ME_LIMIT : FREE_SURPRISE_ME_LIMIT;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Daily limit reached',
        isPremium
          ? `You've used all ${dailyLimit} Inspire Me suggestions for today. Come back tomorrow for more.`
          : `You've used all ${dailyLimit} free Inspire Me suggestions for today. Upgrade for ${PREMIUM_SURPRISE_ME_LIMIT} daily suggestions.`,
        [
          { text: 'Maybe later', style: 'cancel' },
          ...(!isPremium ? [{ text: 'Go Premium', onPress: () => navigation?.navigate('Premium') }] : []),
        ]
      );
      return;
    }

    await StorageService.incrementSurpriseMeUses();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const startedAt = Date.now();
    startThinkingAnimation(THINKING_MESSAGES_RETRY);
    setIsRetryingGoal(true);

    try {
      if (isAIAvailable()) {
        try {
          const allGoals = await StorageService.getGoals();
          const recentGoals = allGoals.slice(-5).map(g => ({ title: g.title, category: g.category, priority: g.priority }));
          const aiGoal = await generateInspireGoal(recentGoals);
          setRandomGoalTemplate(aiGoal);
          return;
        } catch { /* fall through */ }
      }
      const template = getRandomGoal();
      setRandomGoalTemplate(template);
    } finally {
      await ensureMinimumThinkingTime(startedAt);
      setIsRetryingGoal(false);
      stopThinkingAnimation();
    }
  };

  const highPriorityGoals = goals.filter(g => g.priority === 'high').slice(0, 3);
  const highPriorityIds = new Set(highPriorityGoals.map(g => g.id));
  // Exclude goals already shown in "Focus on these" to avoid duplicates
  const activeGoals = goals.filter(g => !highPriorityIds.has(g.id)).slice(0, 5);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        {/* Gentle Header */}
        <Animated.View entering={FadeInDown.delay(50).springify()} style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.text }]}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              What would you like to do today?
            </Text>
          </View>

          {profile && (
            <View style={[styles.levelBadge, { backgroundColor: theme.surfaceSubtle }]}>
              <Ionicons name="star" size={12} color={theme.primary} />
              <Text style={[styles.levelText, { color: theme.text }]}>Lvl {profile.level}</Text>
            </View>
          )}
        </Animated.View>

        {/* Quote Card */}
        <View style={styles.section}>
          <QuoteCard quote={quote} theme={theme} isDark={isDark} />
        </View>

        {/* Streak Card */}
        <View style={styles.section}>
          <StreakCard
            streak={streak}
            onCheckIn={handleCheckIn}
            checkedInToday={checkedInToday}
            theme={theme}
          />
        </View>

        {/* Stats Row */}
        <View style={styles.section}>
          <Animated.View entering={FadeInDown.delay(250).springify()} style={styles.statsGrid}>
            <StatCard
              value={goals.length}
              label="Active"
              icon={<Ionicons name="flag" size={20} color={theme.primary} />}
              delay={0}
              accentColor={theme.primary}
            />
            <StatCard
              value={profile?.totalGoalsCompleted || 0}
              label="Completed"
              icon={<Ionicons name="checkmark-done" size={20} color={theme.success} />}
              delay={50}
              accentColor={theme.success}
            />
            <StatCard
              value={streak.currentStreak}
              label="Streak"
              icon={<Ionicons name="flame" size={20} color={theme.accent} />}
              delay={100}
              accentColor={theme.accent}
            />
            <StatCard
              value={profile?.xp || 0}
              label="XP"
              icon={<Ionicons name="sparkles" size={20} color={theme.secondary} />}
              delay={150}
              accentColor={theme.secondary}
            />
          </Animated.View>
        </View>

        {/* High Priority Goals */}
        {highPriorityGoals.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Focus on these
              </Text>
              <TouchableOpacity
                onPress={() => navigation?.navigate('AllGoals')}
                style={styles.seeAllButton}
              >
                <Text style={[styles.seeAll, { color: theme.primary }]}>See all</Text>
                <Ionicons name="chevron-forward" size={14} color={theme.primary} />
              </TouchableOpacity>
            </View>
            {highPriorityGoals.map((goal, index) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onPress={() => handleGoalPress(goal)}
                theme={theme}
                index={index}
                isPopular={goal.templateId ? popularGoalIds.includes(goal.templateId) : false}
                isDark={isDark}
              />
            ))}
          </View>
        )}

        {/* Your Goals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Your goals
            </Text>
            <TouchableOpacity
              onPress={() => navigation?.navigate('AllGoals')}
              style={styles.seeAllButton}
            >
              <Text style={[styles.seeAll, { color: theme.primary }]}>See all</Text>
              <Ionicons name="chevron-forward" size={14} color={theme.primary} />
            </TouchableOpacity>
          </View>

          {activeGoals.length > 0 ? (
            activeGoals.map((goal, index) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onPress={() => handleGoalPress(goal)}
                theme={theme}
                index={index}
                isPopular={goal.templateId ? popularGoalIds.includes(goal.templateId) : false}
                isDark={isDark}
              />
            ))
          ) : (
            <EmptyState
              onAddGoal={() => navigation?.navigate('AddTab')}
              onRandomGoal={handleRandomGoal}
              theme={theme}
            />
          )}
        </View>

        {/* Ad Banner for non-premium users */}
        {!isPremium && (
          <View style={styles.adWrapper}>
            <BannerAd
              unitId={ADMOB_BANNER_UNIT_ID}
              size={BannerAdSize.FULL_BANNER}
              requestOptions={{ requestNonPersonalizedAdsOnly: true }}
            />
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      <AchievementPopup
        achievement={newAchievement}
        onClose={() => setNewAchievement(null)}
        theme={theme}
      />

      <RandomGoalPreview
        visible={showRandomGoalPreview}
        goalTemplate={randomGoalTemplate}
        onApprove={handleApproveRandomGoal}
        onRetry={handleRetryRandomGoal}
        onClose={() => { setShowRandomGoalPreview(false); setRandomGoalTemplate(null); }}
        theme={theme}
        isPopular={randomGoalTemplate?.id ? popularGoalIds.includes(randomGoalTemplate.id) : false}
        isRetrying={isRetryingGoal}
        isDark={isDark}
      />

      <Modal
        visible={isGeneratingGoal}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={[styles.goalThinkingOverlay, { backgroundColor: theme.overlay }]}>
          <Animated.View
            entering={FadeInDown.springify()}
            style={[styles.goalThinkingCard, { backgroundColor: theme.card }]}
          >
            <View style={[styles.goalThinkingIconWrap, { backgroundColor: theme.surfaceSubtle }]}> 
              <Ionicons name="sparkles" size={26} color={theme.primary} />
            </View>
            <Text style={[styles.goalThinkingTitle, { color: theme.text }]}>Creating your next goal</Text>
            <Text style={[styles.goalThinkingSubtitle, { color: theme.textSecondary }]}>
              {goalThinkingText}
            </Text>
            <ActivityIndicator size="small" color={theme.primary} style={styles.goalThinkingSpinner} />
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 0,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing['5'],
    paddingTop: spacing['4'],
    paddingBottom: spacing['2'],
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    marginTop: spacing['1'],
    fontWeight: '400',
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['1.5'],
    borderRadius: borderRadius.full,
    gap: spacing['1.5'],
  },
  levelText: {
    fontWeight: '600',
    fontSize: 13,
  },

  // Sections
  section: {
    paddingHorizontal: spacing['5'],
    marginBottom: spacing['6'],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing['3'],
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['0.5'],
    paddingVertical: spacing['1'],
    paddingHorizontal: spacing['2'],
  },
  seeAll: {
    fontSize: 15,
    fontWeight: '500',
  },

  // Quote Card
  quoteCard: {
    borderRadius: borderRadius.lg,
    paddingVertical: spacing['3'],
    paddingHorizontal: spacing['4'],
    ...shadows.sm,
    height: 90,
    minHeight: 90,
    maxHeight: 90,
    justifyContent: 'center',
  },
  quoteIconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF0EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['3'],
  },
  quoteText: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
    marginBottom: spacing['2'],
    maxHeight: 48,
  },
  quoteAuthor: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Streak Card
  streakCard: {
    borderRadius: borderRadius.lg,
    padding: spacing['5'],
    ...shadows.sm,
  },
  streakContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing['4'],
  },
  streakIconContainer: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakTextContainer: {
    marginLeft: spacing['3'],
    flex: 1,
  },
  streakNumber: {
    fontSize: 32,
    fontWeight: '700',
  },
  streakLabel: {
    fontSize: 15,
    fontWeight: '400',
  },
  streakStats: {
    alignItems: 'flex-end',
  },
  streakStat: {
    alignItems: 'center',
  },
  streakStatValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  streakStatLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: spacing['0.5'],
  },
  checkInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3'],
    borderRadius: borderRadius.base,
    gap: spacing['2'],
  },
  checkInButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: spacing['3'],
  },

  // Goal Card
  goalCard: {
    borderRadius: borderRadius.lg,
    padding: spacing['4'],
    marginBottom: spacing['3'],
    ...shadows.sm,
  },
  goalContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalIconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalInfo: {
    flex: 1,
    marginLeft: spacing['3'],
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing['1.5'],
  },
  goalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing['2'],
    paddingVertical: spacing['0.5'],
    borderRadius: borderRadius.sm,
    gap: spacing['1'],
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing['2'],
    paddingVertical: spacing['0.5'],
    borderRadius: borderRadius.sm,
    gap: spacing['1'],
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  delayText: {
    fontSize: 12,
    fontWeight: '400',
  },
  progressContainer: {
    marginLeft: spacing['3'],
  },
  progressRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressBarContainer: {
    marginTop: spacing['3'],
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Empty State
  emptyCard: {
    borderRadius: borderRadius.lg,
    padding: spacing['6'],
    alignItems: 'center',
    ...shadows.sm,
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF0EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['4'],
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: spacing['2'],
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing['5'],
    paddingHorizontal: spacing['2'],
  },
  emptyButtons: {
    width: '100%',
    gap: spacing['2.5'],
  },
  emptyPrimaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3.5'],
    borderRadius: borderRadius.base,
    gap: spacing['2'],
  },
  emptyPrimaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptySecondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3.5'],
    borderRadius: borderRadius.base,
    gap: spacing['2'],
  },
  emptySecondaryButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },

  // Modal Overlay
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing['5'],
  },

  goalThinkingOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['6'],
  },
  goalThinkingCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing['6'],
    paddingHorizontal: spacing['5'],
    alignItems: 'center',
    ...shadows.lg,
  },
  goalThinkingIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['3'],
  },
  goalThinkingTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing['2'],
  },
  goalThinkingSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  goalThinkingSpinner: {
    marginTop: spacing['4'],
  },

  // Achievement Popup
  achievementPopup: {
    width: '100%',
    maxWidth: 320,
    borderRadius: borderRadius.xl,
    padding: spacing['6'],
    alignItems: 'center',
    ...shadows.lg,
    overflow: 'visible',
  },
  sparkleContainer: {
    position: 'absolute',
    top: -10,
    right: 20,
  },
  sparkle: {
    fontSize: 24,
  },
  achievementIconContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF0EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['4'],
  },
  achievementEmoji: {
    fontSize: 40,
  },
  achievementTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing['2'],
  },
  achievementName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing['2'],
    textAlign: 'center',
  },
  achievementDesc: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing['5'],
  },
  achievementButton: {
    paddingVertical: spacing['3.5'],
    paddingHorizontal: spacing['8'],
    borderRadius: borderRadius.base,
  },
  achievementButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // Random Goal Preview Modal
  previewModal: {
    width: '100%',
    maxWidth: 340,
    borderRadius: borderRadius.xl,
    padding: spacing['6'],
    alignItems: 'center',
    ...shadows.lg,
  },
  closeButton: {
    position: 'absolute',
    top: spacing['3'],
    right: spacing['3'],
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['4'],
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing['3'],
  },
  previewPriorityBadge: {
    paddingHorizontal: spacing['3'],
    paddingVertical: spacing['1'],
    borderRadius: borderRadius.sm,
    marginBottom: spacing['4'],
  },
  previewPriorityText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  previewDescription: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing['5'],
  },
  previewSubtasksContainer: {
    width: '100%',
    padding: spacing['4'],
    borderRadius: borderRadius.md,
    marginBottom: spacing['5'],
  },
  previewSubtasksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
    marginBottom: spacing['3'],
  },
  previewSubtasksTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2.5'],
    marginBottom: spacing['2'],
  },
  previewSubtaskItem: {
    fontSize: 14,
    flex: 1,
  },
  previewMoreSubtasks: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: spacing['1'],
    marginLeft: spacing['3.5'],
  },
  previewButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing['3'],
  },
  previewSecondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3'],
    borderRadius: borderRadius.base,
    gap: spacing['2'],
  },
  previewSecondaryButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  previewPrimaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3'],
    borderRadius: borderRadius.base,
    gap: spacing['2'],
  },
  previewPrimaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  // Ad Wrapper
  adWrapper: {
    alignItems: 'center',
    marginTop: spacing['2'],
    marginBottom: spacing['2'],
  },

  // Bottom Padding
  bottomPadding: {
    height: 8,
  },
});

export default HomeScreen;
