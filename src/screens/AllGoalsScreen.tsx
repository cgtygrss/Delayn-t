/**
 * Delayn't - All Goals Screen
 * Fully themed for dark/light mode
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { StorageService, Goal, calculateDaysDelayed } from '../services/storage';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'high', label: '🔥 High' },
  { id: 'medium', label: '⚡ Medium' },
  { id: 'low', label: '🌱 Low' },
  { id: 'done', label: '✅ Done' },
];

const getCategoryEmoji = (cat: string) => {
  const map: Record<string, string> = { health: '💪', education: '📚', creativity: '🎨', career: '💼', finance: '💰', relationships: '❤️', travel: '✈️', personal: '🌟' };
  return map[cat] || '🎯';
};

const getPriorityColor = (p: string) => {
  const map: Record<string, string> = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };
  return map[p] || '#6B7280';
};

const GoalCard = ({ goal, onPress, theme }: { goal: Goal; onPress: () => void; theme: ThemeColors }) => {
  const daysDelayed = calculateDaysDelayed(goal.lastProgressUpdate);
  return (
    <TouchableOpacity style={[styles.goalCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.goalHeader}>
        <View style={[styles.categoryBadge, { backgroundColor: theme.surfaceSubtle }]}>
          <Text style={styles.categoryEmoji}>{getCategoryEmoji(goal.category)}</Text>
        </View>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(goal.priority) }]}>
          <Text style={styles.priorityText}>{goal.priority}</Text>
        </View>
      </View>
      <Text style={[styles.goalTitle, { color: theme.text }]}>{goal.title}</Text>
      <Text style={[styles.goalDesc, { color: theme.textSecondary }]} numberOfLines={2}>{goal.description}</Text>
      <View style={styles.goalFooter}>
        <View style={[styles.delayBadge, { backgroundColor: theme.surfaceSubtle }]}>
          <Text style={[styles.delayText, { color: daysDelayed === 0 ? theme.success : theme.warning }]}>
            {daysDelayed === 0 ? '✅ On track!' : `⏰ ${daysDelayed} days`}
          </Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: theme.surfaceSubtle }]}>
            <View style={[styles.progressFill, { width: `${goal.progress}%` }]} />
          </View>
          <Text style={[styles.progressText, { color: theme.textSecondary }]}>{goal.progress}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const AllGoalsScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const { dataVersion } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const loadGoals = async () => {
    const goalsData = await StorageService.getGoals();
    setGoals(goalsData);
  };

  // Reload when screen focuses OR when dataVersion changes (user login/logout)
  useFocusEffect(useCallback(() => { loadGoals(); }, [dataVersion]));

  const onRefresh = async () => { setRefreshing(true); await loadGoals(); setRefreshing(false); };

  const filteredGoals = goals.filter(g => {
    if (activeFilter === 'done') return g.isCompleted;
    if (activeFilter === 'all') return !g.isCompleted;
    return g.priority === activeFilter && !g.isCompleted;
  });

  const handleGoalPress = (goal: Goal) => {
    navigation?.navigate('GoalDetail', { goal });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <LinearGradient colors={['#F47B64', '#E06550', '#F0A53A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <TouchableOpacity style={styles.backButton} onPress={() => navigation?.goBack()} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                <Text style={styles.backButtonText}>‹ Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addButton} onPress={() => navigation?.navigate('AddTab')}>
                <Text style={styles.addButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.headerTitle}>📋 All Goals</Text>
            <Text style={styles.headerSubtitle}>{activeFilter === 'done' ? `${filteredGoals.length} goal${filteredGoals.length !== 1 ? 's' : ''} completed` : `${filteredGoals.length} goal${filteredGoals.length !== 1 ? 's' : ''} waiting for you`}</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={[styles.filtersContainer, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {filters.map(filter => (
            <TouchableOpacity
              key={filter.id}
              style={[styles.filterChip, { backgroundColor: theme.surfaceSubtle }, activeFilter === filter.id && styles.filterChipActive]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text style={[styles.filterText, { color: theme.textSecondary }, activeFilter === filter.id && styles.filterTextActive]}>{filter.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
      >
        {filteredGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{activeFilter === 'done' ? '🏆' : '🎉'}</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>{activeFilter === 'done' ? 'No completed goals yet!' : 'No goals here!'}</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>{activeFilter === 'done' ? 'Complete your first goal to see it here.' : 'All caught up in this category.'}</Text>
            {activeFilter !== 'done' && (
              <TouchableOpacity
                style={[styles.emptyAddButton, { backgroundColor: theme.primary }]}
                onPress={() => navigation?.navigate('AddTab')}
              >
                <Text style={styles.emptyAddButtonText}>+ Add a goal</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredGoals.map(goal => <GoalCard key={goal.id} goal={goal} onPress={() => handleGoalPress(goal)} theme={theme} />)
        )}

        <View style={styles.bottomMotivation}>
          <Text style={styles.bottomEmoji}>💪</Text>
          <Text style={[styles.bottomText, { color: theme.textTertiary }]}>Every goal you complete is a step towards the life you deserve!</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerContent: { paddingHorizontal: 20, paddingTop: 12 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  backButton: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  backButtonText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  addButton: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  addButtonText: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  headerSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.9)' },
  filtersContainer: { paddingVertical: 12, borderBottomWidth: 1 },
  filtersScroll: { paddingHorizontal: 16 },
  filterChip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, marginRight: 10 },
  filterChipActive: { backgroundColor: '#F47B64' },
  filterText: { fontSize: 14, fontWeight: '600' },
  filterTextActive: { color: '#FFF' },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  goalCard: { padding: 16, borderRadius: 16, marginBottom: 12 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  categoryBadge: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  categoryEmoji: { fontSize: 22 },
  priorityBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },
  priorityText: { fontSize: 12, fontWeight: '600', color: '#FFF', textTransform: 'capitalize' },
  goalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  goalDesc: { fontSize: 14, marginBottom: 14, lineHeight: 20 },
  goalFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  delayBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  delayText: { fontSize: 12, fontWeight: '600' },
  progressContainer: { flexDirection: 'row', alignItems: 'center' },
  progressBar: { width: 60, height: 6, borderRadius: 3, marginRight: 8 },
  progressFill: { height: '100%', backgroundColor: '#F47B64', borderRadius: 3 },
  progressText: { fontSize: 12, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginTop: 16 },
  emptyText: { fontSize: 14, marginTop: 8 },
  emptyAddButton: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyAddButtonText: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  bottomMotivation: { alignItems: 'center', paddingVertical: 30, marginTop: 20 },
  bottomEmoji: { fontSize: 40 },
  bottomText: { fontSize: 14, textAlign: 'center', marginTop: 12, paddingHorizontal: 40, lineHeight: 20 },
});

export default AllGoalsScreen;
