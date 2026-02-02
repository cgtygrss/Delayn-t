/**
 * Delayn't - Finance Detail Screen
 * Shows detailed personal finance tips with action items
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { FinanceTip } from '../data/discoverData';

const { width } = Dimensions.get('window');

const getDifficultyColor = (difficulty: string) => {
  const colors: Record<string, string> = {
    beginner: '#10B981',
    intermediate: '#F59E0B',
    advanced: '#EF4444',
  };
  return colors[difficulty] || '#6B7280';
};

const getCategoryGradient = (category: string): string[] => {
  const gradients: Record<string, string[]> = {
    budgeting: ['#11998e', '#38ef7d'],
    investing: ['#4facfe', '#00f2fe'],
    saving: ['#667eea', '#764ba2'],
    debt: ['#EF4444', '#F97316'],
    income: ['#F59E0B', '#FBBF24'],
  };
  return gradients[category] || ['#11998e', '#38ef7d'];
};

const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    budgeting: 'pie-chart-outline',
    investing: 'trending-up-outline',
    saving: 'wallet-outline',
    debt: 'card-outline',
    income: 'cash-outline',
  };
  return icons[category] || 'cash-outline';
};

const FinanceDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { tip } = route.params as { tip: FinanceTip };
  const [completedActions, setCompletedActions] = useState<number[]>([]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const toggleAction = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (completedActions.includes(index)) {
      setCompletedActions(completedActions.filter(i => i !== index));
    } else {
      setCompletedActions([...completedActions, index]);
    }
  };

  const progressPercentage = (completedActions.length / tip.actionItems.length) * 100;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={getCategoryGradient(tip.category)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.emoji}>{tip.emoji}</Text>
          <Text style={styles.title}>{tip.title}</Text>
          
          <View style={styles.badges}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(tip.difficulty) }]}>
              <Text style={styles.difficultyText}>{tip.difficulty}</Text>
            </View>
            <View style={styles.readTimeBadge}>
              <Ionicons name="time-outline" size={14} color="#FFF" />
              <Text style={styles.readTimeText}>{tip.readTime} read</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Ionicons name={getCategoryIcon(tip.category) as any} size={14} color="#FFF" />
              <Text style={styles.categoryText}>{tip.category}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{tip.description}</Text>
        </View>

        {/* Key Points */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            <Ionicons name="bulb-outline" size={18} color={theme.primary} /> Key Points
          </Text>
          <View style={styles.keyPointsList}>
            {tip.keyPoints.map((point, index) => (
              <View key={index} style={[styles.keyPointItem, { backgroundColor: theme.card }]}>
                <View style={[styles.keyPointNumber, { backgroundColor: theme.primaryLight }]}>
                  <Text style={[styles.keyPointNumberText, { color: theme.primary }]}>{index + 1}</Text>
                </View>
                <Text style={[styles.keyPointText, { color: theme.text }]}>{point}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Items */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              <Ionicons name="checkbox-outline" size={18} color={theme.primary} /> Action Items
            </Text>
            <Text style={[styles.progressText, { color: theme.textSecondary }]}>
              {completedActions.length}/{tip.actionItems.length} completed
            </Text>
          </View>
          
          {/* Progress Bar */}
          <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  backgroundColor: theme.success,
                  width: `${progressPercentage}%` 
                }
              ]} 
            />
          </View>
          
          <View style={styles.actionsList}>
            {tip.actionItems.map((action, index) => {
              const isCompleted = completedActions.includes(index);
              return (
                <TouchableOpacity 
                  key={index} 
                  style={[
                    styles.actionItem, 
                    { backgroundColor: theme.card },
                    isCompleted && { backgroundColor: theme.success + '20' }
                  ]}
                  onPress={() => toggleAction(index)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.checkbox, 
                    { borderColor: isCompleted ? theme.success : theme.border },
                    isCompleted && { backgroundColor: theme.success }
                  ]}>
                    {isCompleted && <Ionicons name="checkmark" size={16} color="#FFF" />}
                  </View>
                  <Text style={[
                    styles.actionText, 
                    { color: theme.text },
                    isCompleted && { textDecorationLine: 'line-through', opacity: 0.7 }
                  ]}>
                    {action}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Resources */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            <Ionicons name="link-outline" size={18} color={theme.primary} /> Recommended Resources
          </Text>
          <View style={styles.resourcesList}>
            {tip.resources.map((resource, index) => (
              <View key={index} style={[styles.resourceItem, { backgroundColor: theme.card }]}>
                <Ionicons name="open-outline" size={18} color={theme.primary} />
                <Text style={[styles.resourceText, { color: theme.text }]}>{resource}</Text>
                <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
              </View>
            ))}
          </View>
        </View>

        {/* Motivational Card */}
        <View style={styles.section}>
          <LinearGradient 
            colors={getCategoryGradient(tip.category)} 
            start={{ x: 0, y: 0 }} 
            end={{ x: 1, y: 1 }}
            style={styles.motivationCard}
          >
            <Ionicons name="rocket-outline" size={32} color="#FFF" />
            <Text style={styles.motivationTitle}>Start Today!</Text>
            <Text style={styles.motivationText}>
              Small steps lead to big changes. Complete the action items above to take control of your finances.
            </Text>
          </LinearGradient>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  headerContent: { alignItems: 'center' },
  emoji: { fontSize: 56, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#FFF', textAlign: 'center', marginBottom: 16 },
  badges: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  difficultyBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  difficultyText: { color: '#FFF', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  readTimeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 4 },
  readTimeText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 4 },
  categoryText: { color: '#FFF', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  scrollView: { flex: 1 },
  section: { padding: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 24 },
  keyPointsList: { gap: 10 },
  keyPointItem: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, borderRadius: 16, gap: 12 },
  keyPointNumber: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  keyPointNumberText: { fontSize: 14, fontWeight: '700' },
  keyPointText: { fontSize: 15, flex: 1, lineHeight: 22 },
  progressText: { fontSize: 13 },
  progressBar: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 4 },
  actionsList: { gap: 10 },
  actionItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, gap: 14 },
  checkbox: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 15, flex: 1, lineHeight: 22 },
  resourcesList: { gap: 10 },
  resourceItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, gap: 12 },
  resourceText: { fontSize: 15, flex: 1, fontWeight: '500' },
  motivationCard: { padding: 24, borderRadius: 20, alignItems: 'center' },
  motivationTitle: { color: '#FFF', fontSize: 22, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  motivationText: { color: 'rgba(255,255,255,0.9)', fontSize: 14, textAlign: 'center', lineHeight: 20 },
});

export default FinanceDetailScreen;
