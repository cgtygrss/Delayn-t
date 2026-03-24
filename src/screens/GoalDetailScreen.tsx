/**
 * Delayn't - Goal Detail Screen (Warm & Encouraging Redesign)
 * 
 * Emotional Design Goals:
 * - Progress feels rewarding, never judgmental about delays
 * - Every small step is celebrated
 * - The interface feels like a supportive coach, not a drill sergeant
 * - Editing and deleting feel safe and reversible
 * 
 * Design Changes:
 * - Softer header without aggressive gradients
 * - Progress updates feel like small victories
 * - Delay information is gentle and encouraging
 * - Completion is celebrated warmly
 */

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  Modal 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import { StorageService, Goal, Achievement, PlanTask, calculateDaysDelayed } from '../services/storage';
import { categoryColors } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

const getCategoryIcon = (cat: string) => {
  const map: Record<string, string> = { 
    health: 'fitness', 
    education: 'book', 
    creativity: 'color-palette', 
    career: 'briefcase', 
    finance: 'wallet', 
    relationships: 'heart', 
    travel: 'airplane', 
    personal: 'sparkles' 
  };
  return map[cat] || 'flag';
};

const getCategoryName = (cat: string) => {
  const map: Record<string, string> = { 
    health: 'Health & Fitness', 
    education: 'Learning', 
    creativity: 'Creative', 
    career: 'Career', 
    finance: 'Finance', 
    relationships: 'Relationships', 
    travel: 'Travel', 
    personal: 'Personal' 
  };
  return map[cat] || 'Personal';
};

const getPriorityColor = (p: string) => {
  const map: Record<string, string> = { 
    high: '#F43F5E', 
    medium: '#F0A53A', 
    low: '#5A9F6C' 
  };
  return map[p] || '#78726C';
};

// Gentle completion celebration
const CompletionPopup = ({
  visible,
  onClose,
  achievement,
  theme,
  isDark = false,
}: {
  visible: boolean;
  onClose: () => void;
  achievement: Achievement | null;
  theme: any;
  isDark?: boolean;
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={[styles.celebrationOverlay, { backgroundColor: theme.overlayStrong }]}>
      <Animated.View 
        entering={FadeInUp.springify()}
        style={[styles.celebrationPopup, { backgroundColor: theme.card }]}
      >
        <View style={[styles.celebrationIconContainer, { backgroundColor: isDark ? 'rgba(94, 174, 130, 0.15)' : '#DCFCEE' }]}>
          <Ionicons name="trophy" size={40} color={theme.success} />
        </View>
        <Text style={[styles.celebrationTitle, { color: theme.text }]}>
          You did it!
        </Text>
        <Text style={[styles.celebrationSubtitle, { color: theme.textSecondary }]}>
          Every journey has an end, and you've reached yours. Well done!
        </Text>
        {achievement && (
          <View style={[styles.achievementBanner, { backgroundColor: theme.surfaceSubtle }]}>
            <Text style={styles.achievementBannerEmoji}>{achievement.emoji}</Text>
            <Text style={[styles.achievementBannerTitle, { color: theme.primary }]}>
              New achievement
            </Text>
            <Text style={[styles.achievementBannerName, { color: theme.text }]}>
              {achievement.title}
            </Text>
          </View>
        )}
        <TouchableOpacity 
          style={[styles.celebrationButton, { backgroundColor: theme.primary }]} 
          onPress={onClose}
        >
          <Text style={styles.celebrationButtonText}>Celebrate!</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  </Modal>
);

const PlanTaskRow = ({ task, theme }: { task: PlanTask; theme: any }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <View>
      <TouchableOpacity
        style={[planStyles.taskRow, { borderColor: theme.border }]}
        onPress={() => setExpanded(v => !v)}
        activeOpacity={0.7}
      >
        <Text style={planStyles.taskEmoji}>{task.emoji || '📋'}</Text>
        <Text style={[planStyles.taskTitle, { color: theme.text }]} numberOfLines={2}>
          {task.title}
        </Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={theme.textSecondary}
        />
      </TouchableOpacity>
      {expanded && (
        <View style={planStyles.taskBody}>
          {task.description ? (
            <Text style={[planStyles.taskDesc, { color: theme.textSecondary }]}>
              {task.description}
            </Text>
          ) : null}
          {task.recommendations && task.recommendations.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <Text style={[planStyles.recsLabel, { color: theme.text }]}>Top Picks</Text>
              {task.recommendations.map((rec, i) => (
                <View key={i} style={[planStyles.recCard, { backgroundColor: theme.surfaceSubtle }]}>
                  <View style={planStyles.recHeader}>
                    {rec.emoji ? <Text style={planStyles.recEmoji}>{rec.emoji}</Text> : null}
                    <Text style={[planStyles.recName, { color: theme.text }]} numberOfLines={1}>
                      {rec.name}
                    </Text>
                    {rec.meta ? (
                      <View style={[planStyles.recMetaBadge, { backgroundColor: theme.primary + '22' }]}>
                        <Text style={[planStyles.recMeta, { color: theme.primary }]}>{rec.meta}</Text>
                      </View>
                    ) : null}
                  </View>
                  {rec.description ? (
                    <Text style={[planStyles.recDesc, { color: theme.textSecondary }]}>
                      {rec.description}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
          )}
          {task.tips && task.tips.length > 0 && (
            <View style={{ marginTop: 8 }}>
              {task.tips.map((tip, i) => (
                <View key={i} style={planStyles.tipRow}>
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
};

const GoalDetailScreen = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const now = new Date().toISOString();
  const initialGoal: Goal = route?.params?.goal || {
    id: '1', 
    title: 'Sample Goal', 
    description: 'This is a sample goal description.',
    category: 'personal', 
    lastProgressUpdate: now, 
    priority: 'medium', 
    progress: 30, 
    isCompleted: false, 
    createdAt: now, 
    milestones: [],
  };

  const [goal, setGoal] = useState<Goal>(initialGoal);
  const [progress, setProgress] = useState(initialGoal.progress);
  const [daysDelayed, setDaysDelayed] = useState(calculateDaysDelayed(initialGoal.lastProgressUpdate));
  const [subtasks, setSubtasks] = useState(initialGoal.milestones || []);
  const [showCompletion, setShowCompletion] = useState(false);
  const [completionAchievement, setCompletionAchievement] = useState<Achievement | null>(null);

  const rawCategoryColor = categoryColors[goal.category as keyof typeof categoryColors] || categoryColors.personal;
  const categoryColor = {
    bg: isDark ? rawCategoryColor.darkBg : rawCategoryColor.bg,
    icon: isDark ? (rawCategoryColor as any).darkIcon || rawCategoryColor.icon : rawCategoryColor.icon,
  };

  const handleProgressUpdate = async (increment: number) => {
    const newProgress = Math.min(100, Math.max(0, progress + increment));
    setProgress(newProgress);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    const newLastProgressUpdate = increment > 0 ? new Date().toISOString() : goal.lastProgressUpdate;
    
    if (increment > 0) {
      setDaysDelayed(0);
    }
    
    if (newProgress === 100) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const achievement = await StorageService.completeGoal(goal.id);
      const updatedGoal = { 
        ...goal, 
        progress: 100, 
        isCompleted: true, 
        lastProgressUpdate: newLastProgressUpdate 
      };
      setGoal(updatedGoal);
      setCompletionAchievement(achievement);
      setShowCompletion(true);
    } else {
      const updatedGoal = { 
        ...goal, 
        progress: newProgress, 
        isCompleted: false, 
        lastProgressUpdate: newLastProgressUpdate 
      };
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

    // Calculate progress from milestones
    const completed = updatedSubtasks.filter(s => s.isCompleted).length;
    const total = updatedSubtasks.length;
    const newProgress = total > 0 ? Math.round((completed / total) * 100) : progress;
    setProgress(newProgress);

    if (newProgress > 0) {
      setDaysDelayed(0);
    }

    if (newProgress === 100 && progress < 100) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const achievement = await StorageService.completeGoal(goal.id);
      const updatedGoal = { 
        ...goal, 
        milestones: updatedSubtasks, 
        progress: 100, 
        isCompleted: true, 
        lastProgressUpdate: new Date().toISOString() 
      };
      setGoal(updatedGoal);
      setCompletionAchievement(achievement);
      setShowCompletion(true);
    } else {
      const updatedGoal = { 
        ...goal, 
        milestones: updatedSubtasks, 
        progress: newProgress, 
        isCompleted: false, 
        lastProgressUpdate: newProgress > progress ? new Date().toISOString() : goal.lastProgressUpdate 
      };
      setGoal(updatedGoal);
      await StorageService.updateGoal(updatedGoal);
    }
  };

  const handleMarkComplete = () => {
    Alert.alert(
      'Mark as complete?', 
      'You\'ve reached your goal. Ready to celebrate?',
      [
        { text: 'Not yet', style: 'cancel' },
        { 
          text: 'Yes, complete!', 
          onPress: async () => {
            setProgress(100);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            const achievement = await StorageService.completeGoal(goal.id);
            const updatedGoal = { ...goal, progress: 100, isCompleted: true };
            setGoal(updatedGoal);
            setCompletionAchievement(achievement);
            setShowCompletion(true);
          }
        }
      ]
    );
  };

  const handleCompletionClose = () => {
    setShowCompletion(false);
    setCompletionAchievement(null);
    navigation?.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      'Remove this goal?', 
      'This will delete the goal and all its progress. This can\'t be undone.',
      [
        { text: 'Keep it', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive', 
          onPress: async () => {
            await StorageService.deleteGoal(goal.id);
            navigation?.goBack();
          }
        }
      ]
    );
  };

  const isOnTrack = daysDelayed === 0;
  const completedSubtasks = subtasks.filter(s => s.isCompleted).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Gentle Header */}
      <View style={[styles.header, { backgroundColor: isDark ? theme.surface : categoryColor.bg }]}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <TouchableOpacity
                onPress={() => navigation?.goBack()}
                style={[styles.headerButton, { backgroundColor: isDark ? theme.surfaceSubtle : 'rgba(255,255,255,0.5)' }]}
              >
                <Ionicons name="chevron-back" size={24} color={categoryColor.icon} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.headerButton, { backgroundColor: isDark ? theme.surfaceSubtle : 'rgba(255,255,255,0.5)' }]}
                onPress={handleDelete}
              >
                <Ionicons name="trash-outline" size={20} color={theme.error} />
              </TouchableOpacity>
            </View>

            <View style={styles.heroSection}>
              <View style={[styles.categoryIconContainer, { backgroundColor: isDark ? theme.surfaceSubtle : 'rgba(255,255,255,0.5)' }]}>
                <Ionicons
                  name={getCategoryIcon(goal.category) as any}
                  size={32}
                  color={categoryColor.icon}
                />
              </View>
              <Text style={[styles.goalTitle, { color: isDark ? theme.text : categoryColor.icon }]}>
                {goal.title}
              </Text>
              <View style={[styles.priorityBadge, { backgroundColor: isDark ? theme.surfaceSubtle : 'rgba(255,255,255,0.5)' }]}>
                <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(goal.priority) }]} />
                <Text style={[styles.priorityLabel, { color: isDark ? theme.textSecondary : categoryColor.icon }]}>
                  {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}
                </Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Gentle Status Card */}
        <View style={[styles.statusCard, { backgroundColor: theme.card }]}>
          <View style={styles.statusIconContainer}>
            <Ionicons 
              name={isOnTrack ? "sunny" : "time"} 
              size={24} 
              color={isOnTrack ? theme.success : theme.textTertiary} 
            />
          </View>
          <View style={styles.statusContent}>
            <Text style={[styles.statusTitle, { color: theme.textSecondary }]}>
              {isOnTrack ? 'On track' : 'Last update'}
            </Text>
            <Text style={[styles.statusValue, { color: isOnTrack ? theme.success : theme.text }]}>
              {isOnTrack ? 'Keep going!' : `${daysDelayed} days ago`}
            </Text>
            <Text style={[styles.statusHint, { color: theme.textTertiary }]}>
              {isOnTrack 
                ? 'You\'re doing great!' 
                : 'No pressure. Update when you\'re ready.'}
            </Text>
          </View>
        </View>

        {/* Description */}
        {goal.description && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              About this goal
            </Text>
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.descriptionText, { color: theme.textSecondary }]}>
                {goal.description}
              </Text>
            </View>
          </View>
        )}

        {/* AI Plan Section */}
        {goal.aiPlan && goal.aiPlan.tasks.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Your Plan
            </Text>
            <View style={[styles.card, { backgroundColor: theme.card, padding: 0, overflow: 'hidden' }]}>
              {(goal.aiPlan.estimatedBudget || goal.aiPlan.bestTimeToGo) && (
                <View style={[planStyles.metaRow, { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
                  {goal.aiPlan.estimatedBudget ? (
                    <View style={[planStyles.metaBadge, { backgroundColor: theme.surfaceSubtle }]}>
                      <Text style={planStyles.metaBadgeEmoji}>💰</Text>
                      <Text style={[planStyles.metaBadgeText, { color: theme.text }]}>
                        {goal.aiPlan.estimatedBudget}
                      </Text>
                    </View>
                  ) : null}
                  {goal.aiPlan.bestTimeToGo ? (
                    <View style={[planStyles.metaBadge, { backgroundColor: theme.surfaceSubtle }]}>
                      <Text style={planStyles.metaBadgeEmoji}>📅</Text>
                      <Text style={[planStyles.metaBadgeText, { color: theme.text }]}>
                        {goal.aiPlan.bestTimeToGo}
                      </Text>
                    </View>
                  ) : null}
                </View>
              )}
              {goal.aiPlan.tasks.map((task, idx) => (
                <View key={idx} style={idx < goal.aiPlan!.tasks.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}>
                  <PlanTaskRow task={task} theme={theme} />
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Progress Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Your progress
          </Text>
          <View style={[styles.progressCard, { backgroundColor: theme.card }]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressPercent, { color: theme.primary }]}>
                {progress}%
              </Text>
              <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>
                {subtasks.length > 0
                  ? `${completedSubtasks} of ${subtasks.length} steps done`
                  : 'Complete'}
              </Text>
            </View>
            
            <View style={[styles.progressBarContainer, { backgroundColor: theme.surfaceSubtle }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${progress}%`,
                    backgroundColor: progress === 100 ? theme.success : theme.primary
                  }
                ]} 
              />
            </View>

            {subtasks.length > 0 ? (
              <Text style={[styles.progressHint, { color: theme.textTertiary }]}>
                {progress === 100 
                  ? '🎉 All steps completed!' 
                  : '👇 Complete the steps below to fill your progress'}
              </Text>
            ) : (
              <View style={styles.progressButtons}>
                <TouchableOpacity 
                  style={[styles.progressButton, { backgroundColor: theme.surfaceSubtle }]}
                  onPress={() => handleProgressUpdate(-10)}
                  disabled={progress === 0}
                >
                  <Ionicons name="remove" size={20} color={theme.textSecondary} />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.progressButtonPrimary, 
                    { 
                      backgroundColor: progress === 100 ? theme.success : theme.primary 
                    }
                  ]}
                  onPress={() => handleProgressUpdate(10)}
                  disabled={progress === 100}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.progressButtonPrimaryText}>
                    {progress === 100 ? 'Done!' : 'Add 10%'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Subtasks */}
        {subtasks.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Steps ({completedSubtasks}/{subtasks.length})
            </Text>
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              {subtasks.map((subtask, index) => (
                <TouchableOpacity 
                  key={subtask.id} 
                  style={[
                    styles.subtaskItem,
                    index < subtasks.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
                  ]}
                  onPress={() => handleToggleSubtask(subtask.id)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.subtaskCheckbox, 
                    { 
                      borderColor: subtask.isCompleted ? theme.success : theme.border,
                      backgroundColor: subtask.isCompleted ? theme.success : 'transparent'
                    }
                  ]}>
                    {subtask.isCompleted && (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={[
                    styles.subtaskText, 
                    { 
                      color: subtask.isCompleted ? theme.textTertiary : theme.text,
                      textDecorationLine: subtask.isCompleted ? 'line-through' : 'none'
                    }
                  ]}>
                    {subtask.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Details */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Details
          </Text>
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                Category
              </Text>
              <View style={styles.detailValueContainer}>
                <Ionicons 
                  name={getCategoryIcon(goal.category) as any} 
                  size={16} 
                  color={categoryColor.icon} 
                />
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {getCategoryName(goal.category)}
                </Text>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                Priority
              </Text>
              <View style={styles.detailValueContainer}>
                <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(goal.priority) }]} />
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}
                </Text>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                Status
              </Text>
              <Text style={[
                styles.detailValue, 
                { color: progress === 100 ? theme.success : theme.text }
              ]}>
                {progress === 100 ? 'Complete' : 'In progress'}
              </Text>
            </View>
          </View>
        </View>

        {/* Encouragement Card */}
        <View style={[styles.encouragementCard, { backgroundColor: theme.surfaceSubtle }]}>
          <Ionicons name="heart" size={24} color={theme.primary} />
          <Text style={[styles.encouragementText, { color: theme.textSecondary }]}>
            "Small steps lead to big changes. You're doing better than you think."
          </Text>
        </View>

        {/* Complete Button */}
        {progress < 100 && (
          <TouchableOpacity 
            style={[styles.completeButton, { backgroundColor: theme.primary }]} 
            onPress={handleMarkComplete}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
            <Text style={styles.completeButtonText}>Mark as complete</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
      
      {/* Completion Celebration */}
      <CompletionPopup
        visible={showCompletion}
        onClose={handleCompletionClose}
        achievement={completionAchievement}
        theme={theme}
        isDark={isDark}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1 
  },
  
  // Header
  header: { 
    borderBottomLeftRadius: borderRadius['2xl'], 
    borderBottomRightRadius: borderRadius['2xl'],
  },
  headerContent: { 
    paddingHorizontal: spacing['5'],
    paddingBottom: spacing['6'],
  },
  headerTop: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingTop: spacing['2'],
  },
  headerButton: { 
    width: 40, 
    height: 40, 
    borderRadius: borderRadius.full, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  heroSection: { 
    alignItems: 'center', 
    paddingTop: spacing['6'],
  },
  categoryIconContainer: { 
    width: 72, 
    height: 72, 
    borderRadius: borderRadius.xl, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: spacing['4'],
  },
  goalTitle: { 
    fontSize: 26, 
    fontWeight: '700', 
    textAlign: 'center', 
    marginBottom: spacing['3'], 
    paddingHorizontal: spacing['5'],
  },
  priorityBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: spacing['3'], 
    paddingVertical: spacing['1.5'], 
    borderRadius: borderRadius.full,
    gap: spacing['1.5'],
  },
  priorityDot: { 
    width: 8, 
    height: 8, 
    borderRadius: 4,
  },
  priorityLabel: { 
    fontSize: 13, 
    fontWeight: '600', 
  },
  
  // Scroll Content
  scrollView: { 
    flex: 1 
  },
  scrollContent: { 
    padding: spacing['5'], 
    paddingBottom: spacing['10'] 
  },
  
  // Status Card
  statusCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: spacing['4'], 
    borderRadius: borderRadius.lg, 
    marginBottom: spacing['6'],
    ...shadows.sm,
  },
  statusIconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusContent: { 
    flex: 1,
    marginLeft: spacing['3'],
  },
  statusTitle: { 
    fontSize: 13, 
    fontWeight: '500',
    marginBottom: spacing['0.5'],
  },
  statusValue: { 
    fontSize: 18, 
    fontWeight: '600',
    marginBottom: spacing['0.5'],
  },
  statusHint: { 
    fontSize: 13,
  },
  
  // Sections
  section: { 
    marginBottom: spacing['6'] 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    marginBottom: spacing['3'],
  },
  
  // Cards
  card: { 
    padding: spacing['4'], 
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  descriptionText: { 
    fontSize: 16, 
    lineHeight: 24 
  },
  
  // Progress Card
  progressCard: { 
    padding: spacing['5'], 
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  progressHeader: { 
    alignItems: 'center', 
    marginBottom: spacing['4'] 
  },
  progressPercent: { 
    fontSize: 44, 
    fontWeight: '700' 
  },
  progressLabel: { 
    fontSize: 15, 
    fontWeight: '500',
    marginTop: spacing['1'],
  },
  progressBarContainer: { 
    height: 8, 
    borderRadius: 4, 
    overflow: 'hidden', 
    marginBottom: spacing['5'] 
  },
  progressFill: { 
    height: '100%', 
    borderRadius: 4,
  },
  progressButtons: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    gap: spacing['3'] 
  },
  progressButton: { 
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressButtonPrimary: { 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing['5'],
    height: 48,
    borderRadius: borderRadius.full,
    gap: spacing['2'],
  },
  progressButtonPrimaryText: { 
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  progressHint: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: spacing['2'],
  },
  
  // Subtasks
  subtaskItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: spacing['3'],
  },
  subtaskCheckbox: { 
    width: 24, 
    height: 24, 
    borderRadius: borderRadius.sm, 
    borderWidth: 2, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: spacing['3'],
  },
  subtaskText: { 
    fontSize: 15, 
    flex: 1,
  },
  
  // Details
  detailRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: spacing['3'],
  },
  detailLabel: { 
    fontSize: 15 
  },
  detailValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
  },
  detailValue: { 
    fontSize: 15, 
    fontWeight: '500' 
  },
  divider: { 
    height: 1, 
  },
  
  // Encouragement
  encouragementCard: { 
    padding: spacing['5'], 
    borderRadius: borderRadius.lg, 
    alignItems: 'center',
    marginBottom: spacing['6'],
  },
  encouragementText: { 
    fontSize: 15, 
    textAlign: 'center', 
    lineHeight: 22,
    marginTop: spacing['3'],
    fontStyle: 'italic',
  },
  
  // Complete Button
  completeButton: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['4'],
    borderRadius: borderRadius.lg,
    gap: spacing['2'],
  },
  completeButtonText: { 
    color: '#FFF', 
    fontSize: 17, 
    fontWeight: '600' 
  },
  
  // Celebration Popup
  celebrationOverlay: { 
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center',
    padding: spacing['5'],
  },
  celebrationPopup: { 
    width: '100%',
    maxWidth: 320,
    borderRadius: borderRadius.xl, 
    padding: spacing['6'], 
    alignItems: 'center',
    ...shadows.lg,
  },
  celebrationIconContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['4'],
  },
  celebrationTitle: { 
    fontSize: 24, 
    fontWeight: '700', 
    marginBottom: spacing['2'],
  },
  celebrationSubtitle: { 
    fontSize: 15, 
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing['5'],
  },
  achievementBanner: { 
    width: '100%', 
    padding: spacing['4'], 
    borderRadius: borderRadius.lg, 
    alignItems: 'center', 
    marginBottom: spacing['5'],
  },
  achievementBannerEmoji: { 
    fontSize: 32, 
    marginBottom: spacing['2'],
  },
  achievementBannerTitle: { 
    fontSize: 12, 
    fontWeight: '600', 
    textTransform: 'uppercase', 
    letterSpacing: 1, 
    marginBottom: spacing['1'],
  },
  achievementBannerName: { 
    fontSize: 17, 
    fontWeight: '600', 
    textAlign: 'center' 
  },
  celebrationButton: { 
    paddingVertical: spacing['3.5'],
    paddingHorizontal: spacing['8'],
    borderRadius: borderRadius.base,
  },
  celebrationButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600'
  },
});

const planStyles = StyleSheet.create({
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 12,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  metaBadgeEmoji: { fontSize: 13 },
  metaBadgeText: { fontSize: 13, fontWeight: '500' },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  taskEmoji: { fontSize: 20, width: 28 },
  taskTitle: { flex: 1, fontSize: 15, fontWeight: '600' },
  taskBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  taskDesc: { fontSize: 14, lineHeight: 20 },
  recsLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
    marginBottom: 4,
  },
  recEmoji: { fontSize: 15 },
  recName: { flex: 1, fontSize: 14, fontWeight: '600' },
  recMetaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  recMeta: { fontSize: 12, fontWeight: '600' },
  recDesc: { fontSize: 13, lineHeight: 18 },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  tipBullet: { fontSize: 13 },
  tipText: { flex: 1, fontSize: 13, lineHeight: 18 },
});

export default GoalDetailScreen;
