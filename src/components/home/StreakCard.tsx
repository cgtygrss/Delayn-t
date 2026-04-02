import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    FadeInDown,
    useSharedValue,
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import { StreakData } from '../../services/storage';

interface StreakCardProps {
    streak: StreakData;
    onCheckIn: () => void;
    checkedInToday: boolean;
    theme: any;
}

export const StreakCard = React.memo(({
    streak,
    onCheckIn,
    checkedInToday,
    theme
}: StreakCardProps) => {
    const pulseAnim = useSharedValue(1);
    const hasAnyCheckIn = streak.totalCheckIns > 0;
    const streakDisplay = hasAnyCheckIn ? String(streak.currentStreak) : '*';
    const streakLabel = hasAnyCheckIn
        ? `${streak.currentStreak === 1 ? 'Day' : 'Days'} in a row`
        : 'Start your streak';

    useEffect(() => {
        if (!checkedInToday) {
            pulseAnim.value = withSpring(1.03, { damping: 4, stiffness: 100 }, () => {
                pulseAnim.value = withSpring(1, { damping: 4, stiffness: 100 });
            });
        }
    }, [checkedInToday]);

    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseAnim.value }],
    }));

    return (
        <Animated.View entering={FadeInDown.delay(200).springify()}>
            <View style={[styles.streakCard, { backgroundColor: theme.card }]}>
                <View style={styles.streakContent}>
                    <Animated.View style={[pulseStyle]}>
                        <View style={[styles.streakIconContainer, {
                            backgroundColor: checkedInToday ? '#DCFCEE' : '#FFF0EB'
                        }]}>
                            <Ionicons
                                name="flame"
                                size={28}
                                color={checkedInToday ? '#22C784' : '#F47B64'}
                            />
                        </View>
                    </Animated.View>

                    <View style={styles.streakTextContainer}>
                        <Text style={[styles.streakNumber, { color: theme.text }]}>
                            {streakDisplay}
                        </Text>
                        <Text style={[styles.streakLabel, { color: theme.textSecondary }]}>
                            {streakLabel}
                        </Text>
                    </View>

                    <View style={styles.streakStats}>
                        <View style={styles.streakStat}>
                            <Text style={[styles.streakStatValue, { color: theme.text }]}>
                                {streak.longestStreak}
                            </Text>
                            <Text style={[styles.streakStatLabel, { color: theme.textTertiary }]}>
                                Best
                            </Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={[
                        styles.checkInButton,
                        {
                            backgroundColor: checkedInToday ? '#DCFCEE' : theme.primary,
                        }
                    ]}
                    onPress={onCheckIn}
                    disabled={checkedInToday}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name={checkedInToday ? "checkmark-circle" : "sunny"}
                        size={18}
                        color={checkedInToday ? '#22C784' : '#FFFFFF'}
                    />
                    <Text style={[
                        styles.checkInButtonText,
                        { color: checkedInToday ? '#22C784' : '#FFFFFF' }
                    ]}>
                        {checkedInToday ? "Checked in today" : "Check in"}
                    </Text>
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    streakCard: {
        padding: 20,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3,
    },
    streakContent: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    streakIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    streakTextContainer: {
        flex: 1,
        marginLeft: 16,
    },
    streakNumber: {
        fontSize: 28,
        fontWeight: '800',
    },
    streakLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    streakStats: {
        alignItems: 'flex-end',
    },
    streakStat: {
        alignItems: 'center',
    },
    streakStatValue: {
        fontSize: 18,
        fontWeight: '700',
    },
    streakStatLabel: {
        fontSize: 12,
        fontWeight: '500',
    },
    checkInButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 16,
        gap: 8,
    },
    checkInButtonText: {
        fontSize: 16,
        fontWeight: '700',
    },
});

export default StreakCard;
