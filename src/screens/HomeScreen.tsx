/**
 * Delayn't - Home Screen (Modern UI Overhaul)
 * 
 * UI/UX Pro Max Design System:
 * - Glassmorphism + Aurora UI style
 * - Smooth 60fps animations with Reanimated
 * - Lora/Raleway typography (wellness mood)
 * - No emojis as icons (using Ionicons)
 * - 44px minimum touch targets
 * - 150-300ms transitions
 * - Accessible color contrast (4.5:1)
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
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInRight,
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
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getRandomGoal, RandomGoalTemplate } from '../data/randomGoals';
import { AnimatedCard, ModernButton, StatCard, ProgressRingAnimated, IconSymbol, getCategoryIcon } from '../components';

const { width } = Dimensions.get('window');

interface Quote { id: string; text: string; author: string; }

const quotes: Quote[] = [
  { id: '1', text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { id: '2', text: "Stop waiting for the perfect moment. Take the moment and make it perfect.", author: "Unknown" },
  { id: '3', text: "A year from now you will wish you had started today.", author: "Karen Lamb" },
  { id: '4', text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { id: '5', text: "Don't let yesterday take up too much of today.", author: "Will Rogers" },
  { id: '6', text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
];

const getPriorityColor = (p: string) => {
  const map: Record<string, string> = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };
  return map[p] || '#6B7280';
};

const getRandomQuote = () => quotes[Math.floor(Math.random() * quotes.length)];

// Modern Quote Card with glassmorphism
const QuoteCardModern = ({ quote, theme }: { quote: Quote; theme: ThemeColors }) => (
  <AnimatedCard variant="gradient" gradientColors={['#FF6B35', '#FF4D7D', '#FFC233']} delay={100}>
    <View style={styles.quoteContent}>
      <Ionicons name="chatbubble-ellipses" size={28} color="rgba(255,255,255,0.9)" style={styles.quoteIcon} />
      <Text style={styles.quoteText}>"{quote.text}"</Text>
      <Text style={styles.quoteAuthor}>— {quote.author}</Text>
    </View>
  </AnimatedCard>
);

// Modern Streak Card with animations
const StreakCardModern = ({ 
  streak, 
  onCheckIn, 
  checkedInToday, 
  theme 
}: { 
  streak: StreakData; 
  onCheckIn: () => void; 
  checkedInToday: boolean; 
  theme: ThemeColors 
}) => {
  const pulseAnim = useSharedValue(1);

  useEffect(() => {
    if (!checkedInToday) {
      pulseAnim.value = withSpring(1.05, { damping: 3, stiffness: 80 }, () => {
        pulseAnim.value = withSpring(1, { damping: 3, stiffness: 80 });
      });
    }
  }, [checkedInToday]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  return (
    <AnimatedCard variant="glass" delay={200}>
      <View style={styles.streakHeader}>
        <View style={styles.streakMainInfo}>
          <Animated.View style={[styles.streakFireContainer, pulseStyle]}>
            <LinearGradient
              colors={['#FF6B35', '#FF4D7D']}
              style={styles.streakFireBg}
            >
              <Ionicons name="flame" size={32} color="#FFF" />
            </LinearGradient>
          </Animated.View>
          <View style={styles.streakTextContainer}>
            <Text style={[styles.streakNumber, { color: theme.text }]}>
              {streak.currentStreak}
            </Text>
            <Text style={[styles.streakLabel, { color: theme.textSecondary }]}>
              Day Streak
            </Text>
          </View>
        </View>
        
        <View style={styles.streakStatsRow}>
          <View style={styles.miniStat}>
            <Ionicons name="trophy" size={16} color={theme.accent} />
            <Text style={[styles.miniStatValue, { color: theme.text }]}>{streak.longestStreak}</Text>
            <Text style={[styles.miniStatLabel, { color: theme.textMuted }]}>Best</Text>
          </View>
          <View style={styles.miniStat}>
            <Ionicons name="checkmark-circle" size={16} color={theme.success} />
            <Text style={[styles.miniStatValue, { color: theme.text }]}>{streak.totalCheckIns}</Text>
            <Text style={[styles.miniStatLabel, { color: theme.textMuted }]}>Total</Text>
          </View>
        </View>
      </View>
      
      <ModernButton
        title={checkedInToday ? "Checked In Today!" : "Tap to Check In"}
        onPress={onCheckIn}
        variant={checkedInToday ? "success" : "primary"}
        disabled={checkedInToday}
        fullWidth
        icon={<Ionicons name={checkedInToday ? "checkmark-circle" : "hand-left"} size={20} color="#FFF" />}
      />
    </AnimatedCard>
  );
};

// Modern Goal Card with progress ring
const GoalCardModern = ({ goal, onPress, theme, index }: { goal: Goal; onPress: () => void; theme: ThemeColors; index: number }) => {
  const daysDelayed = calculateDaysDelayed(goal.lastProgressUpdate);
  const isOnTrack = daysDelayed === 0;

  return (
    <Animated.View entering={FadeInDown.delay(300 + index * 80).springify()}>
      <TouchableOpacity 
        style={[styles.goalCard, { backgroundColor: theme.card }]} 
        onPress={onPress} 
        activeOpacity={0.7}
      >
        <View style={styles.goalLeft}>
          <View style={[styles.categoryIconContainer, { backgroundColor: `${getPriorityColor(goal.priority)}15` }]}>
            <IconSymbol name={getCategoryIcon(goal.category)} size={22} color={getPriorityColor(goal.priority)} />
          </View>
          <View style={styles.goalInfo}>
            <Text style={[styles.goalTitle, { color: theme.text }]} numberOfLines={1}>
              {goal.title}
            </Text>
            <View style={styles.goalMeta}>
              <View style={[styles.priorityPill, { backgroundColor: `${getPriorityColor(goal.priority)}20` }]}>
                <Text style={[styles.priorityPillText, { color: getPriorityColor(goal.priority) }]}>
                  {goal.priority}
                </Text>
              </View>
              <View style={[styles.delayPill, { backgroundColor: isOnTrack ? `${theme.success}15` : `${theme.warning}15` }]}>
                <Ionicons 
                  name={isOnTrack ? "checkmark-circle" : "time"} 
                  size={12} 
                  color={isOnTrack ? theme.success : theme.warning} 
                />
                <Text style={[styles.delayPillText, { color: isOnTrack ? theme.success : theme.warning }]}>
                  {isOnTrack ? 'On track' : `${daysDelayed}d`}
                </Text>
              </View>
            </View>
          </View>
        </View>
        
        <ProgressRingAnimated
          progress={goal.progress}
          size={50}
          strokeWidth={5}
          delay={400 + index * 80}
          gradientColors={[getPriorityColor(goal.priority), '#FF4D7D']}
        />
      </TouchableOpacity>
    </Animated.View>
  );
};

// Empty State with modern design
const EmptyStateModern = ({ onAddGoal, onRandomGoal, theme }: { onAddGoal: () => void; onRandomGoal: () => void; theme: ThemeColors }) => (
  <AnimatedCard variant="glass" delay={300}>
    <View style={styles.emptyContent}>
      <View style={[styles.emptyIconContainer, { backgroundColor: `${theme.primary}15` }]}>
        <Ionicons name="flag" size={48} color={theme.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>No goals yet!</Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        What have you been putting off?
      </Text>
      
      <View style={styles.emptyButtons}>
        <ModernButton
          title="Add Your First Goal"
          onPress={onAddGoal}
          icon={<Ionicons name="add-circle" size={20} color="#FFF" />}
          fullWidth
        />
        <View style={{ height: 12 }} />
        <ModernButton
          title="Surprise Me!"
          onPress={onRandomGoal}
          variant="secondary"
          icon={<Ionicons name="dice" size={20} color={theme.primary} />}
          fullWidth
        />
      </View>
    </View>
  </AnimatedCard>
);

// Achievement Popup with modern styling
const AchievementPopupModern = ({ achievement, onClose, theme }: { achievement: Achievement | null; onClose: () => void; theme: ThemeColors }) => {
  if (!achievement) return null;
  
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity 
        style={[styles.achievementOverlay, { backgroundColor: theme.overlay }]} 
        onPress={onClose} 
        activeOpacity={1}
      >
        <Animated.View 
          entering={FadeIn.springify()}
          style={[styles.achievementPopup, { backgroundColor: theme.card }]}
        >
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            style={styles.achievementIconBg}
          >
            <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
          </LinearGradient>
          
          <View style={styles.achievementContent}>
            <Text style={[styles.achievementUnlocked, { color: theme.accent }]}>
              Achievement Unlocked!
            </Text>
            <Text style={[styles.achievementName, { color: theme.text }]}>
              {achievement.title}
            </Text>
            <Text style={[styles.achievementDesc, { color: theme.textSecondary }]}>
              {achievement.description}
            </Text>
          </View>
          
          <ModernButton
            title="Awesome!"
            onPress={onClose}
            fullWidth
          />
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

// Random Goal Preview Modal
const RandomGoalPreviewModern = ({ 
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
  theme: ThemeColors;
}) => {
  if (!goalTemplate) return null;
  
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
        <Animated.View 
          entering={FadeInUp.springify()}
          style={[styles.previewModal, { backgroundColor: theme.card }]}
        >
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={theme.textMuted} />
          </TouchableOpacity>
          
          <View style={[styles.previewIconContainer, { backgroundColor: `${getPriorityColor(goalTemplate.priority)}15` }]}>
            <IconSymbol name={getCategoryIcon(goalTemplate.category)} size={40} color={getPriorityColor(goalTemplate.priority)} />
          </View>
          
          <Text style={[styles.previewTitle, { color: theme.text }]}>{goalTemplate.title}</Text>
          
          <View style={[styles.previewPriorityBadge, { backgroundColor: getPriorityColor(goalTemplate.priority) }]}>
            <Text style={styles.previewPriorityText}>{goalTemplate.priority} priority</Text>
          </View>
          
          <Text style={[styles.previewDescription, { color: theme.textSecondary }]}>
            {goalTemplate.description}
          </Text>
          
          <View style={[styles.previewSubtasksContainer, { backgroundColor: theme.surfaceLight }]}>
            <View style={styles.previewSubtasksHeader}>
              <Ionicons name="list" size={16} color={theme.primary} />
              <Text style={[styles.previewSubtasksTitle, { color: theme.text }]}>
                {goalTemplate.subtasks.length} Subtasks
              </Text>
            </View>
            {goalTemplate.subtasks.slice(0, 3).map((subtask, index) => (
              <View key={index} style={styles.subtaskRow}>
                <Ionicons name="ellipse" size={6} color={theme.textMuted} />
                <Text style={[styles.previewSubtaskItem, { color: theme.textSecondary }]}>{subtask}</Text>
              </View>
            ))}
            {goalTemplate.subtasks.length > 3 && (
              <Text style={[styles.previewMoreSubtasks, { color: theme.textMuted }]}>
                +{goalTemplate.subtasks.length - 3} more...
              </Text>
            )}
          </View>
          
          <View style={styles.previewButtons}>
            <View style={{ flex: 1 }}>
              <ModernButton
                title="Try Another"
                onPress={onRetry}
                variant="secondary"
                icon={<Ionicons name="refresh" size={18} color={theme.text} />}
                fullWidth
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <ModernButton
                title="Add Goal"
                onPress={onApprove}
                variant="success"
                icon={<Ionicons name="checkmark" size={18} color="#FFF" />}
                fullWidth
              />
            </View>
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
  const [streak, setStreak] = useState<StreakData>({ currentStreak: 0, longestStreak: 0, lastCheckIn: null, totalCheckIns: 0, weeklyCheckIns: [false, false, false, false, false, false, false] });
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
    // Check Surprise Me usage limit for free users
    if (!isPremium) {
      const uses = await StorageService.getSurpriseMeUses();
      if (uses >= FREE_SURPRISE_ME_LIMIT) {
        // Show premium upgrade prompt
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
          'Limit Reached',
          `You've used all ${FREE_SURPRISE_ME_LIMIT} free Surprise Me! suggestions. Upgrade to Premium for unlimited access!`,
          [
            { text: 'Maybe Later', style: 'cancel' },
            { text: 'Go Premium', onPress: () => navigation?.navigate('Premium') },
          ]
        );
        return;
      }
      // Increment usage for free users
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
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(50).springify()} style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.text }]}>
              Welcome back{profile?.name ? `, ${profile.name}` : ''}!
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Ready to stop delaying?
            </Text>
          </View>
          
          {/* Level badge */}
          {profile && (
            <LinearGradient
              colors={['#FF6B35', '#FF4D7D']}
              style={styles.levelBadge}
            >
              <Ionicons name="star" size={14} color="#FFF" />
              <Text style={styles.levelText}>Lvl {profile.level}</Text>
            </LinearGradient>
          )}
        </Animated.View>

        {/* Quote Card */}
        <View style={styles.section}>
          <QuoteCardModern quote={quote} theme={theme} />
        </View>

        {/* Streak Card */}
        <View style={styles.section}>
          <StreakCardModern 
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
              icon={<Ionicons name="flag" size={24} color={theme.primary} />}
              delay={0}
              accentColor={theme.primary}
            />
            <StatCard
              value={profile?.totalGoalsCompleted || 0}
              label="Done"
              icon={<Ionicons name="checkmark-done" size={24} color={theme.success} />}
              delay={50}
              accentColor={theme.success}
            />
            <StatCard
              value={streak.currentStreak}
              label="Streak"
              icon={<Ionicons name="flame" size={24} color="#FF6B35" />}
              delay={100}
              accentColor="#FF6B35"
            />
            <StatCard
              value={profile?.xp || 0}
              label="XP"
              icon={<Ionicons name="star" size={24} color={theme.accent} />}
              delay={150}
              accentColor={theme.accent}
            />
          </Animated.View>
        </View>

        {/* High Priority Goals */}
        {highPriorityGoals.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="flame" size={20} color="#EF4444" />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>High Priority</Text>
              </View>
              <TouchableOpacity 
                onPress={() => navigation?.navigate('AllGoals')}
                style={styles.seeAllButton}
              >
                <Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.primary} />
              </TouchableOpacity>
            </View>
            {highPriorityGoals.map((goal, index) => (
              <GoalCardModern 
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
            <View style={styles.sectionTitleRow}>
              <Ionicons name="flag" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Your Goals</Text>
            </View>
            <TouchableOpacity 
              onPress={() => navigation?.navigate('AllGoals')}
              style={styles.seeAllButton}
            >
              <Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text>
              <Ionicons name="chevron-forward" size={16} color={theme.primary} />
            </TouchableOpacity>
          </View>
          
          {activeGoals.length > 0 ? (
            activeGoals.map((goal, index) => (
              <GoalCardModern 
                key={goal.id} 
                goal={goal} 
                onPress={() => handleGoalPress(goal)} 
                theme={theme}
                index={index}
              />
            ))
          ) : (
            <EmptyStateModern 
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

      <AchievementPopupModern 
        achievement={newAchievement} 
        onClose={() => setNewAchievement(null)} 
        theme={theme} 
      />
      
      <RandomGoalPreviewModern 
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
    paddingBottom: 20,
  },
  
  // Header
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: { 
    fontSize: 26, 
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: { 
    fontSize: 15, 
    marginTop: 4,
    fontWeight: '500',
  },
  levelBadge: { 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14, 
    paddingVertical: 8, 
    borderRadius: 20,
    gap: 6,
  },
  levelText: { 
    color: '#FFFFFF', 
    fontWeight: '700', 
    fontSize: 14,
  },
  
  // Sections
  section: { 
    paddingHorizontal: 20, 
    marginBottom: 20,
  },
  sectionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: '700',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  seeAll: { 
    fontSize: 14, 
    fontWeight: '600',
  },
  
  // Quote Card
  quoteContent: {
    paddingVertical: 4,
  },
  quoteIcon: { 
    marginBottom: 12,
  },
  quoteText: { 
    fontSize: 17, 
    color: '#FFFFFF', 
    fontStyle: 'italic', 
    lineHeight: 26, 
    marginBottom: 12,
    fontWeight: '500',
  },
  quoteAuthor: { 
    fontSize: 14, 
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '600',
  },
  
  // Streak Card
  streakHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20,
  },
  streakMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  streakFireContainer: {},
  streakFireBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakTextContainer: {},
  streakNumber: { 
    fontSize: 36, 
    fontWeight: '800',
    letterSpacing: -1,
  },
  streakLabel: { 
    fontSize: 14,
    fontWeight: '500',
  },
  streakStatsRow: {
    flexDirection: 'row',
    gap: 20,
  },
  miniStat: {
    alignItems: 'center',
    gap: 2,
  },
  miniStatValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  miniStatLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  
  // Goal Card
  goalCard: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20, 
    padding: 16, 
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  goalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: { 
    fontSize: 16, 
    fontWeight: '700',
    marginBottom: 6,
  },
  goalMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  priorityPillText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  delayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  delayPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  
  // Empty State
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: { 
    fontSize: 22, 
    fontWeight: '700', 
    marginBottom: 8,
  },
  emptySubtitle: { 
    fontSize: 15, 
    textAlign: 'center', 
    marginBottom: 24,
  },
  emptyButtons: {
    width: '100%',
  },
  
  // Achievement Popup
  achievementOverlay: { 
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 24,
  },
  achievementPopup: { 
    width: '100%',
    maxWidth: 340,
    borderRadius: 28, 
    padding: 32, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  achievementIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  achievementEmoji: { 
    fontSize: 48,
  },
  achievementContent: {
    alignItems: 'center',
    marginBottom: 24,
  },
  achievementUnlocked: { 
    fontSize: 14, 
    fontWeight: '600', 
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  achievementName: { 
    fontSize: 24, 
    fontWeight: '700', 
    marginBottom: 8, 
    textAlign: 'center',
  },
  achievementDesc: { 
    fontSize: 15, 
    textAlign: 'center',
    lineHeight: 22,
  },
  
  // Random Goal Preview Modal
  modalOverlay: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 24,
  },
  previewModal: { 
    width: '100%', 
    maxWidth: 360, 
    borderRadius: 28, 
    padding: 28, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  closeButton: { 
    position: 'absolute', 
    top: 16, 
    right: 16, 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    alignItems: 'center', 
    justifyContent: 'center',
  },
  previewIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  previewTitle: { 
    fontSize: 22, 
    fontWeight: '700', 
    textAlign: 'center', 
    marginBottom: 12,
  },
  previewPriorityBadge: { 
    paddingHorizontal: 14, 
    paddingVertical: 6, 
    borderRadius: 10, 
    marginBottom: 16,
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
    marginBottom: 20,
  },
  previewSubtasksContainer: { 
    width: '100%', 
    padding: 16, 
    borderRadius: 16, 
    marginBottom: 24,
  },
  previewSubtasksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  previewSubtasksTitle: { 
    fontSize: 14, 
    fontWeight: '600',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  previewSubtaskItem: { 
    fontSize: 14, 
    flex: 1,
  },
  previewMoreSubtasks: { 
    fontSize: 13, 
    fontStyle: 'italic', 
    marginTop: 4,
    marginLeft: 16,
  },
  previewButtons: { 
    flexDirection: 'row', 
    width: '100%',
  },
  
  // Ad Wrapper
  adWrapper: { 
    alignItems: 'center', 
    marginTop: 8, 
    marginBottom: 8,
  },
  
  // Bottom Padding
  bottomPadding: { 
    height: 100,
  },
});

export default HomeScreen;
