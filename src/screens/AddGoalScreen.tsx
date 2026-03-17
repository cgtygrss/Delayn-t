/**
 * Delayn't - Add Goal Screen (Warm & Inviting Redesign)
 * 
 * Emotional Design Goals:
 * - Adding a goal feels like starting a new adventure, not a chore
 * - No pressure, no guilt - just gentle encouragement
 * - Categories feel fun and personal, not clinical
 * - The experience feels safe (data won't be lost)
 * 
 * Design Changes:
 * - Softer header without aggressive gradients
 * - Category selection feels like choosing a path, not filing paperwork
 * - Priority selection is gentle and explanatory
 * - Save button is encouraging, not demanding
 */

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { StorageService, Goal } from '../services/storage';
import { useTheme } from '../context/ThemeContext';
import { categoryColors } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';
import { Button, TextInput } from '../components';

const categories = [
  { id: 'health', label: 'Health', icon: 'fitness', color: categoryColors.health },
  { id: 'career', label: 'Career', icon: 'briefcase', color: categoryColors.career },
  { id: 'education', label: 'Learning', icon: 'book', color: categoryColors.education },
  { id: 'finance', label: 'Finance', icon: 'wallet', color: categoryColors.finance },
  { id: 'relationships', label: 'Relationships', icon: 'heart', color: categoryColors.relationships },
  { id: 'creativity', label: 'Creative', icon: 'color-palette', color: categoryColors.creativity },
  { id: 'travel', label: 'Travel', icon: 'airplane', color: categoryColors.travel },
  { id: 'personal', label: 'Personal', icon: 'sparkles', color: categoryColors.personal },
];

const priorities = [
  { 
    id: 'high', 
    label: 'Important', 
    description: "I've been thinking about this a lot",
    color: '#F43F5E'
  },
  { 
    id: 'medium', 
    label: 'When I can', 
    description: "I'd like to do this soon",
    color: '#F0A53A'
  },
  { 
    id: 'low', 
    label: 'Someday', 
    description: "No rush, just a nice idea",
    color: '#5A9F6C'
  },
];

const AddGoalScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) { 
      Alert.alert('What\'s your goal?', 'Give it a name so you can remember it'); 
      return; 
    }
    if (!selectedCategory) { 
      Alert.alert('Pick a category', 'This helps organize your goals'); 
      return; 
    }

    setIsSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const now = new Date().toISOString();
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      category: selectedCategory,
      priority: selectedPriority as 'high' | 'medium' | 'low',
      lastProgressUpdate: now,
      progress: 0,
      createdAt: now,
      isCompleted: false,
      milestones: [],
    };

    await StorageService.addGoal(newGoal);
    setIsSaving(false);
    Alert.alert('Goal added!', 'You\'ve taken the first step. That\'s something to be proud of.', [
      { text: 'Create another', onPress: () => {
        setTitle('');
        setDescription('');
        setSelectedCategory(null);
        setSelectedPriority('medium');
      }},
      { text: 'Great!', onPress: () => navigation?.goBack() }
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Gentle Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation?.goBack()} 
            style={[styles.backButton, { backgroundColor: theme.surfaceSubtle }]}
          >
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>New Goal</Text>
          <View style={styles.headerRight} />
        </View>

        <KeyboardAvoidingView 
          style={styles.keyboardView} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView 
            style={styles.scrollView} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Warm Welcome */}
            <Animated.View entering={FadeInDown.delay(50).springify()} style={styles.welcomeSection}>
              <View style={[styles.welcomeIconContainer, { backgroundColor: theme.surfaceSubtle }]}>
                <Ionicons name="sparkles" size={28} color={theme.primary} />
              </View>
              <Text style={[styles.welcomeTitle, { color: theme.text }]}>
                What would you like to achieve?
              </Text>
              <Text style={[styles.welcomeSubtitle, { color: theme.textSecondary }]}>
                Every big journey starts with a small intention.
              </Text>
            </Animated.View>

            {/* Title Input */}
            <Animated.View entering={FadeInDown.delay(100).springify()}>
              <TextInput
                label="Give it a name"
                placeholder="e.g., Learn Spanish, Run 5k..."
                value={title}
                onChangeText={setTitle}
                maxLength={50}
                icon="flag-outline"
                containerStyle={styles.inputSection}
              />
            </Animated.View>

            {/* Description Input */}
            <Animated.View entering={FadeInDown.delay(150).springify()}>
              <TextInput
                label="Why is this important? (optional)"
                placeholder="This helps you stay motivated..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                maxLength={200}
                icon="heart-outline"
                containerStyle={styles.inputSection}
                style={styles.textArea}
              />
            </Animated.View>

            {/* Category Selection */}
            <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>
                Select a Category
              </Text>
              <View style={styles.categoryGrid}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryItem,
                      { 
                        backgroundColor: selectedCategory === category.id 
                          ? category.color.bg 
                          : theme.card,
                        borderColor: selectedCategory === category.id 
                          ? category.color.icon 
                          : theme.border,
                      }
                    ]}
                    onPress={() => {
                      setSelectedCategory(category.id);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name={category.icon as any} 
                      size={24} 
                      color={selectedCategory === category.id ? category.color.icon : theme.textSecondary} 
                    />
                    <Text style={[
                      styles.categoryLabel, 
                      { color: selectedCategory === category.id ? category.color.icon : theme.textSecondary }
                    ]}>
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>

            {/* Priority Selection */}
            <Animated.View entering={FadeInDown.delay(250).springify()} style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>
                Priority Level
              </Text>
              {priorities.map((priority) => (
                <TouchableOpacity
                  key={priority.id}
                  style={[
                    styles.priorityItem,
                    { 
                      backgroundColor: theme.card,
                      borderColor: selectedPriority === priority.id 
                        ? priority.color 
                        : theme.border,
                      shadowColor: priority.color,
                      shadowOpacity: selectedPriority === priority.id ? 0.1 : 0,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 4 }
                    }
                  ]}
                  onPress={() => {
                    setSelectedPriority(priority.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.priorityIcon, 
                    { backgroundColor: selectedPriority === priority.id ? priority.color : theme.surfaceSubtle }
                  ]}>
                    <Ionicons 
                      name={priority.id === 'high' ? 'flame' : priority.id === 'medium' ? 'timer' : 'leaf'} 
                      size={20} 
                      color={selectedPriority === priority.id ? '#FFF' : theme.textSecondary} 
                    />
                  </View>
                  <View style={styles.priorityTextContainer}>
                    <Text style={[styles.priorityLabel, { color: theme.text }]}>
                      {priority.label}
                    </Text>
                    <Text style={[styles.priorityDescription, { color: theme.textTertiary }]}>
                      {priority.description}
                    </Text>
                  </View>
                  {selectedPriority === priority.id && (
                    <Ionicons name="checkmark-circle" size={24} color={priority.color} />
                  )}
                </TouchableOpacity>
              ))}
            </Animated.View>

            {/* Save Button */}
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.saveSection}>
              <Button
                title={isSaving ? 'Creating Goal...' : 'Start This Goal'}
                onPress={handleSave}
                loading={isSaving}
                disabled={!title.trim() || !selectedCategory}
                variant="primary"
                size="lg"
                icon={<Ionicons name="rocket-outline" size={20} color="#FFF" />}
                fullWidth
              />
              <Text style={[styles.saveHint, { color: theme.textTertiary }]}>
                You can always change these details later
              </Text>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1 
  },
  safeArea: { 
    flex: 1 
  },
  
  // Header
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: spacing['5'], 
    paddingVertical: spacing['3'],
  },
  backButton: { 
    width: 40, 
    height: 40, 
    borderRadius: borderRadius.full, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  headerTitle: { 
    fontSize: 18, 
    fontWeight: '600' 
  },
  headerRight: { 
    width: 40 
  },
  
  keyboardView: { 
    flex: 1 
  },
  scrollView: { 
    flex: 1 
  },
  scrollContent: { 
    padding: spacing['5'], 
    paddingBottom: spacing['10'] 
  },
  
  // Welcome Section
  welcomeSection: {
    alignItems: 'center',
    marginBottom: spacing['6'],
  },
  welcomeIconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing['4'],
  },
  welcomeTitle: { 
    fontSize: 24, 
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing['2'],
  },
  welcomeSubtitle: { 
    fontSize: 16, 
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing['4'],
  },
  
  // Input Sections
  inputSection: {
    marginBottom: spacing['5'],
  },
  textArea: {
    height: 100,
    paddingTop: spacing['4'],
  },
  
  // Sections
  section: {
    marginBottom: spacing['6'],
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing['3'],
  },
  
  // Category Grid
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing['3'],
  },
  categoryItem: {
    width: '47%',
    padding: spacing['4'],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: borderRadius.lg,
    gap: spacing['2'],
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  // Priority Selection
  priorityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing['4'],
    borderRadius: borderRadius.lg,
    marginBottom: spacing['3'],
    borderWidth: 2,
  },
  priorityIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing['3'],
  },
  priorityTextContainer: {
    flex: 1,
  },
  priorityLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing['0.5'],
  },
  priorityDescription: {
    fontSize: 13,
  },
  
  // Save Section
  saveSection: {
    marginTop: spacing['4'],
    marginBottom: spacing['8'],
  },
  saveHint: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: spacing['3'],
  },
});

export default AddGoalScreen;
