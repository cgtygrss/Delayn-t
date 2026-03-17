import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
    FadeInDown,
    useSharedValue,
    useAnimatedStyle,
    withTiming,
} from 'react-native-reanimated';

interface EmptyStateProps {
    onAddGoal: () => void;
    onRandomGoal: () => void;
    theme: any;
}

export const EmptyState = React.memo(({ onAddGoal, onRandomGoal, theme }: EmptyStateProps) => {
    const breatheAnim = useSharedValue(1);

    useEffect(() => {
        // Gentle breathing animation - like the app is alive and waiting for you
        const animate = () => {
            breatheAnim.value = withTiming(1.05, { duration: 2000 }, () => {
                breatheAnim.value = withTiming(1, { duration: 2000 });
            });
        };
        animate();
        const interval = setInterval(animate, 4000);
        return () => clearInterval(interval);
    }, []);

    const breatheStyle = useAnimatedStyle(() => ({
        transform: [{ scale: breatheAnim.value }],
    }));

    return (
        <Animated.View entering={FadeInDown.delay(300).springify()}>
            <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
                {/* Gentle floating icon with breathing animation */}
                <Animated.View style={[styles.emptyIconContainer, breatheStyle]}>
                    <Ionicons name="leaf" size={40} color={theme.primary} />
                </Animated.View>

                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    A fresh start
                </Text>
                <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                    What would make you happy to accomplish?{'\n'}No pressure, just possibilities.
                </Text>

                <View style={styles.emptyButtons}>
                    <TouchableOpacity
                        style={[styles.emptyPrimaryButton, { backgroundColor: theme.primary }]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            onAddGoal();
                        }}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                        <Text style={styles.emptyPrimaryButtonText}>Add a goal</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.emptySecondaryButton, { backgroundColor: theme.surfaceSubtle }]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            onRandomGoal();
                        }}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="sparkles" size={18} color={theme.primary} />
                        <Text style={[styles.emptySecondaryButtonText, { color: theme.text }]}>
                            Inspire me
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    emptyCard: {
        padding: 32,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 2,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(244, 123, 100, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 12,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 15,
        lineHeight: 22,
        textAlign: 'center',
        marginBottom: 32,
    },
    emptyButtons: {
        width: '100%',
        gap: 12,
    },
    emptyPrimaryButton: {
        flexDirection: 'row',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    emptyPrimaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    emptySecondaryButton: {
        flexDirection: 'row',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    emptySecondaryButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
});

export default EmptyState;
