/**
 * Delayn't - Category List Screen
 * Shows all items in a specific category (Meditation, Countries, Study, Career)
 */

import React from 'react';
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
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { 
  COUNTRIES, 
  MEDITATION_SESSIONS, 
  STUDY_TOPICS, 
  CAREER_PATHS,
  Country,
  MeditationSession,
  StudyTopic,
  CareerPath
} from '../data/discoverData';

const { width } = Dimensions.get('window');

interface CategoryConfig {
  title: string;
  emoji: string;
  gradient: string[];
  description: string;
}

const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  meditation: { title: 'Meditation', emoji: '🧘', gradient: ['#667eea', '#764ba2'], description: 'Find your inner peace' },
  explore: { title: 'Explore the World', emoji: '🌍', gradient: ['#f093fb', '#f5576c'], description: 'Discover amazing places' },
  study: { title: 'Study', emoji: '📚', gradient: ['#4facfe', '#00f2fe'], description: 'Learn something new' },
  career: { title: 'Career', emoji: '💼', gradient: ['#43e97b', '#38f9d7'], description: 'Build your future' },
};

// Country List Item
const CountryListItem = ({ country, onPress, theme }: { country: Country; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.listItem, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.listItemEmoji}>{country.flag}</Text>
    <View style={styles.listItemContent}>
      <Text style={[styles.listItemTitle, { color: theme.text }]}>{country.name}</Text>
      <Text style={[styles.listItemSubtitle, { color: theme.textSecondary }]} numberOfLines={1}>{country.capital} • {country.language}</Text>
    </View>
    <Text style={[styles.listItemArrow, { color: theme.textTertiary }]}>→</Text>
  </TouchableOpacity>
);

// Meditation List Item
const MeditationListItem = ({ session, onPress, theme }: { session: MeditationSession; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.listItem, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.listItemEmoji}>{session.emoji}</Text>
    <View style={styles.listItemContent}>
      <Text style={[styles.listItemTitle, { color: theme.text }]}>{session.title}</Text>
      <Text style={[styles.listItemSubtitle, { color: theme.textSecondary }]}>{session.duration} • {session.level}</Text>
    </View>
    <Text style={[styles.listItemArrow, { color: theme.textTertiary }]}>→</Text>
  </TouchableOpacity>
);

// Study List Item
const StudyListItem = ({ topic, onPress, theme }: { topic: StudyTopic; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.listItem, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.listItemEmoji}>{topic.emoji}</Text>
    <View style={styles.listItemContent}>
      <Text style={[styles.listItemTitle, { color: theme.text }]}>{topic.title}</Text>
      <Text style={[styles.listItemSubtitle, { color: theme.textSecondary }]}>{topic.timeToLearn}</Text>
    </View>
    <Text style={[styles.listItemArrow, { color: theme.textTertiary }]}>→</Text>
  </TouchableOpacity>
);

// Career List Item
const CareerListItem = ({ career, onPress, theme }: { career: CareerPath; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.listItem, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.listItemEmoji}>{career.emoji}</Text>
    <View style={styles.listItemContent}>
      <Text style={[styles.listItemTitle, { color: theme.text }]}>{career.title}</Text>
      <View style={styles.careerMeta}>
        <Text style={[styles.listItemSubtitle, { color: theme.primary }]}>{career.salaryRange}</Text>
        <View style={[styles.demandBadge, { backgroundColor: career.demandLevel === 'high' ? '#10B981' : '#F59E0B' }]}>
          <Text style={styles.demandText}>{career.demandLevel === 'high' ? '🔥' : '📈'}</Text>
        </View>
      </View>
    </View>
    <Text style={[styles.listItemArrow, { color: theme.textTertiary }]}>→</Text>
  </TouchableOpacity>
);

const CategoryListScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { categoryId } = route.params as { categoryId: string };
  const config = CATEGORY_CONFIG[categoryId];

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleCountryPress = (country: Country) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('CountryDetail', { country });
  };

  const handleMeditationPress = (session: MeditationSession) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('MeditationDetail', { session });
  };

  const handleStudyPress = (topic: StudyTopic) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('StudyDetail', { topic });
  };

  const handleCareerPress = (career: CareerPath) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('CareerDetail', { career });
  };

  const renderContent = () => {
    switch (categoryId) {
      case 'meditation':
        return MEDITATION_SESSIONS.map((session) => (
          <MeditationListItem key={session.id} session={session} onPress={() => handleMeditationPress(session)} theme={theme} />
        ));
      case 'explore':
        return COUNTRIES.map((country) => (
          <CountryListItem key={country.id} country={country} onPress={() => handleCountryPress(country)} theme={theme} />
        ));
      case 'study':
        return STUDY_TOPICS.map((topic) => (
          <StudyListItem key={topic.id} topic={topic} onPress={() => handleStudyPress(topic)} theme={theme} />
        ));
      case 'career':
        return CAREER_PATHS.map((career) => (
          <CareerListItem key={career.id} career={career} onPress={() => handleCareerPress(career)} theme={theme} />
        ));
      default:
        return null;
    }
  };

  const getItemCount = () => {
    switch (categoryId) {
      case 'meditation': return MEDITATION_SESSIONS.length;
      case 'explore': return COUNTRIES.length;
      case 'study': return STUDY_TOPICS.length;
      case 'career': return CAREER_PATHS.length;
      default: return 0;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={config?.gradient || ['#667eea', '#764ba2']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.emoji}>{config?.emoji}</Text>
        <Text style={styles.title}>{config?.title}</Text>
        <Text style={styles.subtitle}>{config?.description}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{getItemCount()} items</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContainer}>
        {renderContent()}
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
  emoji: { fontSize: 48, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  countBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 12 },
  countText: { fontSize: 13, color: '#FFFFFF', fontWeight: '600' },
  scrollView: { flex: 1 },
  listContainer: { padding: 20 },
  listItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  listItemEmoji: { fontSize: 36, marginRight: 14 },
  listItemContent: { flex: 1 },
  listItemTitle: { fontSize: 17, fontWeight: '600', marginBottom: 4 },
  listItemSubtitle: { fontSize: 13 },
  listItemArrow: { fontSize: 20, fontWeight: '600' },
  careerMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  demandBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  demandText: { fontSize: 12 },
  bottomPadding: { height: 40 },
});

export default CategoryListScreen;
