/**
 * Delayn't - Goal Card Component
 * 
 * Beautiful cards to display goals that have been delayed
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, BorderRadius, Shadows, Spacing } from '../theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  daysDelayed: number;
  priority: 'high' | 'medium' | 'low';
  progress: number; // 0-100
  createdAt: Date;
  targetDate?: Date;
  isCompleted: boolean;
}

interface GoalCardProps {
  goal: Goal;
  onPress: (goal: Goal) => void;
  onComplete?: (goal: Goal) => void;
  variant?: 'default' | 'compact' | 'featured';
}

const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    health: 'fitness-outline',
    career: 'briefcase-outline',
    education: 'school-outline',
    finance: 'wallet-outline',
    relationships: 'heart-outline',
    personal: 'person-outline',
    travel: 'airplane-outline',
    creativity: 'color-palette-outline',
    default: 'star-outline',
  };
  return icons[category.toLowerCase()] || icons.default;
};

const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'high':
      return Colors.error[500];
    case 'medium':
      return Colors.warning[500];
    case 'low':
      return Colors.success[500];
    default:
      return Colors.neutral[400];
  }
};

export const GoalCard: React.FC<GoalCardProps> = ({
  goal,
  onPress,
  onComplete,
  variant = 'default',
}) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(goal);
  };

  const handleComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete?.(goal);
  };

  if (variant === 'featured') {
    return (
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <LinearGradient
          colors={[Colors.primary[500], Colors.secondary[500]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.featuredCard, Shadows.xl]}
        >
          <View style={styles.featuredHeader}>
            <View style={styles.categoryBadge}>
              <Ionicons 
                name={getCategoryIcon(goal.category) as any} 
                size={16} 
                color="#FFF" 
              />
              <Text style={styles.categoryText}>{goal.category}</Text>
            </View>
            <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(goal.priority) }]} />
          </View>
          
          <Text style={styles.featuredTitle}>{goal.title}</Text>
          <Text style={styles.featuredDescription} numberOfLines={2}>
            {goal.description}
          </Text>
          
          <View style={styles.featuredFooter}>
            <View style={styles.daysDelayedBadge}>
              <Ionicons name="time-outline" size={14} color={Colors.accent[500]} />
              <Text style={styles.daysDelayedText}>
                {goal.daysDelayed} days waiting
              </Text>
            </View>
            
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${goal.progress}%` }
                  ]} 
                />
              </View>
              <Text style={styles.progressText}>{goal.progress}%</Text>
            </View>
          </View>
          
          <Text style={styles.motivationalText}>
            🔥 Time to make it happen!
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'compact') {
    return (
      <TouchableOpacity 
        onPress={handlePress} 
        activeOpacity={0.8}
        style={[styles.compactCard, Shadows.md]}
      >
        <View style={styles.compactLeft}>
          <View style={[styles.compactIcon, { backgroundColor: Colors.primary[100] }]}>
            <Ionicons 
              name={getCategoryIcon(goal.category) as any} 
              size={20} 
              color={Colors.primary[500]} 
            />
          </View>
          <View style={styles.compactContent}>
            <Text style={styles.compactTitle} numberOfLines={1}>{goal.title}</Text>
            <Text style={styles.compactMeta}>
              {goal.daysDelayed}d delayed • {goal.progress}% done
            </Text>
          </View>
        </View>
        
        {!goal.isCompleted && (
          <TouchableOpacity onPress={handleComplete} style={styles.completeButton}>
            <Ionicons name="checkmark-circle-outline" size={28} color={Colors.success[500]} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  }

  // Default card
  return (
    <TouchableOpacity 
      onPress={handlePress} 
      activeOpacity={0.9}
      style={[styles.card, Shadows.lg]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.primary[100] }]}>
            <Ionicons 
              name={getCategoryIcon(goal.category) as any} 
              size={24} 
              color={Colors.primary[500]} 
            />
          </View>
          <View>
            <Text style={styles.category}>{goal.category}</Text>
            <Text style={styles.daysText}>
              {goal.daysDelayed > 0 
                ? `Delayed ${goal.daysDelayed} days` 
                : 'Just added'}
            </Text>
          </View>
        </View>
        <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(goal.priority) }]}>
          <Text style={styles.priorityText}>{goal.priority}</Text>
        </View>
      </View>

      <Text style={styles.title}>{goal.title}</Text>
      <Text style={styles.description} numberOfLines={2}>{goal.description}</Text>

      <View style={styles.cardFooter}>
        <View style={styles.progressSection}>
          <View style={styles.progressBarLarge}>
            <LinearGradient
              colors={[Colors.primary[500], Colors.secondary[500]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFillLarge, { width: `${goal.progress}%` }]}
            />
          </View>
          <Text style={styles.progressLabel}>{goal.progress}% complete</Text>
        </View>

        {!goal.isCompleted && (
          <TouchableOpacity 
            onPress={handleComplete}
            style={styles.actionButton}
          >
            <LinearGradient
              colors={[Colors.success[500], Colors.success[600]]}
              style={styles.actionButtonGradient}
            >
              <Ionicons name="checkmark" size={20} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Featured Card
  featuredCard: {
    width: CARD_WIDTH,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginVertical: Spacing.sm,
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  categoryText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: Spacing.xs,
  },
  featuredDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  daysDelayedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  daysDelayedText: {
    color: Colors.accent[500],
    fontSize: 12,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    width: 80,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 3,
  },
  progressText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  motivationalText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: Spacing.sm,
  },

  // Compact Card
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background.card,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    marginVertical: Spacing.xs,
  },
  compactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  compactIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  compactContent: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  compactMeta: {
    fontSize: 12,
    color: Colors.text.tertiary,
  },
  completeButton: {
    padding: Spacing.xs,
  },

  // Default Card
  card: {
    backgroundColor: Colors.background.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginVertical: Spacing.sm,
    width: CARD_WIDTH,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.base,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary[500],
    textTransform: 'capitalize',
  },
  daysText: {
    fontSize: 12,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  priorityIndicator: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: Spacing.base,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressSection: {
    flex: 1,
    marginRight: Spacing.base,
  },
  progressBarLarge: {
    height: 8,
    backgroundColor: Colors.neutral[200],
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  progressFillLarge: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 12,
    color: Colors.text.tertiary,
  },
  actionButton: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.full,
  },
});

export default GoalCard;
