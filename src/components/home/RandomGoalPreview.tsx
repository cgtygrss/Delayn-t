import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import { RandomGoalTemplate } from '../../data/randomGoals';
import { categoryColors, getPriorityColor } from '../../theme/colors';
import { IconSymbol, getCategoryIcon } from '../index';

interface RandomGoalPreviewProps {
    visible: boolean;
    goalTemplate: RandomGoalTemplate | null;
    onApprove: () => void;
    onRetry: () => void;
    onClose: () => void;
    theme: any;
    isPopular?: boolean;
    isRetrying?: boolean;
    isDark?: boolean;
}

export const RandomGoalPreview = React.memo(({
    visible,
    goalTemplate,
    onApprove,
    onRetry,
    onClose,
    theme,
    isPopular,
    isRetrying = false,
    isDark = false,
}: RandomGoalPreviewProps) => {
    const thinkingPulse = useSharedValue(1);

    useEffect(() => {
        if (isRetrying) {
            thinkingPulse.value = withRepeat(withTiming(1.06, { duration: 650 }), -1, true);
            return;
        }

        thinkingPulse.value = withTiming(1, { duration: 220 });
    }, [isRetrying, thinkingPulse]);

    const thinkingStyle = useAnimatedStyle(() => ({
        transform: [{ scale: thinkingPulse.value }],
    }));

    if (!goalTemplate) return null;
    const rawCategoryColor = categoryColors[goalTemplate.category as keyof typeof categoryColors] || categoryColors.personal;
    const categoryColor = {
        bg: isDark ? rawCategoryColor.darkBg : rawCategoryColor.bg,
        icon: isDark ? (rawCategoryColor as any).darkIcon || rawCategoryColor.icon : rawCategoryColor.icon,
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
                <Animated.View
                    entering={FadeInUp.springify()}
                    style={[styles.previewModal, { backgroundColor: theme.card }]}
                >
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Close preview"
                    >
                        <Ionicons name="close" size={24} color={theme.textTertiary} />
                    </TouchableOpacity>

                    <View style={[styles.previewIconContainer, { backgroundColor: categoryColor.bg }]}>
                        <IconSymbol name={getCategoryIcon(goalTemplate.category)} size={32} color={categoryColor.icon} />
                    </View>

                    {isRetrying && (
                        <Animated.View
                            style={[
                                styles.thinkingBanner,
                                thinkingStyle,
                                { backgroundColor: theme.surfaceSubtle, borderColor: theme.border },
                            ]}
                        >
                            <Ionicons name="sparkles-outline" size={14} color={theme.primary} />
                            <Text style={[styles.thinkingBannerText, { color: theme.textSecondary }]}>Thinking of another option...</Text>
                        </Animated.View>
                    )}

                    <View style={styles.titleContainer}>
                        <Text style={[styles.previewTitle, { color: theme.text }]}>{goalTemplate.title}</Text>
                        {isPopular && (
                            <View style={styles.popularBadge}>
                                <Ionicons name="flame" size={12} color="#F43F5E" />
                                <Text style={styles.popularText}>HIGH DEMAND</Text>
                            </View>
                        )}
                    </View>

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
                            style={[
                                styles.previewSecondaryButton,
                                { backgroundColor: theme.surfaceSubtle },
                                isRetrying && styles.buttonDisabled,
                            ]}
                            onPress={onRetry}
                            disabled={isRetrying}
                        >
                            {isRetrying ? (
                                <ActivityIndicator size="small" color={theme.textSecondary} />
                            ) : (
                                <Ionicons name="refresh" size={16} color={theme.textSecondary} />
                            )}
                            <Text
                                style={[styles.previewSecondaryButtonText, { color: theme.textSecondary }]}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.82}
                            >
                                {isRetrying ? 'Thinking...' : 'Try Another'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.previewPrimaryButton,
                                { backgroundColor: theme.primary },
                                isRetrying && styles.buttonDisabled,
                            ]}
                            onPress={onApprove}
                            disabled={isRetrying}
                        >
                            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                            <Text style={styles.previewPrimaryButtonText}>Add this</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
});

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    previewModal: {
        width: '100%',
        borderRadius: 32,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 5,
    },
    closeButton: {
        position: 'absolute',
        right: 16,
        top: 16,
        padding: 8,
        zIndex: 1,
    },
    previewIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        alignSelf: 'center',
    },
    thinkingBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 999,
        paddingVertical: 6,
        paddingHorizontal: 12,
        gap: 6,
        marginBottom: 10,
        alignSelf: 'center',
    },
    thinkingBannerText: {
        fontSize: 12,
        fontWeight: '600',
    },
    titleContainer: {
        alignItems: 'center',
        marginBottom: 8,
        gap: 6,
    },
    previewTitle: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
    },
    popularBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F43F5E15',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        gap: 4,
    },
    popularText: {
        color: '#F43F5E',
        fontSize: 10,
        fontWeight: '900',
    },
    previewPriorityBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'center',
        marginBottom: 16,
    },
    previewPriorityText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    previewDescription: {
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    previewSubtasksContainer: {
        borderRadius: 20,
        padding: 16,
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
        marginBottom: 8,
    },
    previewSubtaskItem: {
        fontSize: 14,
    },
    previewMoreSubtasks: {
        fontSize: 13,
        fontWeight: '500',
        marginLeft: 15,
    },
    previewButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    previewPrimaryButton: {
        flex: 1.85,
        flexDirection: 'row',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    previewPrimaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    previewSecondaryButton: {
        flex: 1.15,
        flexDirection: 'row',
        paddingHorizontal: 10,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    previewSecondaryButtonText: {
        fontSize: 14,
        fontWeight: '600',
        flexShrink: 1,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
});

export default RandomGoalPreview;
