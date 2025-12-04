/**
 * Delayn't - Add Goal Screen
 * Fully themed for dark/light mode
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { StorageService, Goal } from '../services/storage';
import { useTheme } from '../context/ThemeContext';

const categories = [
  { id: 'health', label: 'Health', emoji: '💪', color: '#10B981' },
  { id: 'career', label: 'Career', emoji: '💼', color: '#FF6B35' },
  { id: 'education', label: 'Education', emoji: '📚', color: '#FF6B35' },
  { id: 'finance', label: 'Finance', emoji: '💰', color: '#FFC233' },
  { id: 'relationships', label: 'Love', emoji: '❤️', color: '#EF4444' },
  { id: 'creativity', label: 'Creative', emoji: '🎨', color: '#EC4899' },
  { id: 'travel', label: 'Travel', emoji: '✈️', color: '#06B6D4' },
  { id: 'personal', label: 'Personal', emoji: '🌟', color: '#F59E0B' },
];

const priorities = [
  { id: 'high', label: 'High Priority', emoji: '🔥', color: '#EF4444', desc: "I've delayed this too long!" },
  { id: 'medium', label: 'Medium', emoji: '⚡', color: '#F59E0B', desc: "Important but flexible" },
  { id: 'low', label: 'Low', emoji: '🌱', color: '#10B981', desc: "Whenever I get to it" },
];

const AddGoalScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert('Missing Title', 'Please enter a goal title'); return; }
    if (!selectedCategory) { Alert.alert('Missing Category', 'Please select a category'); return; }

    setIsSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const now = new Date().toISOString();
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      category: selectedCategory,
      priority: selectedPriority as 'high' | 'medium' | 'low',
      lastProgressUpdate: now, // Track when progress was last updated
      progress: 0,
      createdAt: now,
      isCompleted: false,
      milestones: [],
    };

    await StorageService.addGoal(newGoal);
    setIsSaving(false);
    Alert.alert('Success! 🎉', 'Your goal has been added. Time to stop delaying!', [
      { text: 'OK', onPress: () => navigation?.navigate('HomeTab') }
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LinearGradient colors={['#FF6B35', '#FF4D7D', '#FFC233']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Goal</Text>
          <View style={styles.headerRight} />
        </LinearGradient>

        <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.motivationHeader}>
              <Text style={styles.motivationEmoji}>🎯</Text>
              <Text style={[styles.motivationTitle, { color: theme.text }]}>What have you been putting off?</Text>
              <Text style={[styles.motivationSubtitle, { color: theme.textSecondary }]}>It's time to face it. Add it here and let's make it happen!</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>🚩 What's the goal?</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                placeholder="e.g., Learn to play guitar"
                placeholderTextColor={theme.placeholder}
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>📝 Why does this matter to you?</Text>
              <TextInput
                style={[styles.input, styles.textArea, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                placeholder="Tell yourself why this goal is important..."
                placeholderTextColor={theme.placeholder}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>📂 Category</Text>
              <View style={styles.categoryGrid}>
                {categories.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryItem,
                      { backgroundColor: theme.card, borderColor: theme.border },
                      selectedCategory === category.id && { borderColor: category.color, backgroundColor: theme.primaryLight },
                    ]}
                    onPress={() => setSelectedCategory(category.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                    <Text style={[styles.categoryLabel, { color: theme.textSecondary }, selectedCategory === category.id && { color: category.color }]}>
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>⚠️ How urgent is this?</Text>
              {priorities.map(priority => (
                <TouchableOpacity
                  key={priority.id}
                  style={[
                    styles.priorityItem,
                    { backgroundColor: theme.card, borderColor: theme.border },
                    selectedPriority === priority.id && { borderColor: priority.color, backgroundColor: theme.primaryLight },
                  ]}
                  onPress={() => setSelectedPriority(priority.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.priorityLeft}>
                    <Text style={styles.priorityEmoji}>{priority.emoji}</Text>
                    <View>
                      <Text style={[styles.priorityLabel, { color: theme.text }]}>{priority.label}</Text>
                      <Text style={[styles.priorityDesc, { color: theme.textMuted }]}>{priority.desc}</Text>
                    </View>
                  </View>
                  {selectedPriority === priority.id && <Text style={[styles.checkmark, { color: priority.color }]}>✓</Text>}
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.9}>
              <LinearGradient colors={['#FF6B35', '#FF4D7D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveButtonGradient}>
                <Text style={styles.saveButtonText}>🚀 Stop Delaying, Start Today!</Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.buttonHint, { color: theme.textMuted }]}>Your future self will thank you</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16 },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  backButtonText: { fontSize: 24, color: '#FFF', fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  headerRight: { width: 44 },
  keyboardView: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  motivationHeader: { alignItems: 'center', marginBottom: 24 },
  motivationEmoji: { fontSize: 52 },
  motivationTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginTop: 12, marginBottom: 8 },
  motivationSubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  input: { borderRadius: 14, padding: 16, fontSize: 16, borderWidth: 1.5 },
  textArea: { height: 100, textAlignVertical: 'top' },
  section: { marginBottom: 24 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  categoryItem: { width: '46%', margin: '2%', padding: 16, borderRadius: 14, borderWidth: 2, alignItems: 'center' },
  categoryEmoji: { fontSize: 30, marginBottom: 8 },
  categoryLabel: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  priorityItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 14, marginBottom: 12, borderWidth: 2 },
  priorityLeft: { flexDirection: 'row', alignItems: 'center' },
  priorityEmoji: { fontSize: 26, marginRight: 14 },
  priorityLabel: { fontSize: 16, fontWeight: '600' },
  priorityDesc: { fontSize: 13, marginTop: 2 },
  checkmark: { fontSize: 26, fontWeight: 'bold' },
  saveButton: { marginTop: 16, borderRadius: 16, overflow: 'hidden' },
  saveButtonGradient: { paddingVertical: 18, alignItems: 'center' },
  saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  buttonHint: { textAlign: 'center', fontSize: 14, marginTop: 12 },
});

export default AddGoalScreen;
