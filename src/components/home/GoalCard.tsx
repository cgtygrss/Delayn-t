import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
    FadeInDown,
    useSharedValue,
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import { Goal, calculateDaysDelayed } from '../../services/storage';
import { categoryColors, getPriorityColor } from '../../theme/colors';
import { IconSymbol, getCategoryIcon } from '../index';

interface GoalCardProps {
    goal: Goal;
    onPress: () => void;
    theme: any;
    index: number;
    isPopular?: boolean;
    isDark?: boolean;
}

export const GoalCard = React.memo(({ goal, onPress, theme, index, isPopular, isDark = false }: GoalCardProps) => {
    const daysDelayed = calculateDaysDelayed(goal.lastProgressUpdate);
    const isOnTrack = daysDelayed === 0;
    const rawCategoryColor = categoryColors[goal.category as keyof typeof categoryColors] || categoryColors.personal;
    const categoryColor = {
        bg: isDark ? rawCategoryColor.darkBg : rawCategoryColor.bg,
        icon: isDark ? (rawCategoryColor as any).darkIcon || rawCategoryColor.icon : rawCategoryColor.icon,
    };
    const scale = useSharedValue(1);

    const handlePressIn = () => {
        scale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    // Encouraging status messages
    const getStatusMessage = () => {
        if (goal.progress >= 90) return { text: 'Almost there!', color: theme.success, icon: 'sparkles' };
        if (goal.progress >= 70) return { text: 'Great progress!', color: theme.secondary, icon: 'trending-up' };
        if (goal.progress >= 50) return { text: 'Halfway there', color: theme.accent, icon: 'star' };
        if (daysDelayed > 5) return { text: 'Ready when you are', color: theme.textTertiary, icon: 'time' };
        return null;
    };

    const status = getStatusMessage();

    return (
        <Animated.View
            entering={FadeInDown.delay(300 + index * 60).springify()}
            style={animatedStyle}
        >
            <TouchableOpacity
                style={[styles.goalCard, { backgroundColor: theme.card }]}
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onPress();
                }}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={1}
            >
                <View style={styles.goalContent}>
                    <View style={[styles.goalIconContainer, { backgroundColor: categoryColor.bg }]}>
                        <IconSymbol name={getCategoryIcon(goal.category)} size={20} color={categoryColor.icon} />
                    </View>

                    <View style={styles.goalInfo}>
                        <View style={styles.titleContainer}>
                            <Text style={[styles.goalTitle, { color: theme.text }]} numberOfLines={1}>
                                {goal.title}
                            </Text>
                            {isPopular && (
                                <View style={styles.popularBadge}>
                                    <Ionicons name="flame" size={10} color="#F43F5E" />
                                    <Text style={styles.popularText}>HIGH DEMAND</Text>
                                </View>
                            )}
                        </View>
                        <View style={styles.goalMeta}>
                            {status ? (
                                <View style={[styles.statusBadge, { backgroundColor: `${status.color}15` }]}>
                                    <Ionicons name={status.icon as any} size={12} color={status.color} />
                                    <Text style={[styles.statusText, { color: status.color }]}>
                                        {status.text}
                                    </Text>
                                </View>
                            ) : (
                                <View style={[styles.priorityBadge, { backgroundColor: `${getPriorityColor(goal.priority)}15` }]}>
                                    <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(goal.priority) }]} />
                                    <Text style={[styles.priorityText, { color: getPriorityColor(goal.priority) }]}>
                                        {goal.priority}
                                    </Text>
                                </View>
                            )}
                            {!isOnTrack && daysDelayed <= 5 && (
                                <Text style={[styles.delayText, { color: theme.textTertiary }]}>
                                    {daysDelayed}d ago
                                </Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.progressContainer}>
                        <View style={[
                            styles.progressRing,
                            {
                                borderColor: goal.progress >= 70 ? `${theme.success}40` : `${getPriorityColor(goal.priority)}30`,
                                backgroundColor: goal.progress >= 90 ? `${theme.success}10` : 'transparent'
                            }
                        ]}>
                            <Text style={[
                                styles.progressText,
                                { color: goal.progress >= 70 ? theme.success : theme.text }
                            ]}>
                                {goal.progress}%
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Progress bar with gradient for high progress */}
                <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, { backgroundColor: theme.surfaceSubtle }]}>
                        <View
                            style={[
                                styles.progressFill,
                                {
                                    width: `${goal.progress}%`,
                                    backgroundColor: goal.progress >= 70 ? theme.success : getPriorityColor(goal.priority)
                                }
                            ]}
                        />
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    goalCard: {
        padding: 16,
        borderRadius: 20,
        marginVertical: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 2,
    },
    goalContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    goalIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    goalInfo: {
        flex: 1,
        marginLeft: 14,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    goalTitle: {
        fontSize: 17,
        fontWeight: '700',
        flexShrink: 1,
    },
    popularBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F43F5E15',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        gap: 2,
    },
    popularText: {
        color: '#F43F5E',
        fontSize: 8,
        fontWeight: '900',
    },
    goalMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    priorityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    priorityDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    priorityText: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'capitalize',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '700',
    },
    delayText: {
        fontSize: 12,
        fontWeight: '500',
    },
    progressContainer: {
        marginLeft: 10,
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
        fontSize: 12,
        fontWeight: '800',
    },
    progressBarContainer: {
        marginTop: 14,
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
});

export default GoalCard;
