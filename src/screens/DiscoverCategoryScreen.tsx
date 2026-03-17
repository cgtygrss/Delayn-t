import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { DynamicCategory, DynamicDiscoverItem } from '../services/discoverService';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export default function DiscoverCategoryScreen({ route, navigation }: any) {
    const { category } = route.params as { category: DynamicCategory };
    const { theme, isDark } = useTheme();

    const handleItemPress = (item: DynamicDiscoverItem) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        navigation.navigate('DiscoverDetail', { item });
    };

    const renderItem = ({ item }: { item: DynamicDiscoverItem }) => (
        <TouchableOpacity
            style={[styles.itemCard, { backgroundColor: theme.card }]}
            onPress={() => handleItemPress(item)}
            activeOpacity={0.7}
        >
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <View style={styles.itemContent}>
                <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={2}>{item.title}</Text>
                <Text style={[styles.itemSubtitle, { color: theme.textSecondary }]} numberOfLines={2}>{item.subtitle}</Text>
                <Text style={[styles.itemMeta, { color: theme.primary }]}>{item.meta}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar style={isDark ? "light" : "dark"} />

            {/* Dynamic Header */}
            <LinearGradient
                colors={category.gradient as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.headerGradient}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
                        onPress={() => navigation.goBack()}
                        hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                    >
                        <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerEmoji}>{category.emoji}</Text>
                    <Text style={styles.headerTitle}>{category.title}</Text>
                    <Text style={styles.headerDescription}>{category.description}</Text>
                </View>
            </LinearGradient>

            {/* Items List */}
            <FlatList
                data={category.items}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerGradient: {
        paddingTop: 60, // approximate safe area top + padding
        paddingBottom: 40,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 8,
    },
    headerContent: {
        alignItems: 'center',
        position: 'relative',
    },
    backButton: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerEmoji: {
        fontSize: 64,
        marginBottom: 12,
        marginTop: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 8,
    },
    headerDescription: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: 20,
    },
    listContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 16,
    },
    itemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    itemEmoji: {
        fontSize: 32,
        marginRight: 16,
    },
    itemContent: {
        flex: 1,
        paddingRight: 10,
    },
    itemTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    itemSubtitle: {
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 6,
    },
    itemMeta: {
        fontSize: 12,
        fontWeight: '600',
    },
});
