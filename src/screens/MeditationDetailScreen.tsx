/**
 * Delayn't - Meditation Detail Screen
 * Shows detailed meditation session information with steps
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { MeditationSession } from '../data/discoverData';

const getLevelColor = (level: string) => {
  const colors: Record<string, string> = {
    beginner: '#10B981',
    intermediate: '#F59E0B',
    advanced: '#EF4444',
  };
  return colors[level] || '#6B7280';
};

const getCategoryGradient = (category: string): string[] => {
  const gradients: Record<string, string[]> = {
    breathing: ['#667eea', '#764ba2'],
    mindfulness: ['#f093fb', '#f5576c'],
    sleep: ['#4facfe', '#00f2fe'],
    stress: ['#43e97b', '#38f9d7'],
    focus: ['#fa709a', '#fee140'],
    gratitude: ['#a8edea', '#fed6e3'],
  };
  return gradients[category] || ['#667eea', '#764ba2'];
};

const MeditationDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { session } = route.params as { session: MeditationSession };
  const [currentStep, setCurrentStep] = useState(0);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleNextStep = () => {
    if (currentStep < session.steps.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={getCategoryGradient(session.category)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.emoji}>{session.emoji}</Text>
        <Text style={styles.title}>{session.title}</Text>
        <View style={styles.badges}>
          <View style={[styles.levelBadge, { backgroundColor: getLevelColor(session.level) }]}>
            <Text style={styles.levelText}>{session.level}</Text>
          </View>
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>⏱️ {session.duration}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{session.description}</Text>
        </View>

        {/* Benefits */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>✨ Benefits</Text>
          <View style={styles.benefitsList}>
            {session.benefits.map((benefit, index) => (
              <View key={index} style={[styles.benefitItem, { backgroundColor: theme.card }]}>
                <Text style={styles.benefitCheck}>✓</Text>
                <Text style={[styles.benefitText, { color: theme.text }]}>{benefit}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Steps Guide */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🧘 How to Practice</Text>
          
          {/* Step Progress */}
          <View style={styles.stepProgress}>
            {session.steps.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.stepDot, 
                  { backgroundColor: index <= currentStep ? getCategoryGradient(session.category)[0] : theme.surfaceSubtle }
                ]} 
              />
            ))}
          </View>

          {/* Current Step Card */}
          <View style={[styles.stepCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.stepNumber, { color: theme.primary }]}>Step {currentStep + 1} of {session.steps.length}</Text>
            <Text style={[styles.stepText, { color: theme.text }]}>{session.steps[currentStep]}</Text>
          </View>

          {/* Navigation Buttons */}
          <View style={styles.stepNavigation}>
            <TouchableOpacity 
              style={[styles.navButton, { backgroundColor: theme.surfaceSubtle, opacity: currentStep === 0 ? 0.5 : 1 }]} 
              onPress={handlePrevStep}
              disabled={currentStep === 0}
            >
              <Text style={[styles.navButtonText, { color: theme.text }]}>← Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.navButton, { opacity: currentStep === session.steps.length - 1 ? 0.5 : 1 }]} 
              onPress={handleNextStep}
              disabled={currentStep === session.steps.length - 1}
            >
              <LinearGradient colors={getCategoryGradient(session.category)} style={styles.navButtonGradient}>
                <Text style={styles.navButtonTextWhite}>Next →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* All Steps Reference */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>📋 All Steps</Text>
          {session.steps.map((step, index) => (
            <TouchableOpacity 
              key={index} 
              style={[
                styles.allStepsItem, 
                { backgroundColor: theme.card },
                index === currentStep && { borderColor: theme.primary, borderWidth: 2 }
              ]}
              onPress={() => { setCurrentStep(index); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
            >
              <View style={[styles.allStepsNumber, { backgroundColor: index <= currentStep ? theme.primary : theme.surfaceSubtle }]}>
                <Text style={[styles.allStepsNumberText, { color: index <= currentStep ? '#FFFFFF' : theme.text }]}>{index + 1}</Text>
              </View>
              <Text style={[styles.allStepsText, { color: theme.text }]}>{step}</Text>
            </TouchableOpacity>
          ))}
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
  badges: { flexDirection: 'row', gap: 10, marginTop: 12 },
  levelBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  levelText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  durationBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  durationText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600' },
  scrollView: { flex: 1 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 26 },
  benefitsList: { gap: 10 },
  benefitItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12 },
  benefitCheck: { fontSize: 16, color: '#10B981', fontWeight: 'bold', marginRight: 12 },
  benefitText: { fontSize: 15, flex: 1 },
  stepProgress: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
  stepDot: { width: 10, height: 10, borderRadius: 5 },
  stepCard: { borderRadius: 20, padding: 24, alignItems: 'center', minHeight: 140, justifyContent: 'center' },
  stepNumber: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  stepText: { fontSize: 18, textAlign: 'center', lineHeight: 28 },
  stepNavigation: { flexDirection: 'row', gap: 12, marginTop: 20 },
  navButton: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  navButtonGradient: { paddingVertical: 14, alignItems: 'center' },
  navButtonText: { fontSize: 15, fontWeight: '600', textAlign: 'center', paddingVertical: 14 },
  navButtonTextWhite: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  allStepsItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, marginBottom: 10 },
  allStepsNumber: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  allStepsNumberText: { fontSize: 14, fontWeight: 'bold' },
  allStepsText: { fontSize: 14, flex: 1, lineHeight: 20 },
  bottomPadding: { height: 40 },
});

export default MeditationDetailScreen;
