/**
 * Delayn't - Fitness Detail Screen
 * Shows detailed workout information with exercises
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { FitnessWorkout } from '../data/discoverData';
import { StorageService, Goal } from '../services/storage';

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
    strength: ['#FF6B35', '#FF4D7D'],
    cardio: ['#EF4444', '#F97316'],
    flexibility: ['#8B5CF6', '#A855F7'],
    hiit: ['#F59E0B', '#EF4444'],
    yoga: ['#10B981', '#14B8A6'],
  };
  return gradients[category] || ['#FF6B35', '#FF4D7D'];
};

const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    strength: 'barbell-outline',
    cardio: 'heart-outline',
    flexibility: 'body-outline',
    hiit: 'flame-outline',
    yoga: 'leaf-outline',
  };
  return icons[category] || 'fitness-outline';
};

const FitnessDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { workout } = route.params as { workout: FitnessWorkout };
  const [currentExercise, setCurrentExercise] = useState(0);
  const [isWorkoutStarted, setIsWorkoutStarted] = useState(false);
  const [isAdding, setIsAdding] = React.useState(false);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleStartWorkout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsWorkoutStarted(true);
    setCurrentExercise(0);
  };

  const handleNextExercise = () => {
    if (currentExercise < workout.exercises.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setCurrentExercise(currentExercise + 1);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsWorkoutStarted(false);
    }
  };

  const handlePrevExercise = () => {
    if (currentExercise > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentExercise(currentExercise - 1);
    }
  };

  const handleAddToGoals = async () => {
    if (isAdding) return;
    setIsAdding(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Create new goal from workout
    const now = new Date().toISOString();
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: `${workout.title} Routine`,
      description: `Committing to ${workout.title}. ${workout.description}`,
      category: 'health',
      priority: 'medium',
      lastProgressUpdate: now,
      progress: 0,
      createdAt: now,
      isCompleted: false,
      milestones: [],
    };

    await StorageService.addGoal(newGoal);
    setIsAdding(false);
    
    Alert.alert(
      'Workout Added!', 
      `"${workout.title}" has been added to your goals.`,
      [
        { text: 'Let\'s Go', onPress: () => navigation.navigate('HomeTab') },
        { text: 'Later', style: 'cancel' }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={getCategoryGradient(workout.category)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.emoji}>{workout.emoji}</Text>
          <Text style={styles.title}>{workout.title}</Text>
          
          <View style={styles.badges}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(workout.difficulty) }]}>
              <Text style={styles.difficultyText}>{workout.difficulty}</Text>
            </View>
            <View style={styles.durationBadge}>
              <Ionicons name="time-outline" size={14} color="#FFF" />
              <Text style={styles.durationText}>{workout.duration}</Text>
            </View>
            <View style={styles.calorieBadge}>
              <Ionicons name="flame-outline" size={14} color="#FFF" />
              <Text style={styles.calorieText}>{workout.caloriesBurn}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{workout.description}</Text>
        </View>

        {/* Equipment Needed */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            <Ionicons name="construct-outline" size={18} color={theme.primary} /> Equipment
          </Text>
          <View style={styles.equipmentList}>
            {workout.equipment.map((item, index) => (
              <View key={index} style={[styles.equipmentItem, { backgroundColor: theme.card }]}>
                <Text style={[styles.equipmentText, { color: theme.text }]}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Benefits */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            <Ionicons name="sparkles-outline" size={18} color={theme.primary} /> Benefits
          </Text>
          <View style={styles.benefitsList}>
            {workout.benefits.map((benefit, index) => (
              <View key={index} style={[styles.benefitItem, { backgroundColor: theme.card }]}>
                <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                <Text style={[styles.benefitText, { color: theme.text }]}>{benefit}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Exercises */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            <Ionicons name="list-outline" size={18} color={theme.primary} /> Exercises ({workout.exercises.length})
          </Text>
          
          {isWorkoutStarted ? (
            // Active workout mode
            <View style={[styles.activeExercise, { backgroundColor: theme.card }]}>
              <View style={styles.exerciseProgress}>
                <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                  Exercise {currentExercise + 1} of {workout.exercises.length}
                </Text>
                <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        backgroundColor: theme.primary,
                        width: `${((currentExercise + 1) / workout.exercises.length) * 100}%` 
                      }
                    ]} 
                  />
                </View>
              </View>
              
              <Text style={[styles.currentExerciseName, { color: theme.text }]}>
                {workout.exercises[currentExercise].name}
              </Text>
              
              <View style={styles.exerciseDetails}>
                <View style={[styles.detailBox, { backgroundColor: theme.primaryLight }]}>
                  <Ionicons name="repeat-outline" size={24} color={theme.primary} />
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Reps</Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {workout.exercises[currentExercise].reps}
                  </Text>
                </View>
                <View style={[styles.detailBox, { backgroundColor: theme.primaryLight }]}>
                  <Ionicons name="pause-outline" size={24} color={theme.primary} />
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Rest</Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {workout.exercises[currentExercise].rest}
                  </Text>
                </View>
              </View>
              
              <View style={styles.exerciseNav}>
                <TouchableOpacity 
                  style={[styles.navButton, { opacity: currentExercise === 0 ? 0.5 : 1 }]}
                  onPress={handlePrevExercise}
                  disabled={currentExercise === 0}
                >
                  <Ionicons name="chevron-back" size={24} color={theme.text} />
                  <Text style={[styles.navButtonText, { color: theme.text }]}>Previous</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.nextButton}
                  onPress={handleNextExercise}
                >
                  <LinearGradient 
                    colors={getCategoryGradient(workout.category)} 
                    style={styles.nextButtonGradient}
                  >
                    <Text style={styles.nextButtonText}>
                      {currentExercise === workout.exercises.length - 1 ? 'Finish!' : 'Next'}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#FFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            // Exercise list preview
            workout.exercises.map((exercise, index) => (
              <View key={index} style={[styles.exerciseItem, { backgroundColor: theme.card }]}>
                <View style={[styles.exerciseNumber, { backgroundColor: theme.primaryLight }]}>
                  <Text style={[styles.exerciseNumberText, { color: theme.primary }]}>{index + 1}</Text>
                </View>
                <View style={styles.exerciseInfo}>
                  <Text style={[styles.exerciseName, { color: theme.text }]}>{exercise.name}</Text>
                  <Text style={[styles.exerciseMeta, { color: theme.textSecondary }]}>
                    {exercise.reps} • Rest: {exercise.rest}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Start Workout Button */}
      {!isWorkoutStarted && (
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.ctaButton} 
            onPress={handleStartWorkout}
          >
            <LinearGradient colors={getCategoryGradient(workout.category)} style={styles.ctaGradient}>
              <Text style={styles.ctaText}>▶️ Start Workout Now</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.secondaryButton, { borderColor: theme.border, marginTop: 12 }]} 
            onPress={handleAddToGoals}
            disabled={isAdding}
          >
            <Text style={[styles.secondaryButtonText, { color: theme.text }]}>
              {isAdding ? 'Adding...' : 'Of Add to My Goals'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
  badges: { flexDirection: 'row', gap: 10 },
  difficultyBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  difficultyText: { color: '#FFF', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  durationBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 4 },
  durationText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  calorieBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, gap: 4 },
  calorieText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  scrollView: { flex: 1 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 24 },
  equipmentList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  equipmentItem: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  equipmentText: { fontSize: 14, fontWeight: '500' },
  benefitsList: { gap: 10 },
  benefitItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, gap: 12 },
  benefitText: { fontSize: 14, flex: 1 },
  exerciseItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 10 },
  exerciseNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  exerciseNumberText: { fontSize: 16, fontWeight: '700' },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  exerciseMeta: { fontSize: 13 },
  activeExercise: { padding: 24, borderRadius: 20, margin: 0 },
  exerciseProgress: { marginBottom: 20 },
  progressText: { fontSize: 13, marginBottom: 8, textAlign: 'center' },
  progressBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  currentExerciseName: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 24 },
  exerciseDetails: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginBottom: 24 },
  detailBox: { alignItems: 'center', padding: 16, borderRadius: 16, width: 100 },
  detailLabel: { fontSize: 12, marginTop: 8 },
  detailValue: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  exerciseNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  navButton: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  navButtonText: { fontSize: 14, fontWeight: '500', marginLeft: 4 },
  nextButton: { borderRadius: 16, overflow: 'hidden' },
  nextButtonGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, gap: 8 },
  nextButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  ctaContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 34, backgroundColor: 'transparent' },
  startButton: { borderRadius: 16, overflow: 'hidden', shadowColor: '#FF6B35', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
  startButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 12 },
  startButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  ctaButton: { borderRadius: 16, overflow: 'hidden', elevation: 2 },
  ctaGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  secondaryButton: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', elevation: 2 },
  secondaryButtonText: { fontSize: 16, fontWeight: '500', textAlign: 'center', paddingVertical: 14 },
});

export default FitnessDetailScreen;
