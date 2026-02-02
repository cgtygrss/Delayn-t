/**
 * Delayn't - Discover Screen
 * Main hub for Meditation, Explore the World, Study, and Career sections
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
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { COUNTRIES, MEDITATION_SESSIONS, STUDY_TOPICS, CAREER_PATHS, FITNESS_WORKOUTS, FINANCE_TIPS, Country, MeditationSession, StudyTopic, CareerPath, FitnessWorkout, FinanceTip } from '../data/discoverData';

const { width } = Dimensions.get('window');

interface DiscoverCategory {
  id: string;
  title: string;
  emoji: string;
  gradient: string[];
  description: string;
}

const CATEGORIES: DiscoverCategory[] = [
  { id: 'meditation', title: 'Meditation', emoji: '🧘', gradient: ['#667eea', '#764ba2'], description: 'Find your inner peace' },
  { id: 'explore', title: 'Explore the World', emoji: '🌍', gradient: ['#f093fb', '#f5576c'], description: 'Discover new places' },
  { id: 'study', title: 'Study', emoji: '📚', gradient: ['#4facfe', '#00f2fe'], description: 'Learn something new' },
  { id: 'career', title: 'Career', emoji: '💼', gradient: ['#43e97b', '#38f9d7'], description: 'Build your future' },
  { id: 'fitness', title: 'Fitness', emoji: '💪', gradient: ['#FF6B35', '#FF4D7D'], description: 'Stay fit & healthy' },
  { id: 'finance', title: 'Personal Finance', emoji: '💰', gradient: ['#11998e', '#38ef7d'], description: 'Master your money' },
];

// Category Header Component
const CategoryHeader = ({ category, onPress, theme }: { category: DiscoverCategory; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
    <LinearGradient colors={category.gradient as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.categoryHeader}>
      <View style={styles.categoryHeaderContent}>
        <Text style={styles.categoryEmoji}>{category.emoji}</Text>
        <View style={styles.categoryTextContainer}>
          <Text style={styles.categoryTitle}>{category.title}</Text>
          <Text style={styles.categoryDescription}>{category.description}</Text>
        </View>
      </View>
      <Text style={styles.categoryArrow}>→</Text>
    </LinearGradient>
  </TouchableOpacity>
);

// Country Card Component
const CountryCard = ({ country, onPress, theme }: { country: Country; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.countryCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.countryFlag}>{country.flag}</Text>
    <Text style={[styles.countryName, { color: theme.text }]} numberOfLines={1}>{country.name}</Text>
  </TouchableOpacity>
);

// Meditation Card Component
const MeditationCard = ({ session, onPress, theme }: { session: MeditationSession; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.meditationCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.meditationEmoji}>{session.emoji}</Text>
    <Text style={[styles.meditationTitle, { color: theme.text }]} numberOfLines={2}>{session.title}</Text>
    <Text style={[styles.meditationDuration, { color: theme.textTertiary }]}>{session.duration}</Text>
  </TouchableOpacity>
);

// Study Card Component
const StudyCard = ({ topic, onPress, theme }: { topic: StudyTopic; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.studyCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.studyEmoji}>{topic.emoji}</Text>
    <Text style={[styles.studyTitle, { color: theme.text }]} numberOfLines={2}>{topic.title}</Text>
    <Text style={[styles.studyTime, { color: theme.textTertiary }]}>{topic.timeToLearn}</Text>
  </TouchableOpacity>
);

// Career Card Component
const CareerCard = ({ career, onPress, theme }: { career: CareerPath; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.careerCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.careerHeader}>
      <Text style={styles.careerEmoji}>{career.emoji}</Text>
      <View style={[styles.demandBadge, { backgroundColor: career.demandLevel === 'high' ? '#10B981' : '#F59E0B' }]}>
        <Text style={styles.demandText}>{career.demandLevel === 'high' ? '🔥 High Demand' : '📈 Growing'}</Text>
      </View>
    </View>
    <Text style={[styles.careerTitle, { color: theme.text }]}>{career.title}</Text>
    <Text style={[styles.careerSalary, { color: theme.primary }]}>{career.salaryRange}</Text>
  </TouchableOpacity>
);

// Fitness Card Component
const FitnessCard = ({ workout, onPress, theme }: { workout: FitnessWorkout; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.fitnessCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.fitnessHeader}>
      <Text style={styles.fitnessEmoji}>{workout.emoji}</Text>
      <View style={[styles.difficultyBadge, { backgroundColor: workout.difficulty === 'beginner' ? '#10B981' : workout.difficulty === 'intermediate' ? '#F59E0B' : '#EF4444' }]}>
        <Text style={styles.difficultyText}>{workout.difficulty}</Text>
      </View>
    </View>
    <Text style={[styles.fitnessTitle, { color: theme.text }]} numberOfLines={2}>{workout.title}</Text>
    <View style={styles.fitnessInfo}>
      <Text style={[styles.fitnessDetail, { color: theme.textSecondary }]}>{workout.duration}</Text>
      <Text style={[styles.fitnessCal, { color: theme.primary }]}>{workout.caloriesBurn}</Text>
    </View>
  </TouchableOpacity>
);

// Finance Card Component
const FinanceCard = ({ tip, onPress, theme }: { tip: FinanceTip; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity style={[styles.financeCard, { backgroundColor: theme.card }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.financeEmoji}>{tip.emoji}</Text>
    <Text style={[styles.financeTitle, { color: theme.text }]} numberOfLines={2}>{tip.title}</Text>
    <Text style={[styles.financeTime, { color: theme.textSecondary }]}>{tip.readTime} read</Text>
  </TouchableOpacity>
);

const DiscoverScreen = ({ navigation }: { navigation?: any }) => {
  const { theme, isDark } = useTheme();

  const handleCountryPress = (country: Country) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('CountryDetail', { country });
  };

  const handleMeditationPress = (session: MeditationSession) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('MeditationDetail', { session });
  };

  const handleStudyPress = (topic: StudyTopic) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('StudyDetail', { topic });
  };

  const handleCareerPress = (career: CareerPath) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('CareerDetail', { career });
  };

  const handleFitnessPress = (workout: FitnessWorkout) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('FitnessDetail', { workout });
  };

  const handleFinancePress = (tip: FinanceTip) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.navigate('FinanceDetail', { tip });
  };

  const handleCategoryPress = (categoryId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation?.navigate('CategoryList', { categoryId });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Discover</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Explore, learn, and grow</Text>
        </View>

        {/* Meditation Section */}
        <View style={styles.section}>
          <CategoryHeader 
            category={CATEGORIES[0]} 
            onPress={() => handleCategoryPress('meditation')} 
            theme={theme} 
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {MEDITATION_SESSIONS.slice(0, 6).map((session) => (
              <MeditationCard 
                key={session.id} 
                session={session} 
                onPress={() => handleMeditationPress(session)} 
                theme={theme} 
              />
            ))}
          </ScrollView>
        </View>

        {/* Explore the World Section */}
        <View style={styles.section}>
          <CategoryHeader 
            category={CATEGORIES[1]} 
            onPress={() => handleCategoryPress('explore')} 
            theme={theme} 
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {COUNTRIES.map((country) => (
              <CountryCard 
                key={country.id} 
                country={country} 
                onPress={() => handleCountryPress(country)} 
                theme={theme} 
              />
            ))}
          </ScrollView>
        </View>

        {/* Study Section */}
        <View style={styles.section}>
          <CategoryHeader 
            category={CATEGORIES[2]} 
            onPress={() => handleCategoryPress('study')} 
            theme={theme} 
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {STUDY_TOPICS.map((topic) => (
              <StudyCard 
                key={topic.id} 
                topic={topic} 
                onPress={() => handleStudyPress(topic)} 
                theme={theme} 
              />
            ))}
          </ScrollView>
        </View>

        {/* Career Section */}
        <View style={styles.section}>
          <CategoryHeader 
            category={CATEGORIES[3]} 
            onPress={() => handleCategoryPress('career')} 
            theme={theme} 
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {CAREER_PATHS.map((career) => (
              <CareerCard 
                key={career.id} 
                career={career} 
                onPress={() => handleCareerPress(career)} 
                theme={theme} 
              />
            ))}
          </ScrollView>
        </View>

        {/* Fitness Section */}
        <View style={styles.section}>
          <CategoryHeader 
            category={CATEGORIES[4]} 
            onPress={() => handleCategoryPress('fitness')} 
            theme={theme} 
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {FITNESS_WORKOUTS.map((workout) => (
              <FitnessCard 
                key={workout.id} 
                workout={workout} 
                onPress={() => handleFitnessPress(workout)} 
                theme={theme} 
              />
            ))}
          </ScrollView>
        </View>

        {/* Finance Section */}
        <View style={styles.section}>
          <CategoryHeader 
            category={CATEGORIES[5]} 
            onPress={() => handleCategoryPress('finance')} 
            theme={theme} 
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            {FINANCE_TIPS.map((tip) => (
              <FinanceCard 
                key={tip.id} 
                tip={tip} 
                onPress={() => handleFinancePress(tip)} 
                theme={theme} 
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold' },
  subtitle: { fontSize: 16, marginTop: 4 },
  section: { marginBottom: 24 },
  categoryHeader: { marginHorizontal: 20, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  categoryHeaderContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  categoryEmoji: { fontSize: 32, marginRight: 12 },
  categoryTextContainer: { flex: 1 },
  categoryTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  categoryDescription: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  categoryArrow: { fontSize: 24, color: '#FFFFFF', fontWeight: 'bold' },
  horizontalScroll: { paddingHorizontal: 20, gap: 12 },
  // Country Cards
  countryCard: { width: 100, height: 120, borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  countryFlag: { fontSize: 40, marginBottom: 8 },
  countryName: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  // Meditation Cards
  meditationCard: { width: 140, height: 150, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  meditationEmoji: { fontSize: 36, marginBottom: 8 },
  meditationTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  meditationDuration: { fontSize: 12, marginTop: 'auto' },
  // Study Cards
  studyCard: { width: 140, height: 150, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  studyEmoji: { fontSize: 36, marginBottom: 8 },
  studyTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  studyTime: { fontSize: 11, marginTop: 'auto' },
  // Career Cards
  careerCard: { width: 180, height: 150, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  careerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  careerEmoji: { fontSize: 32 },
  demandBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  demandText: { fontSize: 10, color: '#FFFFFF', fontWeight: '600' },
  careerTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  careerSalary: { fontSize: 12, fontWeight: '500', marginTop: 'auto' },
  // Fitness Cards
  fitnessCard: { width: 160, height: 160, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  fitnessHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  fitnessEmoji: { fontSize: 32 },
  difficultyBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  difficultyText: { fontSize: 9, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  fitnessTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  fitnessInfo: { marginTop: 'auto' },
  fitnessDetail: { fontSize: 12, marginBottom: 2 },
  fitnessCal: { fontSize: 11, fontWeight: '500' },
  // Finance Cards
  financeCard: { width: 140, height: 140, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  financeEmoji: { fontSize: 36, marginBottom: 8 },
  financeTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  financeTime: { fontSize: 11, marginTop: 'auto' },
  bottomPadding: { height: 100 },
});

export default DiscoverScreen;
