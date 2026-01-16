/**
 * Delayn't - Home Screen
 * Fully themed for dark/light mode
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { StorageService, Goal, StreakData, UserProfile, Achievement, calculateDaysDelayed } from '../services/storage';
import { initAdMob, ADMOB_BANNER_UNIT_ID, BannerAd, BannerAdSize } from '../services/admobService';
import { usePremium } from '../context/PremiumContext';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getRandomGoal, RandomGoalTemplate } from '../data/randomGoals';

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

const getCategoryEmoji = (cat: string) => {
  const map: Record<string, string> = { health: '💪', education: '📚', creativity: '🎨', career: '💼', finance: '💰', relationships: '❤️', travel: '✈️', personal: '🌟' };
  return map[cat] || '🎯';
};

const getPriorityColor = (p: string) => {
  const map: Record<string, string> = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };
  return map[p] || '#6B7280';
};

const getRandomQuote = () => quotes[Math.floor(Math.random() * quotes.length)];

const QuoteCard = ({ quote }: { quote: Quote }) => (
  <LinearGradient colors={['#FF6B35', '#FF4D7D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quoteCard}>
    <Text style={styles.quoteIcon}>💭</Text>
    <Text style={styles.quoteText}>"{quote.text}"</Text>
    <Text style={styles.quoteAuthor}>— {quote.author}</Text>
  </LinearGradient>
);

const StreakCard = ({ streak, onCheckIn, checkedInToday, theme }: { streak: StreakData; onCheckIn: () => void; checkedInToday: boolean; theme: ThemeColors }) => (
  <View style={[styles.streakCard, { backgroundColor: theme.card }]}>
    <View style={styles.streakHeader}>
      <View style={styles.streakInfo}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <View>
          <Text style={[styles.streakNumber, { color: theme.text }]}>{streak.currentStreak}</Text>
          <Text style={[styles.streakLabel, { color: theme.textSecondary }]}>Day Streak</Text>
        </View>
      </View>
      <View style={styles.streakStats}>
        <View style={styles.streakStat}>
          <Text style={[styles.streakStatValue, { color: theme.text }]}>{streak.longestStreak}</Text>
          <Text style={[styles.streakStatLabel, { color: theme.textMuted }]}>Best</Text>
        </View>
        <View style={styles.streakStat}>
          <Text style={[styles.streakStatValue, { color: theme.text }]}>{streak.totalCheckIns}</Text>
          <Text style={[styles.streakStatLabel, { color: theme.textMuted }]}>Total</Text>
        </View>
      </View>
    </View>
    <TouchableOpacity style={styles.checkInButton} onPress={onCheckIn} disabled={checkedInToday} activeOpacity={0.8}>
      <LinearGradient colors={checkedInToday ? ['#10B981', '#059669'] : ['#FF6B35', '#FF4D7D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.checkInGradient}>
        <Text style={styles.checkInText}>{checkedInToday ? '✅ Checked In Today!' : '👆 Tap to Check In'}</Text>
      </LinearGradient>
    </TouchableOpacity>
  </View>
);

const GoalCard = ({ goal, onPress, theme }: { goal: Goal; onPress: () => void; theme: ThemeColors }) => {
  const daysDelayed = calculateDaysDelayed(goal.lastProgressUpdate);
  return (
    <TouchableOpacity style={[styles.goalCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.goalHeader}>
        <View style={[styles.categoryBadge, { backgroundColor: theme.surfaceLight }]}>
          <Text style={styles.categoryEmoji}>{getCategoryEmoji(goal.category)}</Text>
        </View>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(goal.priority) }]}>
          <Text style={styles.priorityText}>{goal.priority}</Text>
        </View>
      </View>
      <Text style={[styles.goalTitle, { color: theme.text }]}>{goal.title}</Text>
      <Text style={[styles.goalDesc, { color: theme.textSecondary }]} numberOfLines={2}>{goal.description}</Text>
      <View style={styles.goalFooter}>
        <View style={[styles.delayBadge, { backgroundColor: theme.surfaceLight }]}>
          <Text style={[styles.delayText, { color: daysDelayed === 0 ? theme.success : theme.warning }]}>
            {daysDelayed === 0 ? '✅ On track!' : `⏰ ${daysDelayed} days delayed`}
          </Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: theme.surfaceLight }]}>
            <View style={[styles.progressFill, { width: `${goal.progress}%` }]} />
          </View>
          <Text style={[styles.progressText, { color: theme.textSecondary }]}>{goal.progress}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const EmptyState = ({ onAddGoal, onRandomGoal, theme }: { onAddGoal: () => void; onRandomGoal: () => void; theme: ThemeColors }) => (
  <View style={[styles.emptyState, { backgroundColor: theme.card }]}>
    <Text style={styles.emptyEmoji}>🎯</Text>
    <Text style={[styles.emptyTitle, { color: theme.text }]}>No goals yet!</Text>
    <Text style={[styles.emptyText, { color: theme.textSecondary }]}>What have you been putting off?</Text>
    <TouchableOpacity style={styles.emptyButton} onPress={onAddGoal}>
      <LinearGradient colors={['#FF6B35', '#FF4D7D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.emptyButtonGradient}>
        <Text style={styles.emptyButtonText}>➕ Add Your First Goal</Text>
      </LinearGradient>
    </TouchableOpacity>
    <TouchableOpacity style={[styles.randomButton, { backgroundColor: theme.surfaceLight }]} onPress={onRandomGoal}>
      <Text style={styles.randomButtonText}>🎲 Surprise Me!</Text>
    </TouchableOpacity>
  </View>
);

const AchievementPopup = ({ achievement, onClose, theme }: { achievement: Achievement | null; onClose: () => void; theme: ThemeColors }) => {
  if (!achievement) return null;
  return (
    <TouchableOpacity style={[styles.achievementOverlay, { backgroundColor: theme.overlay }]} onPress={onClose} activeOpacity={1}>
      <View style={[styles.achievementPopup, { backgroundColor: theme.card, borderColor: theme.accent }]}>
        <Text style={styles.achievementPopupEmoji}>{achievement.emoji}</Text>
        <Text style={[styles.achievementPopupTitle, { color: theme.accent }]}>🎉 Achievement Unlocked!</Text>
        <Text style={[styles.achievementPopupName, { color: theme.text }]}>{achievement.title}</Text>
        <Text style={[styles.achievementPopupDesc, { color: theme.textSecondary }]}>{achievement.description}</Text>
        <TouchableOpacity style={[styles.achievementPopupButton, { backgroundColor: theme.primary }]} onPress={onClose}>
          <Text style={styles.achievementPopupButtonText}>Awesome!</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

// Random Goal Preview Modal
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
  theme: ThemeColors;
}) => {
  if (!goalTemplate) return null;
  
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
        <View style={[styles.previewModal, { backgroundColor: theme.card }]}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={[styles.closeButtonText, { color: theme.textMuted }]}>✕</Text>
          </TouchableOpacity>
          
          <Text style={styles.previewEmoji}>{getCategoryEmoji(goalTemplate.category)}</Text>
          <Text style={[styles.previewTitle, { color: theme.text }]}>{goalTemplate.title}</Text>
          <View style={[styles.previewPriorityBadge, { backgroundColor: getPriorityColor(goalTemplate.priority) }]}>
            <Text style={styles.previewPriorityText}>{goalTemplate.priority} priority</Text>
          </View>
          <Text style={[styles.previewDescription, { color: theme.textSecondary }]}>{goalTemplate.description}</Text>
          
          <View style={[styles.previewSubtasksContainer, { backgroundColor: theme.surfaceLight }]}>
            <Text style={[styles.previewSubtasksTitle, { color: theme.text }]}>📋 {goalTemplate.subtasks.length} Subtasks:</Text>
            {goalTemplate.subtasks.slice(0, 3).map((subtask, index) => (
              <Text key={index} style={[styles.previewSubtaskItem, { color: theme.textSecondary }]}>• {subtask}</Text>
            ))}
            {goalTemplate.subtasks.length > 3 && (
              <Text style={[styles.previewMoreSubtasks, { color: theme.textMuted }]}>+{goalTemplate.subtasks.length - 3} more...</Text>
            )}
          </View>
          
          <View style={styles.previewButtons}>
            <TouchableOpacity style={[styles.retryButton, { backgroundColor: theme.surfaceLight }]} onPress={onRetry}>
              <Text style={[styles.retryButtonText, { color: theme.text }]}>🔄 Try Another</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.approveButton} onPress={onApprove}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.approveButtonGradient}>
                <Text style={styles.approveButtonText}>✓ Add Goal</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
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
    // Initialize AdMob when HomeScreen mounts
    try {
      initAdMob();
    } catch (e) {
      console.warn('AdMob init error:', e);
    }
  }, []);

  const { isPremium } = usePremium();

  // Reload data when screen focuses OR when dataVersion changes (user login/logout)
  useFocusEffect(useCallback(() => { loadData(); }, [dataVersion]));
  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };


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

  const handleRandomGoal = () => {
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
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.text }]}>Welcome back{profile?.name ? `, ${profile.name}` : ''}! 👋</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Ready to stop delaying?</Text>
          </View>
        </View>
        <View style={styles.section}><QuoteCard quote={quote} /></View>
        <View style={styles.section}><StreakCard streak={streak} onCheckIn={handleCheckIn} checkedInToday={checkedInToday} theme={theme} /></View>
        {highPriorityGoals.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: theme.text }]}>🔥 High Priority</Text><TouchableOpacity onPress={() => navigation?.navigate('AllGoals')}><Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text></TouchableOpacity></View>
            {highPriorityGoals.map((goal) => <GoalCard key={goal.id} goal={goal} onPress={() => handleGoalPress(goal)} theme={theme} />)}
          </View>
        )}
        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: theme.text }]}>🎯 Your Goals</Text><TouchableOpacity onPress={() => navigation?.navigate('AllGoals')}><Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text></TouchableOpacity></View>
          {activeGoals.length > 0 ? activeGoals.map((goal) => <GoalCard key={goal.id} goal={goal} onPress={() => handleGoalPress(goal)} theme={theme} />) : <EmptyState onAddGoal={() => navigation?.navigate('AddTab')} onRandomGoal={handleRandomGoal} theme={theme} />}
        </View>
        <View style={styles.section}>
          <View style={[styles.statsRow, { backgroundColor: theme.card }]}>
            <View style={styles.statBox}><Text style={styles.statEmoji}>🎯</Text><Text style={[styles.statValue, { color: theme.text }]}>{goals.length}</Text><Text style={[styles.statLabel, { color: theme.textMuted }]}>Active</Text></View>
            <View style={styles.statBox}><Text style={styles.statEmoji}>✅</Text><Text style={[styles.statValue, { color: theme.text }]}>{profile?.totalGoalsCompleted || 0}</Text><Text style={[styles.statLabel, { color: theme.textMuted }]}>Done</Text></View>
            <View style={styles.statBox}><Text style={styles.statEmoji}>🔥</Text><Text style={[styles.statValue, { color: theme.text }]}>{streak.currentStreak}</Text><Text style={[styles.statLabel, { color: theme.textMuted }]}>Streak</Text></View>
            <View style={styles.statBox}><Text style={styles.statEmoji}>⭐</Text><Text style={[styles.statValue, { color: theme.text }]}>{profile?.xp || 0}</Text><Text style={[styles.statLabel, { color: theme.textMuted }]}>XP</Text></View>
          </View>
        </View>
        {/* Show banner only for non-premium users */}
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
      <AchievementPopup achievement={newAchievement} onClose={() => setNewAchievement(null)} theme={theme} />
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
  container: { flex: 1 },
  scrollView: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 10 },
  greeting: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { fontSize: 16, marginTop: 4 },
  levelBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  levelText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  surpriseHeaderButton: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  surpriseHeaderText: { fontSize: 24 },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  seeAll: { fontSize: 14, fontWeight: '500' },
  quoteCard: { borderRadius: 20, padding: 24, marginBottom: 8 },
  quoteIcon: { fontSize: 24, marginBottom: 8 },
  quoteText: { fontSize: 18, color: '#FFFFFF', fontStyle: 'italic', lineHeight: 28, marginBottom: 12 },
  quoteAuthor: { fontSize: 14, color: 'rgba(255, 255, 255, 0.8)' },
  streakCard: { borderRadius: 20, padding: 20 },
  streakHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  streakInfo: { flexDirection: 'row', alignItems: 'center' },
  streakEmoji: { fontSize: 40, marginRight: 12 },
  streakNumber: { fontSize: 36, fontWeight: 'bold' },
  streakLabel: { fontSize: 14 },
  streakStats: { flexDirection: 'row', gap: 16 },
  streakStat: { alignItems: 'center' },
  streakStatValue: { fontSize: 18, fontWeight: 'bold' },
  streakStatLabel: { fontSize: 12 },
  checkInButton: { borderRadius: 16, overflow: 'hidden' },
  checkInGradient: { paddingVertical: 16, alignItems: 'center' },
  checkInText: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF' },
  goalCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  categoryBadge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  categoryEmoji: { fontSize: 20 },
  priorityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  priorityText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  goalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  goalDesc: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  goalFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  delayBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  delayText: { fontSize: 12 },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBar: { width: 60, height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 3 },
  progressText: { fontSize: 12, fontWeight: '500' },
  emptyState: { borderRadius: 20, padding: 32, alignItems: 'center' },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  emptyText: { fontSize: 14, textAlign: 'center', marginBottom: 20 },
  emptyButton: { borderRadius: 12, overflow: 'hidden' },
  emptyButtonGradient: { paddingHorizontal: 24, paddingVertical: 14 },
  emptyButtonText: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF' },
  randomButton: { marginTop: 12, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12 },
  randomButtonText: { fontSize: 16, fontWeight: '600', color: '#FF6B35' },
  statsRow: { flexDirection: 'row', borderRadius: 16, padding: 16, justifyContent: 'space-around' },
  statBox: { alignItems: 'center' },
  statEmoji: { fontSize: 24, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { fontSize: 12 },
  bottomPadding: { height: 100 },
  achievementOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  achievementPopup: { borderRadius: 24, padding: 32, alignItems: 'center', margin: 24, borderWidth: 2 },
  achievementPopupEmoji: { fontSize: 80, marginBottom: 16 },
  achievementPopupTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  achievementPopupName: { fontSize: 24, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  achievementPopupDesc: { fontSize: 14, textAlign: 'center', marginBottom: 24 },
  achievementPopupButton: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  achievementPopupButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  // Random Goal Preview Modal Styles
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  previewModal: { width: '100%', maxWidth: 360, borderRadius: 24, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8 },
  closeButton: { position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  closeButtonText: { fontSize: 18, fontWeight: '600' },
  previewEmoji: { fontSize: 56, marginBottom: 12 },
  previewTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  previewPriorityBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, marginBottom: 12 },
  previewPriorityText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  previewDescription: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 16 },
  previewSubtasksContainer: { width: '100%', padding: 16, borderRadius: 12, marginBottom: 20 },
  previewSubtasksTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  previewSubtaskItem: { fontSize: 13, lineHeight: 22 },
  previewMoreSubtasks: { fontSize: 12, fontStyle: 'italic', marginTop: 4 },
  previewButtons: { flexDirection: 'row', gap: 12, width: '100%' },
  retryButton: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  retryButtonText: { fontSize: 15, fontWeight: '600' },
  approveButton: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  approveButtonGradient: { paddingVertical: 14, alignItems: 'center' },
  approveButtonText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  adWrapper: { alignItems: 'center', marginTop: 12, marginBottom: 8 },
});

export default HomeScreen;
