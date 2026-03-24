import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import { StorageService, Goal, Milestone } from '../services/storage';
import { spacing, borderRadius, shadows } from '../theme/spacing';

const DiscoverDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
    const { theme, isDark } = useTheme();
    const { isPremium } = usePremium();

    // The item could be a DynamicDiscoverItem or DiscoverItem from the static data
    const item = route.params?.item;

    if (!item) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: theme.text }}>Item not found.</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
                    <Text style={{ color: theme.primary }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const handleAddAsGoal = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        const now = new Date().toISOString();

        // Base subtasks (milestones) setup (just an example, could be extended based on detailed data)
        let milestones: Milestone[] = [];
        if (item.steps) {
            milestones = item.steps.map((step: string, index: number) => ({
                id: `step-${index}-${Date.now()}`,
                title: step,
                isCompleted: false,
            }));
        } else if (item.resources) {
            milestones = item.resources.map((res: any, index: number) => ({
                id: `res-${index}-${Date.now()}`,
                title: res.title,
                isCompleted: false,
            }));
        } else {
            // Default general steps
            milestones = [
                { id: `ms-1-${Date.now()}`, title: 'First step', isCompleted: false },
                { id: `ms-2-${Date.now()}`, title: 'Second step', isCompleted: false },
                { id: `ms-3-${Date.now()}`, title: 'Wrap up', isCompleted: false },
            ];
        }

        const newGoal: Goal = {
            id: Date.now().toString(),
            title: item.title,
            description: item.description || item.subtitle || '',
            category: item.category || 'personal',
            priority: 'medium', // default Priority
            progress: 0,
            isCompleted: false,
            createdAt: now,
            lastProgressUpdate: now,
            milestones,
        };

        try {
            await StorageService.addGoal(newGoal, isPremium);
            // Also mark the discover item as added so it gets filtered out of Discover
            await StorageService.addDiscoverItem(item.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
            });
            // Alternatively could navigate to GoalDetail:
            // navigation.navigate('GoalDetail', { goal: newGoal });
        } catch (e) {
            const message = e instanceof Error ? e.message : String(e);
            if (message.includes('FREE_ACTIVE_GOAL_LIMIT')) {
                navigation?.navigate('Premium');
                return;
            }
            console.error("Failed to add goal", e);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar style={isDark ? "light" : "dark"} />

            <SafeAreaView edges={['top']} style={{ backgroundColor: theme.surface }}>
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.backButton, { backgroundColor: theme.surfaceSubtle }]}
                    >
                        <Ionicons name="chevron-back" size={24} color={theme.text} />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Premium Hero Section */}
                <View style={styles.heroSection}>
                    <View style={[styles.emojiCircle, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
                        <Text style={styles.emoji}>{item.emoji}</Text>
                    </View>
                    <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
                    {(item.subtitle || item.description) && (
                        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                            {item.subtitle || item.description}
                        </Text>
                    )}
                    {item.meta && (
                        <View style={[styles.metaPill, { backgroundColor: theme.primary + '15' }]}>
                            <Text style={[styles.metaText, { color: theme.primary }]}>{item.meta}</Text>
                        </View>
                    )}
                </View>

                {/* Detailed Information based on item structure */}
                {item.benefits && item.benefits.length > 0 && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Benefits</Text>
                        <View style={[styles.groupedList, { backgroundColor: theme.card }]}>
                            {item.benefits.map((benefit: string, i: number) => (
                                <View key={i} style={[styles.groupedListItem, i === item.benefits.length - 1 && styles.lastItem]}>
                                    <View style={[styles.iconCircle, { backgroundColor: theme.success + '20' }]}>
                                        <Ionicons name="checkmark-sharp" size={18} color={theme.success} />
                                    </View>
                                    <Text style={[styles.listText, { color: theme.textSecondary }]}>{benefit}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {item.steps && item.steps.length > 0 && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Steps to completion</Text>
                        <View style={[styles.groupedList, { backgroundColor: theme.card }]}>
                            {item.steps.map((step: string, i: number) => (
                                <View key={i} style={[styles.groupedListItem, i === item.steps.length - 1 && styles.lastItem]}>
                                    <View style={[styles.iconCircle, { backgroundColor: theme.primary + '20' }]}>
                                        <Text style={[styles.stepNumberText, { color: theme.primary }]}>{i + 1}</Text>
                                    </View>
                                    <Text style={[styles.listText, { color: theme.textSecondary }]}>{step}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {item.tips && item.tips.length > 0 && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Pro Tips</Text>
                        <View style={[styles.groupedList, { backgroundColor: theme.card }]}>
                            {item.tips.map((tip: string, i: number) => (
                                <View key={i} style={[styles.groupedListItem, i === item.tips.length - 1 && styles.lastItem]}>
                                    <View style={[styles.iconCircle, { backgroundColor: theme.secondary + '20' }]}>
                                        <Ionicons name="bulb" size={18} color={theme.secondary} />
                                    </View>
                                    <Text style={[styles.listText, { color: theme.textSecondary }]}>{tip}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                <View style={styles.bottomPadding} />
            </ScrollView>

            {/* Floating Action Button */}
            <View style={styles.floatingFooter}>
                <TouchableOpacity
                    style={[styles.floatingAddButton, { backgroundColor: theme.primary }]}
                    onPress={handleAddAsGoal}
                    activeOpacity={0.8}
                >
                    <Ionicons name="add" size={24} color="#FFF" />
                    <Text style={styles.addButtonText}>Add this Goal</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerTop: {
        paddingHorizontal: spacing['5'],
        paddingVertical: spacing['3'],
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: spacing['5'],
        paddingTop: spacing['2'],
        paddingBottom: spacing['24'], // Extra padding so content doesn't hide behind FAB
    },

    // Premium Hero
    heroSection: {
        alignItems: 'center',
        marginBottom: spacing['8'],
    },
    emojiCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing['4'],
        ...shadows.sm,
    },
    emoji: {
        fontSize: 56,
        // Optional subtle offset if emojis don't perfectly center visually
        marginTop: 4,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        textAlign: 'center',
        marginBottom: spacing['2'],
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: spacing['4'],
        paddingHorizontal: spacing['2'],
    },
    metaPill: {
        paddingHorizontal: spacing['4'],
        paddingVertical: spacing['2'],
        borderRadius: borderRadius.full,
    },
    metaText: {
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.3,
    },

    // Grouped Lists
    section: {
        marginBottom: spacing['8'],
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: spacing['4'],
        paddingHorizontal: spacing['1'],
        letterSpacing: -0.3,
    },
    groupedList: {
        borderRadius: borderRadius['2xl'],
        overflow: 'hidden', // to ensure inner items don't bleed out of corners
        ...shadows.sm,
    },
    groupedListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing['4'],
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.06)',
    },
    lastItem: {
        borderBottomWidth: 0,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing['4'],
    },
    stepNumberText: {
        fontSize: 14,
        fontWeight: '800',
    },
    listText: {
        fontSize: 16,
        flex: 1,
        lineHeight: 24,
    },

    // Floating Footer
    bottomPadding: {
        height: spacing['10'],
    },
    floatingFooter: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: spacing['5'],
        paddingBottom: spacing['8'], // enough padding for latest iphones
        paddingTop: spacing['4'],
        backgroundColor: 'transparent',
    },
    floatingAddButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing['4'],
        borderRadius: borderRadius.full, // pill shape
        gap: spacing['2'],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    addButtonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '700',
    },
});

export default DiscoverDetailScreen;
