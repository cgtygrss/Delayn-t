/**
 * Delayn't - Goal Detail Screen
 * Fully themed for dark/light mode
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { StorageService, Goal, Achievement, calculateDaysDelayed } from '../services/storage';

const getCategoryEmoji = (cat: string) => {
  const map: Record<string, string> = { health: '💪', education: '📚', creativity: '🎨', career: '💼', finance: '💰', relationships: '❤️', travel: '✈️', personal: '🌟' };
  return map[cat] || '🎯';
};

const getCategoryName = (cat: string) => {
  const map: Record<string, string> = { health: 'Health & Fitness', education: 'Education', creativity: 'Creativity', career: 'Career', finance: 'Finance', relationships: 'Relationships', travel: 'Travel', personal: 'Personal' };
  return map[cat] || 'Personal';
};

const getPriorityColor = (p: string) => {
  const map: Record<string, string> = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };
  return map[p] || '#6B7280';
};

const getPriorityEmoji = (p: string) => {
  const map: Record<string, string> = { high: '🔥', medium: '⚡', low: '🌱' };
  return map[p] || '📌';
};

const getMilestones = (progress: number) => [
  { percent: 25, label: 'Getting Started', achieved: progress >= 25 },
  { percent: 50, label: 'Halfway There', achieved: progress >= 50 },
  { percent: 75, label: 'Almost Done', achieved: progress >= 75 },
  { percent: 100, label: 'Goal Complete!', achieved: progress >= 100 },
];

// Completion Celebration Popup
const CompletionPopup = ({ visible, onClose, achievement, theme }: { visible: boolean; onClose: () => void; achievement: Achievement | null; theme: ThemeColors }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.celebrationOverlay}>
      <View style={[styles.celebrationPopup, { backgroundColor: theme.card, borderColor: '#10B981' }]}>
        <Text style={styles.celebrationEmoji}>🎉</Text>
        <Text style={[styles.celebrationTitle, { color: theme.text }]}>Goal Completed!</Text>
        <Text style={[styles.celebrationSubtitle, { color: theme.textSecondary }]}>
          Amazing work! You've earned +50 XP
        </Text>
        {achievement && (
          <View style={[styles.achievementBanner, { backgroundColor: theme.surfaceLight }]}>
            <Text style={styles.achievementBannerEmoji}>{achievement.emoji}</Text>
            <View>
              <Text style={[styles.achievementBannerTitle, { color: theme.primary }]}>New Achievement!</Text>
              <Text style={[styles.achievementBannerName, { color: theme.text }]}>{achievement.title}</Text>
            </View>
          </View>
        )}
        <TouchableOpacity style={styles.celebrationButton} onPress={onClose}>
          <LinearGradient colors={['#10B981', '#059669']} style={styles.celebrationButtonGradient}>
            <Text style={styles.celebrationButtonText}>Continue</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const GoalDetailScreen = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const now = new Date().toISOString();
  const initialGoal: Goal = route?.params?.goal || {
    id: '1', title: 'Sample Goal', description: 'This is a sample goal description.',
    category: 'personal', lastProgressUpdate: now, priority: 'medium', progress: 30, isCompleted: false, createdAt: now, milestones: [],
  };

  const [goal, setGoal] = useState<Goal>(initialGoal);
  const [progress, setProgress] = useState(initialGoal.progress);
  const [daysDelayed, setDaysDelayed] = useState(calculateDaysDelayed(initialGoal.lastProgressUpdate));
  const [subtasks, setSubtasks] = useState(initialGoal.milestones || []);
  const [showCompletion, setShowCompletion] = useState(false);
  const [completionAchievement, setCompletionAchievement] = useState<Achievement | null>(null);
  const milestones = getMilestones(progress);

  const handleProgressUpdate = async (increment: number) => {
    const newProgress = Math.min(100, Math.max(0, progress + increment));
    setProgress(newProgress);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Only reset lastProgressUpdate when making positive progress (+10%)
    const newLastProgressUpdate = increment > 0 ? new Date().toISOString() : goal.lastProgressUpdate;
    
    // Update displayed days delayed
    if (increment > 0) {
      setDaysDelayed(0); // Reset to 0 when progress is made
    }
    
    if (newProgress === 100) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Use completeGoal to properly award XP and check achievements
      const achievement = await StorageService.completeGoal(goal.id);
      const updatedGoal = { ...goal, progress: 100, isCompleted: true, lastProgressUpdate: newLastProgressUpdate };
      setGoal(updatedGoal);
      
      // Show celebration popup
      setCompletionAchievement(achievement);
      setShowCompletion(true);
    } else {
      const updatedGoal = { ...goal, progress: newProgress, isCompleted: false, lastProgressUpdate: newLastProgressUpdate };
      setGoal(updatedGoal);
      await StorageService.updateGoal(updatedGoal);
    }
  };

  const handleToggleSubtask = async (subtaskId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updatedSubtasks = subtasks.map(s => 
      s.id === subtaskId 
        ? { ...s, isCompleted: !s.isCompleted, completedAt: !s.isCompleted ? new Date().toISOString() : undefined }
        : s
    );
    setSubtasks(updatedSubtasks);
    
    const updatedGoal = { ...goal, milestones: updatedSubtasks };
    setGoal(updatedGoal);
    await StorageService.updateGoal(updatedGoal);
  };

  const handleMarkComplete = () => {
    Alert.alert('Complete Goal?', 'Are you ready to mark this goal as complete?', [
      { text: 'Not Yet', style: 'cancel' },
      { text: 'Yes, Complete!', onPress: async () => {
        setProgress(100);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        // Use completeGoal to properly award XP and check achievements
        const achievement = await StorageService.completeGoal(goal.id);
        const updatedGoal = { ...goal, progress: 100, isCompleted: true };
        setGoal(updatedGoal);
        
        // Show celebration popup
        setCompletionAchievement(achievement);
        setShowCompletion(true);
      }}
    ]);
  };

  const handleCompletionClose = () => {
    setShowCompletion(false);
    setCompletionAchievement(null);
  };

  const handleDelete = () => {
    Alert.alert('Delete Goal?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await StorageService.deleteGoal(goal.id);
        navigation?.goBack();
      }}
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <LinearGradient colors={[getPriorityColor(goal.priority), '#FF6B35', '#FFC233']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButton}>
                <Text style={styles.backButtonText}>←</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuButton} onPress={handleDelete}>
                <Text style={styles.menuButtonText}>🗑️</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.heroSection}>
              <View style={styles.categoryBadgeLarge}>
                <Text style={styles.categoryEmojiLarge}>{getCategoryEmoji(goal.category)}</Text>
              </View>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <View style={styles.priorityRow}>
                <Text style={styles.priorityEmoji}>{getPriorityEmoji(goal.priority)}</Text>
                <Text style={styles.priorityLabel}>{goal.priority.toUpperCase()} PRIORITY</Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.delayCard, { backgroundColor: isDark ? theme.card : '#FEF2F2', borderColor: isDark ? theme.border : '#FECACA' }]}>
          <Text style={styles.delayEmoji}>⏰</Text>
          <View style={styles.delayContent}>
            <Text style={[styles.delayTitle, { color: isDark ? theme.textSecondary : '#991B1B' }]}>
              {daysDelayed === 0 ? 'No delay - Great job!' : `You've delayed this for`}
            </Text>
            <Text style={[styles.delayNumber, { color: daysDelayed === 0 ? theme.success : theme.error }]}>
              {daysDelayed === 0 ? '🎉' : `${daysDelayed} days`}
            </Text>
            <Text style={[styles.delaySubtext, { color: isDark ? theme.textMuted : '#B91C1C' }]}>
              {daysDelayed === 0 ? 'Keep up the momentum!' : `That's ${Math.round(daysDelayed / 30)} months of waiting!`}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>📝 About This Goal</Text>
          <View style={[styles.descriptionCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.descriptionText, { color: theme.textSecondary }]}>{goal.description}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>📊 Your Progress</Text>
          <View style={[styles.progressCard, { backgroundColor: theme.card }]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressPercent, { color: theme.primary }]}>{progress}%</Text>
              <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>Complete</Text>
            </View>
            <View style={[styles.progressBarLarge, { backgroundColor: theme.surfaceLight }]}>
              <View style={[styles.progressFillLarge, { width: `${progress}%` }]} />
            </View>
            <View style={styles.progressButtons}>
              <TouchableOpacity style={[styles.progressBtn, styles.progressBtnPrimary]} onPress={() => handleProgressUpdate(10)}>
                <Text style={[styles.progressBtnText, styles.progressBtnTextPrimary]}>+ 10%</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {subtasks.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>📋 Subtasks ({subtasks.filter(s => s.isCompleted).length}/{subtasks.length})</Text>
            <View style={[styles.subtasksCard, { backgroundColor: theme.card }]}>
              {subtasks.map((subtask) => (
                <TouchableOpacity 
                  key={subtask.id} 
                  style={styles.subtaskItem}
                  onPress={() => handleToggleSubtask(subtask.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.subtaskCheckbox, { borderColor: theme.border }, subtask.isCompleted && styles.subtaskCheckboxChecked]}>
                    {subtask.isCompleted && <Text style={styles.subtaskCheckmark}>✓</Text>}
                  </View>
                  <Text style={[styles.subtaskText, { color: theme.text }, subtask.isCompleted && styles.subtaskTextCompleted]}>
                    {subtask.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🏆 Milestones</Text>
          <View style={[styles.milestonesCard, { backgroundColor: theme.card }]}>
            {milestones.map((milestone, index) => (
              <View key={index} style={styles.milestoneItem}>
                <View style={[styles.milestoneIcon, { backgroundColor: theme.surfaceLight }, milestone.achieved && styles.milestoneIconAchieved]}>
                  <Text style={[styles.milestoneEmoji, { color: theme.textSecondary }]}>{milestone.achieved ? '✓' : milestone.percent + '%'}</Text>
                </View>
                <Text style={[styles.milestoneLabel, { color: theme.textSecondary }, milestone.achieved && styles.milestoneLabelAchieved]}>{milestone.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>ℹ️ Details</Text>
          <View style={[styles.detailsCard, { backgroundColor: theme.card }]}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Category</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>{getCategoryEmoji(goal.category)} {getCategoryName(goal.category)}</Text>
            </View>
            <View style={[styles.detailDivider, { backgroundColor: theme.border }]} />
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Priority</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>{getPriorityEmoji(goal.priority)} {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}</Text>
            </View>
            <View style={[styles.detailDivider, { backgroundColor: theme.border }]} />
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Status</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>{progress === 100 ? '✅ Complete' : '🔄 In Progress'}</Text>
            </View>
          </View>
        </View>

        <LinearGradient colors={['#10B981', '#059669']} style={styles.motivationCard}>
          <Text style={styles.motivationEmoji}>☀️</Text>
          <Text style={styles.motivationTitle}>You've Got This!</Text>
          <Text style={styles.motivationText}>Every step forward is progress. Don't compare yourself to others - just be better than yesterday.</Text>
        </LinearGradient>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.completeButton} onPress={handleMarkComplete} activeOpacity={0.9}>
            <LinearGradient colors={['#FF6B35', '#FF4D7D']} style={styles.completeButtonGradient}>
              <Text style={styles.completeButtonText}>🎉 Mark as Complete</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      {/* Completion Celebration Popup */}
      <CompletionPopup 
        visible={showCompletion} 
        onClose={handleCompletionClose} 
        achievement={completionAchievement} 
        theme={theme} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerContent: { paddingHorizontal: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  backButtonText: { fontSize: 24, color: '#FFF', fontWeight: '600' },
  menuButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  menuButtonText: { fontSize: 20, color: '#FFF' },
  heroSection: { alignItems: 'center', paddingTop: 20, paddingBottom: 10 },
  categoryBadgeLarge: { width: 80, height: 80, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  categoryEmojiLarge: { fontSize: 40 },
  goalTitle: { fontSize: 26, fontWeight: '800', color: '#FFF', textAlign: 'center', marginBottom: 12, paddingHorizontal: 20 },
  priorityRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  priorityEmoji: { fontSize: 16, marginRight: 6 },
  priorityLabel: { fontSize: 12, fontWeight: '700', color: '#FFF', letterSpacing: 1 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  delayCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 16, marginBottom: 24, borderWidth: 1 },
  delayEmoji: { fontSize: 40, marginRight: 16 },
  delayContent: { flex: 1 },
  delayTitle: { fontSize: 14, fontWeight: '500' },
  delayNumber: { fontSize: 32, fontWeight: '800', marginVertical: 4 },
  delaySubtext: { fontSize: 13 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  descriptionCard: { padding: 20, borderRadius: 16 },
  descriptionText: { fontSize: 16, lineHeight: 24 },
  progressCard: { padding: 20, borderRadius: 16 },
  progressHeader: { alignItems: 'center', marginBottom: 16 },
  progressPercent: { fontSize: 48, fontWeight: '800' },
  progressLabel: { fontSize: 14, fontWeight: '500' },
  progressBarLarge: { height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 20 },
  progressFillLarge: { height: '100%', backgroundColor: '#FF6B35', borderRadius: 6 },
  progressButtons: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  progressBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginHorizontal: 6 },
  progressBtnPrimary: { backgroundColor: '#FF6B35' },
  progressBtnText: { fontSize: 16, fontWeight: '600' },
  progressBtnTextPrimary: { color: '#FFF' },
  subtasksCard: { padding: 16, borderRadius: 16 },
  subtaskItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: 'rgba(128,128,128,0.2)' },
  subtaskCheckbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  subtaskCheckboxChecked: { backgroundColor: '#10B981', borderColor: '#10B981' },
  subtaskCheckmark: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  subtaskText: { fontSize: 15, flex: 1, fontWeight: '500' },
  subtaskTextCompleted: { textDecorationLine: 'line-through', opacity: 0.6 },
  milestonesCard: { padding: 20, borderRadius: 16 },
  milestoneItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  milestoneIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  milestoneIconAchieved: { backgroundColor: '#D1FAE5' },
  milestoneEmoji: { fontSize: 16, fontWeight: '600' },
  milestoneLabel: { fontSize: 16, fontWeight: '500' },
  milestoneLabelAchieved: { color: '#059669', fontWeight: '600' },
  detailsCard: { padding: 20, borderRadius: 16 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  detailLabel: { fontSize: 15 },
  detailValue: { fontSize: 15, fontWeight: '600' },
  detailDivider: { height: 1, marginVertical: 12 },
  motivationCard: { padding: 24, borderRadius: 20, alignItems: 'center', marginTop: 8 },
  motivationEmoji: { fontSize: 44 },
  motivationTitle: { fontSize: 22, fontWeight: '800', color: '#FFF', marginTop: 12, marginBottom: 8 },
  motivationText: { fontSize: 14, color: 'rgba(255,255,255,0.9)', textAlign: 'center', lineHeight: 22 },
  actionButtons: { marginTop: 24, marginBottom: 20 },
  completeButton: { borderRadius: 16, overflow: 'hidden' },
  completeButtonGradient: { paddingVertical: 18, alignItems: 'center' },
  completeButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  // Celebration popup styles
  celebrationOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  celebrationPopup: { width: '85%', padding: 32, borderRadius: 24, alignItems: 'center' },
  celebrationEmoji: { fontSize: 72, marginBottom: 16 },
  celebrationTitle: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  celebrationSubtitle: { fontSize: 16, textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  achievementBanner: { width: '100%', padding: 16, borderRadius: 16, alignItems: 'center', marginBottom: 24 },
  achievementBannerEmoji: { fontSize: 32, marginBottom: 8 },
  achievementBannerTitle: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  achievementBannerName: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  celebrationButton: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  celebrationButtonGradient: { paddingVertical: 16, alignItems: 'center' },
  celebrationButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
});

export default GoalDetailScreen;
