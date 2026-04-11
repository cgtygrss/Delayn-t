/**
 * Delayn't - Discover Screen
 * Fully dynamic categories & items refreshed weekly by AI
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { getWeeklyDiscover, DynamicCategory, DynamicDiscoverItem } from '../services/discoverService';
import { StorageService } from '../services/storage';
import { COOKING_ITEMS, LANGUAGE_ITEMS, CREATIVITY_ITEMS, BOOK_ITEMS, MINDFULNESS_ITEMS, PRODUCTIVITY_ITEMS, DiscoverItem } from '../data/discoverData';
import { Ionicons } from '@expo/vector-icons';

// =================================================================
// STATIC FALLBACK: 12 categories that rotate weekly if AI is down
// =================================================================

interface FallbackCategory {
  id: string;
  title: string;
  emoji: string;
  gradient: [string, string];
  description: string;
  items: DiscoverItem[];
}

const FALLBACK_CATEGORIES: FallbackCategory[] = [
  { id: 'cooking', title: 'Cooking', emoji: '🍳', gradient: ['#f7971e', '#ffd200'], description: 'Master the kitchen', items: COOKING_ITEMS },
  { id: 'languages', title: 'Languages', emoji: '🌐', gradient: ['#6a11cb', '#2575fc'], description: 'Speak the world', items: LANGUAGE_ITEMS },
  { id: 'creativity', title: 'Art & Creativity', emoji: '🎨', gradient: ['#ee0979', '#ff6a00'], description: 'Express yourself', items: CREATIVITY_ITEMS },
  { id: 'books', title: 'Books & Reading', emoji: '📖', gradient: ['#8e2de2', '#4a00e0'], description: 'Read to grow', items: BOOK_ITEMS },
  { id: 'mindfulness', title: 'Mindfulness', emoji: '🧠', gradient: ['#00b4db', '#0083b0'], description: 'Nurture your mind', items: MINDFULNESS_ITEMS },
  { id: 'productivity', title: 'Productivity', emoji: '⚡', gradient: ['#f12711', '#f5af19'], description: 'Work smarter', items: PRODUCTIVITY_ITEMS },
];

function getWeekNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - start.getTime();
  return Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
}

function getFallbackCategories(): DynamicCategory[] {
  const weekNum = getWeekNumber();
  const offset = weekNum % FALLBACK_CATEGORIES.length;
  const rotated = [...FALLBACK_CATEGORIES.slice(offset), ...FALLBACK_CATEGORIES.slice(0, offset)];
  return rotated.slice(0, 6).map(fb => ({
    id: fb.id,
    title: fb.title,
    emoji: fb.emoji,
    description: fb.description,
    gradient: fb.gradient,
    items: fb.items.map(item => ({
      id: item.id,
      title: item.title,
      emoji: item.emoji,
      subtitle: item.subtitle,
      meta: item.meta,
    })),
  }));
}

// =================================================================
// Components
// =================================================================

/** A single category section: gradient header + horizontally scrollable items */
const CategorySection = ({
  category,
  filteredItems,
  theme,
  isDark,
  onCategoryPress,
  onItemPress,
}: {
  category: DynamicCategory;
  filteredItems: DynamicDiscoverItem[];
  theme: ThemeColors;
  isDark: boolean;
  onCategoryPress: () => void;
  onItemPress: (item: DynamicDiscoverItem) => void;
}) => {
  const [gradStart, gradEnd] = category.gradient;
  return (
    <View style={[styles.sectionWrapper, { backgroundColor: theme.card, borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)' }]}>
      {/* Gradient header band */}
      <TouchableOpacity onPress={onCategoryPress} activeOpacity={0.85}>
        <LinearGradient
          colors={[gradStart, gradEnd] as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.sectionHeader}
        >
          <Text style={styles.sectionEmoji}>{category.emoji}</Text>
          <View style={styles.sectionTextWrap}>
            <Text style={styles.sectionTitle}>{category.title}</Text>
            <Text style={styles.sectionDesc}>{category.description}</Text>
          </View>
          <View style={styles.seeAllPill}>
            <Text style={styles.seeAllText}>See All</Text>
            <Ionicons name="chevron-forward" size={14} color="#fff" />
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* Items row — sits inside the same container */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.itemsRow}
      >
        {filteredItems.slice(0, 8).map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.itemChip, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}
            onPress={() => onItemPress(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={2}>
              {item.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// =================================================================
// Main Screen
// =================================================================

// Maps focus areas to category IDs that are most relevant
const FOCUS_AREA_CATEGORY_MAP: Record<string, string[]> = {
  health:        ['mindfulness', 'productivity', 'cooking'],
  education:     ['books', 'languages', 'productivity'],
  creativity:    ['creativity', 'cooking', 'books'],
  career:        ['productivity', 'books', 'languages'],
  finance:       ['productivity', 'books'],
  relationships: ['mindfulness', 'cooking', 'creativity'],
  travel:        ['languages', 'cooking', 'mindfulness'],
  personal:      ['mindfulness', 'productivity', 'creativity'],
};

const FOCUS_AREA_LABELS: Record<string, string> = {
  health: 'health & wellness',
  education: 'learning',
  creativity: 'creativity',
  career: 'career growth',
  finance: 'finance',
  relationships: 'relationships',
  travel: 'travel',
  personal: 'personal growth',
};

function sortByFocusArea(cats: DynamicCategory[], focusArea: string | null): DynamicCategory[] {
  if (!focusArea) return cats;
  const preferred = FOCUS_AREA_CATEGORY_MAP[focusArea] || [];
  return [...cats].sort((a, b) => {
    const aIdx = preferred.indexOf(a.id);
    const bIdx = preferred.indexOf(b.id);
    if (aIdx === -1 && bIdx === -1) return 0;
    if (aIdx === -1) return 1;
    if (bIdx === -1) return -1;
    return aIdx - bIdx;
  });
}

const DiscoverScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const [categories, setCategories] = useState<DynamicCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);
  const [isAIContent, setIsAIContent] = useState(false);
  const [focusArea, setFocusArea] = useState<string | null>(null);

  useEffect(() => {
    const loadContent = async () => {
      setIsLoading(true);
      try {
        // 1. Try weekly Firestore content first (AI-generated every Monday)
        const weekly = await getWeeklyDiscover();
        if (weekly && weekly.categories.length > 0) {
          setCategories(weekly.categories);
          setIsAIContent(true);
          return;
        }
      } catch {
        // Fall through to static fallback
      } finally {
        setIsLoading(false);
      }
      // 2. Fall back to static categories (rotated weekly)
      setCategories(getFallbackCategories());
      setIsAIContent(false);
    };
    loadContent();
  }, []);

  useFocusEffect(useCallback(() => {
    StorageService.getAddedDiscoverItems().then(setAddedItemIds);
    StorageService.getOnboardingProfile().then((profile) => {
      if (profile?.focusArea) setFocusArea(profile.focusArea);
    });
  }, []));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.text }]}>Discover</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {focusArea
                  ? `✨ Picked for your ${FOCUS_AREA_LABELS[focusArea] || focusArea} goals`
                  : isAIContent
                    ? '✨ Personalized just for you'
                    : 'Find new goals and challenges ✨'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.aiButton, { backgroundColor: theme.primary }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                navigation?.navigate('AIAssistant' as never);
              }}
            >
              <Text style={styles.aiButtonText}>✨ Ask</Text>
            </TouchableOpacity>
          </View>
          {isLoading && <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 8 }} />}
        </View>

        {/* Dynamic Category Sections — sorted by user's focus area */}
        {sortByFocusArea(categories, focusArea).map((category) => {
          const filteredItems = category.items.filter(i => !addedItemIds.includes(i.id));
          if (filteredItems.length === 0) return null;
          return (
            <CategorySection
              key={category.id}
              category={category}
              filteredItems={filteredItems}
              theme={theme}
              isDark={isDark}
              onCategoryPress={() => navigation?.navigate('DiscoverCategory', { category })}
              onItemPress={(item) => navigation?.navigate('DiscoverDetail', { item })}
            />
          );
        })}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },

  /* Page header */
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  aiButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24 },
  aiButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 4,
    fontWeight: '500',
    opacity: 0.8,
  },

  /* Unified section wrapper — gradient header + items live here */
  sectionWrapper: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    // Provide a stronger shadow for better definition against the background
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },

  /* Gradient header band inside the wrapper */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  sectionEmoji: { fontSize: 34, marginRight: 12 },
  sectionTextWrap: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  sectionDesc: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  seeAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 2,
  },
  seeAllText: { fontSize: 12, fontWeight: '700', color: '#fff' },

  /* Horizontal item chips inside the wrapper */
  itemsRow: { paddingHorizontal: 12, paddingVertical: 14, gap: 10 },
  itemChip: {
    width: 110,
    height: 100,
    borderRadius: 14,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemEmoji: { fontSize: 34, marginBottom: 6 },
  itemTitle: { fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 15 },

  bottomPadding: { height: 8 },
});

export default DiscoverScreen;
