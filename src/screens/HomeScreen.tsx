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

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Modal,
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

import { StorageService, Goal, StreakData, UserProfile, Achievement, calculateDaysDelayed, FREE_SURPRISE_ME_LIMIT } from '../services/storage';
import { initAdMob, ADMOB_BANNER_UNIT_ID, BannerAd, BannerAdSize } from '../services/admobService';
import { usePremium } from '../context/PremiumContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getRandomGoal, RandomGoalTemplate } from '../data/randomGoals';
import { ModernButton, StatCard, IconSymbol, getCategoryIcon } from '../components';
import { categoryColors, gradients } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

const { width } = Dimensions.get('window');

interface Quote { id: string; text: string; author: string; }

// Warm, encouraging quotes - like advice from a kind friend
const quotes: Quote[] = [
  { id: '1', text: "Small steps every day lead to big changes.", author: "Your Future Self" },
  { id: '2', text: "Progress, not perfection. You're doing great.", author: "A Friendly Reminder" },
  { id: '3', text: "It's never too late to start something wonderful.", author: "Anonymous" },
  { id: '4', text: "Be gentle with yourself. You're learning and growing.", author: "Self-Compassion" },
  { id: '5', text: "Every expert was once a beginner. Keep going.", author: "Wise Words" },
  { id: '6', text: "Your pace is perfect. Trust the process.", author: "Patience" },
];

const getPriorityColor = (p: string) => {
  const map: Record<string, string> = { 
    high: '#F43F5E',   // Soft rose
    medium: '#F0A53A', // Warm honey
    low: '#5A9F6C'     // Gentle sage
  };
  return map[p] || '#78726C';
};

const getRandomQuote = () => quotes[Math.floor(Math.random() * quotes.length)];

// Gentle Quote Card - soft and warm
const QuoteCard = ({ quote, theme }: { quote: Quote; theme: any }) => (
  <Animated.View 
    entering={FadeInDown.delay(100).springify()}
    style={[styles.quoteCard, { backgroundColor: theme.card }]}
  >
    <View style={styles.quoteIconContainer}>
      <Ionicons name="chatbubble-ellipses" size={20} color={theme.primary} />
    </View>
    <Text style={[styles.quoteText, { color: theme.text }]}>"{quote.text}"</Text>
    <Text style={[styles.quoteAuthor, { color: theme.textTertiary }]}>— {quote.author}</Text>
  </Animated.View>
);

// Gentle Streak Card - encouraging, not pressuring
const StreakCard = ({ 
  streak, 
  onCheckIn, 
  checkedInToday, 
  theme 
}: { 
  streak: StreakData; 
  onCheckIn: () => void; 
  checkedInToday: boolean; 
  theme: any;
}) => {
  const pulseAnim = useSharedValue(1);

  useEffect(() => {
    if (!checkedInToday) {
      pulseAnim.value = withSpring(1.03, { damping: 4, stiffness: 100 }, () => {
        pulseAnim.value = withSpring(1, { damping: 4, stiffness: 100 });
      });
    }
  }, [checkedInToday]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  return (
    <Animated.View entering={FadeInDown.delay(200).springify()}>
      <View style={[styles.streakCard, { backgroundColor: theme.card }]}>
        <View style={styles.streakContent}>
          <Animated.View style={[pulseStyle]}>
            <View style={[styles.streakIconContainer, { 
              backgroundColor: checkedInToday ? '#DCFCEE' : '#FFF0EB' 
            }]}>
              <Ionicons 
                name="flame" 
                size={28} 
                color={checkedInToday ? '#22C784' : '#F47B64'} 
              />
            </View>
          </Animated.View>
          
          <View style={styles.streakTextContainer}>
            <Text style={[styles.streakNumber, { color: theme.text }]}>
              {streak.currentStreak}
            </Text>
            <Text style={[styles.streakLabel, { color: theme.textSecondary }]}>
              {streak.currentStreak === 1 ? 'Day' : 'Days'} in a row
            </Text>
          </View>

          <View style={styles.streakStats}>
            <View style={styles.streakStat}>
              <Text style={[styles.streakStatValue, { color: theme.text }]}>
                {streak.longestStreak}
              </Text>
              <Text style={[styles.streakStatLabel, { color: theme.textTertiary }]}>
                Best
              </Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity
          style={[
            styles.checkInButton,
            { 
              backgroundColor: checkedInToday ? '#DCFCEE' : theme.primary,
            }
          ]}
          onPress={onCheckIn}
          disabled={checkedInToday}
          activeOpacity={0.8}
        >
          <Ionicons 
            name={checkedInToday ? "checkmark-circle" : "sunny"} 
            size={18} 
            color={checkedInToday ? '#22C784' : '#FFFFFF'} 
          />
          <Text style={[
            styles.checkInButtonText,
            { color: checkedInToday ? '#22C784' : '#FFFFFF' }
          ]}>
            {checkedInToday ? "Checked in today" : "Check in"}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

// Gentle Goal Card - clean and reassuring
const GoalCard = ({ goal, onPress, theme, index }: { goal: Goal; onPress: () => void; theme: any; index: number }) => {
  const daysDelayed = calculateDaysDelayed(goal.lastProgressUpdate);
  const isOnTrack = daysDelayed === 0;
  const categoryColor = categoryColors[goal.category as keyof typeof categoryColors] || categoryColors.personal;

  return (
    <Animated.View entering={FadeInDown.delay(300 + index * 60).springify()}>
      <TouchableOpacity 
        style={[styles.goalCard, { backgroundColor: theme.card }]} 
        onPress={onPress} 
        activeOpacity={0.7}
      >
        <View style={styles.goalContent}>
          <View style={[styles.goalIconContainer, { backgroundColor: categoryColor.bg }]}>
            <IconSymbol name={getCategoryIcon(goal.category)} size={20} color={categoryColor.icon} />
          </View>
          
          <View style={styles.goalInfo}>
            <Text style={[styles.goalTitle, { color: theme.text }]} numberOfLines={1}>
              {goal.title}
            </Text>
            <View style={styles.goalMeta}>
              <View style={[styles.priorityBadge, { backgroundColor: `${getPriorityColor(goal.priority)}15` }]}>
                <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(goal.priority) }]} />
                <Text style={[styles.priorityText, { color: getPriorityColor(goal.priority) }]}>
                  {goal.priority}
                </Text>
              </View>
              {!isOnTrack && (
                <Text style={[styles.delayText, { color: theme.textTertiary }]}>
                  {daysDelayed}d ago
                </Text>
              )}
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={[styles.progressRing, { borderColor: `${getPriorityColor(goal.priority)}30` }]}>
              <Text style={[styles.progressText, { color: theme.text }]}>
                {goal.progress}%
              </Text>
            </View>
          </View>
        </View>
        
        {/* Progress bar */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { backgroundColor: theme.surfaceSubtle }]}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  width: `${goal.progress}%`,
                  backgroundColor: getPriorityColor(goal.priority)
                }
              ]} 
            />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Warm Empty State - encouraging, never shaming
const EmptyState = ({ onAddGoal, onRandomGoal, theme }: { onAddGoal: () => void; onRandomGoal: () => void; theme: any }) => (
  <Animated.View entering={FadeInDown.delay(300).springify()}>
    <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="leaf" size={40} color={theme.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>
        A fresh start
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        What would make you happy to accomplish? No pressure, just possibilities.
      </Text>
      
      <View style={styles.emptyButtons}>
        <TouchableOpacity
          style={[styles.emptyPrimaryButton, { backgroundColor: theme.primary }]}
          onPress={onAddGoal}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle" size={20} color="#FFFFFF" />
          <Text style={styles.emptyPrimaryButtonText}>Add a goal</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.emptySecondaryButton, { backgroundColor: theme.surfaceSubtle }]}
          onPress={onRandomGoal}
          activeOpacity={0.8}
        >
          <Ionicons name="sparkles" size={18} color={theme.textSecondary} />
          <Text style={[styles.emptySecondaryButtonText, { color: theme.textSecondary }]}>
            Surprise me
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  </Animated.View>
);

// Gentle Achievement Popup - celebrates without overwhelming
const AchievementPopup = ({ achievement, onClose, theme }: { achievement: Achievement | null; onClose: () => void; theme: any }) => {
  if (!achievement) return null;
  
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
        <Animated.View 
          entering={FadeInUp.springify()}
          style={[styles.achievementPopup, { backgroundColor: theme.card }]}
        >
          <View style={styles.achievementIconContainer}>
            <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
          </View>
          
          <Text style={[styles.achievementTitle, { color: theme.primary }]}>
            Achievement unlocked
          </Text>
          <Text style={[styles.achievementName, { color: theme.text }]}>
            {achievement.title}
          </Text>
          <Text style={[styles.achievementDesc, { color: theme.textSecondary }]}>
            {achievement.description}
          </Text>
          
          <TouchableOpacity
            style={[styles.achievementButton, { backgroundColor: theme.primary }]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.achievementButtonText}>Wonderful!</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Gentle Random Goal Preview
const RandomGoalPreview = ({ 
  visible, 
  goalTemplate, 
  onApprove, 
  onRetry, 
  onClose, 
  theme 
}: { 
  visible: boolean; 
  goalTemplate: RandomGoalTemplate | null; 
  onApprove: () => void; 
  onRetry: () => void; 
  onClose: () => void; 
  theme: any;
}) => {
  if (!goalTemplate) return null;
  const categoryColor = categoryColors[goalTemplate.category as keyof typeof categoryColors] || categoryColors.personal;
  
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
        <Animated.View 
          entering={FadeInUp.springify()}
          style={[styles.previewModal, { backgroundColor: theme.card }]}
        >
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={theme.textTertiary} />
          </TouchableOpacity>
          
          <View style={[styles.previewIconContainer, { backgroundColor: categoryColor.bg }]}>
            <IconSymbol name={getCategoryIcon(goalTemplate.category)} size={32} color={categoryColor.icon} />
          </View>
          
          <Text style={[styles.previewTitle, { color: theme.text }]}>{goalTemplate.title}</Text>
          
          <View style={[styles.previewPriorityBadge, { backgroundColor: getPriorityColor(goalTemplate.priority) }]}>
            <Text style={styles.previewPriorityText}>{goalTemplate.priority}</Text>
          </View>
          
          <Text style={[styles.previewDescription, { color: theme.textSecondary }]}>
            {goalTemplate.description}
          </Text>
          
          <View style={[styles.previewSubtasksContainer, { backgroundColor: theme.surfaceSubtle }]}>
            <View style={styles.previewSubtasksHeader}>
              <Ionicons name="list" size={16} color={theme.primary} />
              <Text style={[styles.previewSubtasksTitle, { color: theme.text }]}>
                {goalTemplate.subtasks.length} steps to get started
              </Text>
            </View>
            {goalTemplate.subtasks.slice(0, 3).map((subtask, index) => (
              <View key={index} style={styles.subtaskRow}>
                <Ionicons name="ellipse" size={5} color={theme.textTertiary} />
                <Text style={[styles.previewSubtaskItem, { color: theme.textSecondary }]}>{subtask}</Text>
              </View>
            ))}
            {goalTemplate.subtasks.length > 3 && (
              <Text style={[styles.previewMoreSubtasks, { color: theme.textTertiary }]}>
                +{goalTemplate.subtasks.length - 3} more
              </Text>
            )}
          </View>
          
          <View style={styles.previewButtons}>
            <TouchableOpacity
              style={[styles.previewSecondaryButton, { backgroundColor: theme.surfaceSubtle }]}
              onPress={onRetry}
            >
              <Ionicons name="refresh" size={16} color={theme.textSecondary} />
              <Text style={[styles.previewSecondaryButtonText, { color: theme.textSecondary }]}>
                Another
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.previewPrimaryButton, { backgroundColor: theme.primary }]}
              onPress={onApprove}
            >
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              <Text style={styles.previewPrimaryButtonText}>Add this</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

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
  const [quote] = useState<Quote>(getRandomQuote());
  const [refreshing, setRefreshing] = useState(false);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null);
  const [showRandomGoalPreview, setShowRandomGoalPreview] = useState(false);
  const [randomGoalTemplate, setRandomGoalTemplate] = useState<RandomGoalTemplate | null>(null);

  const loadData = async () => {
    const goalsData = await StorageService.getGoals();
    setGoals(goalsData.filter(g => !g.isCompleted));
    const streakData = await StorageService.getStreakData();
    setStreak(streakData);
    const profileData = await StorageService.getProfile();
    setProfile(profileData);
    const today = new Date().toISOString().split('T')[0];
    setCheckedInToday(streakData.lastCheckIn === today);
  };

  useEffect(() => {
    try {
      initAdMob();
    } catch (e) {
      console.warn('AdMob init error:', e);
    }
  }, []);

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
    if (!isPremium) {
      const uses = await StorageService.getSurpriseMeUses();
      if (uses >= FREE_SURPRISE_ME_LIMIT) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
          'Limit reached',
          `You've used all ${FREE_SURPRISE_ME_LIMIT} free suggestions. Upgrade for unlimited inspiration!`,
          [
            { text: 'Maybe later', style: 'cancel' },
            { text: 'Go Premium', onPress: () => navigation?.navigate('Premium') },
          ]
        );
        return;
      }
      await StorageService.incrementSurpriseMeUses();
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const template = getRandomGoal();
    setRandomGoalTemplate(template);
    setShowRandomGoalPreview(true);
  };

  const handleApproveRandomGoal = async () => {
    if (!randomGoalTemplate) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const newGoal = await StorageService.createRandomGoal(randomGoalTemplate);
    setShowRandomGoalPreview(false);
    setRandomGoalTemplate(null);
    await loadData();
    navigation?.navigate('GoalDetail', { goal: newGoal });
  };

  const handleRetryRandomGoal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const template = getRandomGoal();
    setRandomGoalTemplate(template);
  };

  const activeGoals = goals.slice(0, 5);
  const highPriorityGoals = goals.filter(g => g.priority === 'high').slice(0, 3);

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
              {profile?.name ? `, ${profile.name}` : ''}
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
          <QuoteCard quote={quote} theme={theme} />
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
      />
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
    paddingBottom: spacing['6'],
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
    padding: spacing['5'],
    ...shadows.sm,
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
    fontSize: 17, 
    fontWeight: '500',
    lineHeight: 26, 
    marginBottom: spacing['3'],
  },
  quoteAuthor: { 
    fontSize: 14, 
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
  
  // Achievement Popup
  achievementPopup: { 
    width: '100%',
    maxWidth: 320,
    borderRadius: borderRadius.xl, 
    padding: spacing['6'], 
    alignItems: 'center',
    ...shadows.lg,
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
    width: 36, 
    height: 36, 
    borderRadius: 18, 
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
    height: 100,
  },
});

export default HomeScreen;
