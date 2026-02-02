/**
 * Delayn't - Stats Screen
 * Fully themed for dark/light mode
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { StorageService, Achievement } from '../services/storage';
import { useTheme, ThemeColors } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const StatCard = ({ emoji, value, label, color = '#FF6B35', theme }: { emoji: string; value: string | number; label: string; color?: string; theme: ThemeColors }) => (
  <View style={[styles.statCard, { backgroundColor: theme.card, borderLeftColor: color }]}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</Text>
  </View>
);

const ProgressBar = ({ progress, label, color = '#FF6B35', theme }: { progress: number; label: string; color?: string; theme: ThemeColors }) => (
  <View style={styles.progressBarContainer}>
    <View style={styles.progressBarHeader}>
      <Text style={[styles.progressBarLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Text style={[styles.progressBarValue, { color }]}>{progress}%</Text>
    </View>
    <View style={[styles.progressBarTrack, { backgroundColor: theme.surfaceSubtle }]}>
      <View style={[styles.progressBarFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: color }]} />
    </View>
  </View>
);

const AchievementBadge = ({ achievement, theme }: { achievement: Achievement; theme: ThemeColors }) => (
  <View style={[styles.achievementBadge, { backgroundColor: theme.card }, !achievement.unlockedAt && styles.achievementLocked]}>
    <Text style={styles.achievementEmoji}>{achievement.unlockedAt ? achievement.emoji : '🔒'}</Text>
    <Text style={[styles.achievementTitle, { color: theme.text }, !achievement.unlockedAt && { color: theme.textTertiary }]}>{achievement.title}</Text>
  </View>
);

const WeeklyActivity = ({ weeklyCheckIns, theme }: { weeklyCheckIns: boolean[]; theme: ThemeColors }) => {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const today = new Date().getDay();
  
  return (
    <View style={[styles.weeklyContainer, { backgroundColor: theme.card }]}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>📅 This Week</Text>
      <View style={styles.weeklyGrid}>
        {days.map((day, index) => (
          <View key={index} style={styles.weeklyDay}>
            <Text style={[styles.weeklyDayLabel, { color: theme.textSecondary }]}>{day}</Text>
            <View style={[styles.weeklyDot, { backgroundColor: theme.surfaceSubtle }, weeklyCheckIns[index] && styles.weeklyDotActive, index === today && styles.weeklyDotToday]}>
              {weeklyCheckIns[index] && <Text style={styles.weeklyCheck}>✓</Text>}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const StatsScreen = () => {
  const { theme, isDark } = useTheme();
  const [stats, setStats] = useState({
    totalGoals: 0, completedGoals: 0, activeGoals: 0, currentStreak: 0, longestStreak: 0,
    totalCheckIns: 0, level: 1, xp: 0, xpToNextLevel: 100, unlockedAchievements: 0,
    totalAchievements: 14, totalDaysDelayed: 0, avgProgress: 0,
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [weeklyCheckIns, setWeeklyCheckIns] = useState<boolean[]>([false, false, false, false, false, false, false]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    const statsData = await StorageService.getStats();
    setStats(statsData);
    const achievementsData = await StorageService.getAchievements();
    setAchievements(achievementsData);
    const streakData = await StorageService.getStreakData();
    setWeeklyCheckIns(streakData.weeklyCheckIns);
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));
  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const completionRate = stats.totalGoals > 0 ? Math.round((stats.completedGoals / stats.totalGoals) * 100) : 0;
  const xpProgress = Math.round((stats.xp % 100));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}>
        <LinearGradient colors={['#FF6B35', '#FF4D7D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
          <Text style={styles.headerTitle}>📊 Your Stats</Text>
          <Text style={styles.headerSubtitle}>Track your journey to greatness</Text>
          <View style={styles.levelContainer}>
            <View style={styles.levelBadge}><Text style={styles.levelText}>Lv.{stats.level}</Text></View>
            <View style={styles.xpContainer}>
              <View style={styles.xpBar}><View style={[styles.xpFill, { width: `${xpProgress}%` }]} /></View>
              <Text style={styles.xpText}>{stats.xp % 100}/100 XP</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.statsGrid}>
          <StatCard emoji="🎯" value={stats.totalGoals} label="Total Goals" color="#FF6B35" theme={theme} />
          <StatCard emoji="✅" value={stats.completedGoals} label="Completed" color="#10B981" theme={theme} />
          <StatCard emoji="🔥" value={stats.currentStreak} label="Day Streak" color="#F59E0B" theme={theme} />
          <StatCard emoji="🏆" value={stats.longestStreak} label="Best Streak" color="#FFC233" theme={theme} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>📈 Progress</Text>
          <ProgressBar progress={completionRate} label="Goals Completed" color="#10B981" theme={theme} />
          <ProgressBar progress={stats.avgProgress} label="Average Progress" color="#FF6B35" theme={theme} />
          <ProgressBar progress={Math.min((stats.unlockedAchievements / stats.totalAchievements) * 100, 100)} label="Achievements Unlocked" color="#FFC233" theme={theme} />
        </View>

        <View style={styles.section}>
          <WeeklyActivity weeklyCheckIns={weeklyCheckIns} theme={theme} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>⚡ Quick Stats</Text>
          <View style={[styles.quickStats, { backgroundColor: theme.card }]}>
            <View style={[styles.quickStatRow, { borderBottomColor: theme.border }]}>
              <Text style={[styles.quickStatLabel, { color: theme.textSecondary }]}>📅 Total Check-ins</Text>
              <Text style={[styles.quickStatValue, { color: theme.text }]}>{stats.totalCheckIns}</Text>
            </View>
            <View style={[styles.quickStatRow, { borderBottomColor: theme.border }]}>
              <Text style={[styles.quickStatLabel, { color: theme.textSecondary }]}>⏰ Days Delayed (active)</Text>
              <Text style={[styles.quickStatValue, { color: theme.text }]}>{stats.totalDaysDelayed}</Text>
            </View>
            <View style={[styles.quickStatRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.quickStatLabel, { color: theme.textSecondary }]}>🎮 Active Goals</Text>
              <Text style={[styles.quickStatValue, { color: theme.text }]}>{stats.activeGoals}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🏅 Achievements ({stats.unlockedAchievements}/{stats.totalAchievements})</Text>
          <View style={styles.achievementsGrid}>
            {achievements.map((achievement) => <AchievementBadge key={achievement.id} achievement={achievement} theme={theme} />)}
          </View>
        </View>

        <View style={styles.quoteSection}>
          <LinearGradient colors={['#FFC233', '#FF6B35']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quoteCard}>
            <Text style={styles.quoteEmoji}>💪</Text>
            <Text style={styles.quoteText}>"Every day you work on your goals is a day you didn't delay your dreams."</Text>
          </LinearGradient>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  header: { padding: 24, paddingBottom: 32, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  headerSubtitle: { fontSize: 16, color: 'rgba(255, 255, 255, 0.8)', marginBottom: 20 },
  levelContainer: { flexDirection: 'row', alignItems: 'center' },
  levelBadge: { backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 12 },
  levelText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  xpContainer: { flex: 1 },
  xpBar: { height: 8, backgroundColor: 'rgba(255, 255, 255, 0.3)', borderRadius: 4, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: '#FFC233', borderRadius: 4 },
  xpText: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 12, marginTop: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
  statCard: { borderRadius: 16, padding: 16, width: (width - 44) / 2, borderLeftWidth: 4, alignItems: 'center' },
  statEmoji: { fontSize: 28, marginBottom: 8 },
  statValue: { fontSize: 32, fontWeight: 'bold' },
  statLabel: { fontSize: 14, marginTop: 4 },
  section: { padding: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  progressBarContainer: { marginBottom: 16 },
  progressBarHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressBarLabel: { fontSize: 14 },
  progressBarValue: { fontSize: 14, fontWeight: 'bold' },
  progressBarTrack: { height: 12, borderRadius: 6, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 6 },
  weeklyContainer: { borderRadius: 16, padding: 16 },
  weeklyGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  weeklyDay: { alignItems: 'center' },
  weeklyDayLabel: { fontSize: 12, marginBottom: 8 },
  weeklyDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  weeklyDotActive: { backgroundColor: '#10B981' },
  weeklyDotToday: { borderWidth: 2, borderColor: '#FF6B35' },
  weeklyCheck: { color: '#FFFFFF', fontWeight: 'bold' },
  quickStats: { borderRadius: 16, padding: 16 },
  quickStatRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1 },
  quickStatLabel: { fontSize: 14 },
  quickStatValue: { fontSize: 14, fontWeight: 'bold' },
  achievementsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  achievementBadge: { borderRadius: 12, padding: 12, width: (width - 56) / 3, alignItems: 'center' },
  achievementLocked: { opacity: 0.5 },
  achievementEmoji: { fontSize: 28, marginBottom: 4 },
  achievementTitle: { fontSize: 10, textAlign: 'center' },
  quoteSection: { padding: 16 },
  quoteCard: { borderRadius: 20, padding: 24, alignItems: 'center' },
  quoteEmoji: { fontSize: 40, marginBottom: 12 },
  quoteText: { fontSize: 16, color: '#FFFFFF', textAlign: 'center', fontStyle: 'italic', lineHeight: 24 },
  bottomPadding: { height: 100 },
});

export default StatsScreen;
