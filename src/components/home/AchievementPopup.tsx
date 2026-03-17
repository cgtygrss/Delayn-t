import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
    FadeInUp,
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    interpolate,
} from 'react-native-reanimated';
import { Achievement } from '../../services/storage';

interface AchievementPopupProps {
    achievement: Achievement | null;
    onClose: () => void;
    theme: any;
}

export const AchievementPopup = React.memo(({ achievement, onClose, theme }: AchievementPopupProps) => {
    const bounceAnim = useSharedValue(0);
    const sparkleAnim = useSharedValue(0);

    useEffect(() => {
        if (achievement) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            bounceAnim.value = withSpring(1, { damping: 8, stiffness: 100 });
            sparkleAnim.value = withTiming(1, { duration: 600 }, () => {
                sparkleAnim.value = withTiming(0.8, { duration: 400 });
            });
        }
    }, [achievement]);

    const bounceStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(bounceAnim.value, [0, 0.5, 1], [0.5, 1.1, 1]) }],
    }));

    const sparkleStyle = useAnimatedStyle(() => ({
        opacity: sparkleAnim.value,
        transform: [{ scale: interpolate(sparkleAnim.value, [0, 1], [0.8, 1.1]) }],
    }));

    if (!achievement) return null;

    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
                <Animated.View
                    entering={FadeInUp.springify()}
                    style={[styles.achievementPopup, { backgroundColor: theme.card }]}
                >
                    <Animated.View style={[styles.sparkleContainer, sparkleStyle]}>
                        <Text style={styles.sparkle}>✨</Text>
                    </Animated.View>

                    <Animated.View style={[styles.achievementIconContainer, bounceStyle]}>
                        <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
                    </Animated.View>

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
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            onClose();
                        }}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.achievementButtonText}>Wonderful!</Text>
                    </TouchableOpacity>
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
    achievementPopup: {
        width: '100%',
        borderRadius: 32,
        padding: 32,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    sparkleContainer: {
        position: 'absolute',
        top: 20,
        right: 20,
    },
    sparkle: {
        fontSize: 24,
    },
    achievementIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(244, 123, 100, 0.05)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    achievementEmoji: {
        fontSize: 50,
    },
    achievementTitle: {
        fontSize: 14,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: 8,
    },
    achievementName: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 12,
        textAlign: 'center',
    },
    achievementDesc: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
    },
    achievementButton: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    achievementButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
});

export default AchievementPopup;
