/**
 * Delayn't - Career Detail Screen
 * Shows detailed career path information with steps and skills
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { CareerPath, CareerStep } from '../data/discoverData';
import { StorageService, Goal } from '../services/storage';

const getDemandColor = (level: string) => {
  const colors: Record<string, string[]> = {
    high: ['#10B981', '#059669'],
    medium: ['#F59E0B', '#D97706'],
    growing: ['#FFC233', '#FF6B35'],
  };
  return colors[level] || ['#6B7280', '#4B5563'];
};

// Step Card Component
const StepCard = ({ step, index, theme }: { step: CareerStep; index: number; theme: ThemeColors }) => (
  <View style={[styles.stepCard, { backgroundColor: theme.card }]}>
    <View style={styles.stepHeader}>
      <LinearGradient colors={['#43e97b', '#38f9d7']} style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{step.step}</Text>
      </LinearGradient>
      <View style={[styles.stepTimeframe, { backgroundColor: theme.surfaceSubtle }]}>
        <Text style={[styles.stepTimeframeText, { color: theme.textTertiary }]}>⏱️ {step.timeframe}</Text>
      </View>
    </View>
    <Text style={[styles.stepTitle, { color: theme.text }]}>{step.title}</Text>
    <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>{step.description}</Text>
  </View>
);

// Skill Badge Component
const SkillBadge = ({ skill, theme }: { skill: string; theme: ThemeColors }) => (
  <View style={[styles.skillBadge, { backgroundColor: theme.card }]}>
    <Text style={[styles.skillText, { color: theme.text }]}>{skill}</Text>
  </View>
);

// Day in Life Item Component
const DayItem = ({ item, index, theme }: { item: string; index: number; theme: ThemeColors }) => (
  <View style={[styles.dayItem, { backgroundColor: theme.card }]}>
    <Text style={styles.dayEmoji}>{['☀️', '📊', '💬', '🔍', '🤝'][index % 5]}</Text>
    <Text style={[styles.dayText, { color: theme.text }]}>{item}</Text>
  </View>
);

const CareerDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { career } = route.params as { career: CareerPath };
  const [isAdding, setIsAdding] = React.useState(false);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleStartCareer = async () => {
    if (isAdding) return;
    setIsAdding(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Create new goal from career
    const now = new Date().toISOString();
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: `Become a ${career.title}`,
      description: `Following the path to become a ${career.title}. ${career.description}`,
      category: 'career',
      priority: 'high',
      lastProgressUpdate: now,
      progress: 0,
      createdAt: now,
      isCompleted: false,
      milestones: career.steps.map((step, idx) => ({
        id: `step-${idx}`,
        title: step.title,
        isCompleted: false
      })),
    };

    await StorageService.addGoal(newGoal);
    setIsAdding(false);
    
    Alert.alert(
      'Career Path Added!', 
      `"${career.title}" path has been added to your goals.`,
      [
        { text: 'View Goals', onPress: () => navigation.navigate('HomeTab') },
        { text: 'Stay Here', style: 'cancel' }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={['#43e97b', '#38f9d7']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.emoji}>{career.emoji}</Text>
        <Text style={styles.title}>{career.title}</Text>
        <View style={styles.headerBadges}>
          <LinearGradient colors={getDemandColor(career.demandLevel)} style={styles.demandBadge}>
            <Text style={styles.demandText}>
              {career.demandLevel === 'high' ? '🔥 High Demand' : career.demandLevel === 'growing' ? '📈 Growing' : '⭐ Stable'}
            </Text>
          </LinearGradient>
        </View>
        <View style={styles.salaryContainer}>
          <Text style={styles.salaryLabel}>Expected Salary</Text>
          <Text style={styles.salaryValue}>{career.salaryRange}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{career.description}</Text>
        </View>

        {/* Skills Required */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🎯 Skills You'll Need</Text>
          <View style={styles.skillsContainer}>
            {career.skills.map((skill, index) => (
              <SkillBadge key={index} skill={skill} theme={theme} />
            ))}
          </View>
        </View>

        {/* Roadmap Steps */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🗺️ Roadmap to Success</Text>
          {career.steps.map((step, index) => (
            <StepCard key={index} step={step} index={index} theme={theme} />
          ))}
        </View>

        {/* Day in Life */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>📆 A Day in the Life</Text>
          <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>What does a {career.title} actually do?</Text>
          {career.dayInLife.map((item, index) => (
            <DayItem key={index} item={item} index={index} theme={theme} />
          ))}
        </View>

        {/* Start Now CTA */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.ctaButton} 
            onPress={handleStartCareer}
            disabled={isAdding}
          >
            <LinearGradient colors={['#43e97b', '#38f9d7']} style={styles.ctaGradient}>
              <Text style={styles.ctaText}>
                {isAdding ? 'Starting...' : '🚀 Start Your Journey Today!'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingVertical: 24, alignItems: 'center' },
  backButton: { position: 'absolute', left: 20, top: 24 },
  backButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emoji: { fontSize: 64, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center' },
  headerBadges: { marginTop: 12 },
  demandBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  demandText: { fontSize: 13, color: '#FFFFFF', fontWeight: '600' },
  salaryContainer: { marginTop: 16, alignItems: 'center' },
  salaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  salaryValue: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginTop: 4 },
  scrollView: { flex: 1 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  sectionSubtitle: { fontSize: 14, marginBottom: 16, marginTop: -8 },
  description: { fontSize: 16, lineHeight: 26 },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  skillBadge: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  skillText: { fontSize: 14, fontWeight: '500' },
  stepCard: { borderRadius: 16, padding: 18, marginBottom: 14 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  stepNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  stepTimeframe: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  stepTimeframeText: { fontSize: 12, fontWeight: '500' },
  stepTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 6 },
  stepDescription: { fontSize: 14, lineHeight: 20 },
  dayItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 10 },
  dayEmoji: { fontSize: 24, marginRight: 12 },
  dayText: { fontSize: 14, flex: 1 },
  ctaButton: { borderRadius: 16, overflow: 'hidden' },
  ctaGradient: { paddingVertical: 18, alignItems: 'center' },
  ctaText: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  bottomPadding: { height: 40 },
});

export default CareerDetailScreen;
