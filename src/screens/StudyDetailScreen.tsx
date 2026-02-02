/**
 * Delayn't - Study Detail Screen
 * Shows detailed study topic information with resources and tips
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
import { StudyTopic, StudyResource } from '../data/discoverData';
import { StorageService, Goal } from '../services/storage';

const getResourceTypeEmoji = (type: string) => {
  const emojis: Record<string, string> = {
    book: '📖',
    course: '🎓',
    practice: '💪',
    community: '👥',
  };
  return emojis[type] || '📌';
};

const getResourceTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    book: '#FF6B35',
    course: '#FFC233',
    practice: '#10B981',
    community: '#F59E0B',
  };
  return colors[type] || '#6B7280';
};

const getCategoryGradient = (category: string): string[] => {
  const gradients: Record<string, string[]> = {
    languages: ['#667eea', '#764ba2'],
    science: ['#11998e', '#38ef7d'],
    math: ['#ee0979', '#ff6a00'],
    arts: ['#f093fb', '#f5576c'],
    technology: ['#4facfe', '#00f2fe'],
    business: ['#43e97b', '#38f9d7'],
    'personal-development': ['#fa709a', '#fee140'],
  };
  return gradients[category] || ['#667eea', '#764ba2'];
};

// Resource Card Component
const ResourceCard = ({ resource, theme }: { resource: StudyResource; theme: ThemeColors }) => (
  <View style={[styles.resourceCard, { backgroundColor: theme.card }]}>
    <View style={[styles.resourceIcon, { backgroundColor: getResourceTypeColor(resource.type) }]}>
      <Text style={styles.resourceIconText}>{getResourceTypeEmoji(resource.type)}</Text>
    </View>
    <View style={styles.resourceContent}>
      <View style={styles.resourceHeader}>
        <Text style={[styles.resourceTitle, { color: theme.text }]}>{resource.title}</Text>
        <View style={[styles.resourceTypeBadge, { backgroundColor: theme.surfaceSubtle }]}>
          <Text style={[styles.resourceTypeText, { color: theme.textTertiary }]}>{resource.type}</Text>
        </View>
      </View>
      <Text style={[styles.resourceDescription, { color: theme.textSecondary }]}>{resource.description}</Text>
    </View>
  </View>
);

const StudyDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { topic } = route.params as { topic: StudyTopic };
  const [isAdding, setIsAdding] = React.useState(false);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleStartLearning = async () => {
    if (isAdding) return;
    setIsAdding(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Create new goal from topic
    const now = new Date().toISOString();
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: `Learn ${topic.title}`,
      description: `Mastering ${topic.title}. ${topic.description}`,
      category: 'education',
      priority: 'high',
      lastProgressUpdate: now,
      progress: 0,
      createdAt: now,
      isCompleted: false,
      milestones: [],
    };

    await StorageService.addGoal(newGoal);
    setIsAdding(false);
    
    Alert.alert(
      'Goal Added!', 
      `"${topic.title}" has been added to your goals.`,
      [
        { text: 'Go to Goals', onPress: () => navigation.navigate('HomeTab') },
        { text: 'Stay Here', style: 'cancel' }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={getCategoryGradient(topic.category)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.emoji}>{topic.emoji}</Text>
        <Text style={styles.title}>{topic.title}</Text>
        <View style={styles.timeBadge}>
          <Text style={styles.timeText}>⏱️ {topic.timeToLearn}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{topic.description}</Text>
        </View>

        {/* Resources */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>📚 Resources to Get Started</Text>
          {topic.resources.map((resource, index) => (
            <ResourceCard key={index} resource={resource} theme={theme} />
          ))}
        </View>

        {/* Tips */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>💡 Pro Tips</Text>
          {topic.tips.map((tip, index) => (
            <View key={index} style={[styles.tipCard, { backgroundColor: theme.card }]}>
              <LinearGradient colors={getCategoryGradient(topic.category)} style={styles.tipNumber}>
                <Text style={styles.tipNumberText}>{index + 1}</Text>
              </LinearGradient>
              <Text style={[styles.tipText, { color: theme.text }]}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* Start Learning CTA */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.ctaButton} 
            onPress={handleStartLearning}
            disabled={isAdding}
          >
            <LinearGradient colors={getCategoryGradient(topic.category)} style={styles.ctaGradient}>
              <Text style={styles.ctaText}>
                {isAdding ? 'Adding...' : '🚀 Start Learning Today!'}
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
  timeBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginTop: 12 },
  timeText: { fontSize: 13, color: '#FFFFFF', fontWeight: '600' },
  scrollView: { flex: 1 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 26 },
  resourceCard: { flexDirection: 'row', padding: 16, borderRadius: 16, marginBottom: 12 },
  resourceIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  resourceIconText: { fontSize: 24 },
  resourceContent: { flex: 1 },
  resourceHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  resourceTitle: { fontSize: 16, fontWeight: 'bold', flex: 1 },
  resourceTypeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  resourceTypeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  resourceDescription: { fontSize: 14, lineHeight: 20 },
  tipCard: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, borderRadius: 12, marginBottom: 10 },
  tipNumber: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  tipNumberText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  tipText: { flex: 1, fontSize: 15, lineHeight: 22 },
  ctaButton: { borderRadius: 16, overflow: 'hidden' },
  ctaGradient: { paddingVertical: 18, alignItems: 'center' },
  ctaText: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  bottomPadding: { height: 40 },
});

export default StudyDetailScreen;
