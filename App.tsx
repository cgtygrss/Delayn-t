import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import AddGoalScreen from './src/screens/AddGoalScreen';
import AllGoalsScreen from './src/screens/AllGoalsScreen';
import GoalDetailScreen from './src/screens/GoalDetailScreen';
import StatsScreen from './src/screens/StatsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import CountryDetailScreen from './src/screens/CountryDetailScreen';
import MeditationDetailScreen from './src/screens/MeditationDetailScreen';
import StudyDetailScreen from './src/screens/StudyDetailScreen';
import CareerDetailScreen from './src/screens/CareerDetailScreen';
import CategoryListScreen from './src/screens/CategoryListScreen';
import AuthScreen from './src/screens/AuthScreen';
import { StorageService } from './src/services/storage';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabIcon = ({ name, focused }: { name: string; focused: boolean }) => {
  const { theme } = useTheme();
  const icons: Record<string, string> = {
    HomeTab: '🏠',
    DiscoverTab: '🧭',
    AddTab: '➕',
    GoalsTab: '🎯',
    ProfileTab: '👤',
  };
  return (
    <View style={[styles.iconWrap, focused && { backgroundColor: theme.primaryLight }]}>
      <Text style={styles.icon}>{icons[name] || '📌'}</Text>
    </View>
  );
};

function TabNavigator() {
  const { theme, isDark } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.2 : 0.1,
          shadowRadius: 8,
          height: 85,
          paddingBottom: 25,
          paddingTop: 10,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="DiscoverTab" component={DiscoverScreen} options={{ tabBarLabel: 'Discover' }} />
      <Tab.Screen name="AddTab" component={AddGoalScreen} options={{ tabBarLabel: 'Add' }} />
      <Tab.Screen name="GoalsTab" component={AllGoalsScreen} options={{ tabBarLabel: 'Goals' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

function MainNavigator() {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
          <Stack.Screen name="CountryDetail" component={CountryDetailScreen} />
          <Stack.Screen name="MeditationDetail" component={MeditationDetailScreen} />
          <Stack.Screen name="StudyDetail" component={StudyDetailScreen} />
          <Stack.Screen name="CareerDetail" component={CareerDetailScreen} />
          <Stack.Screen name="CategoryList" component={CategoryListScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

function LoadingScreen() {
  const { theme } = useTheme();
  return (
    <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
      <Text style={styles.loadingEmoji}>🚀</Text>
      <Text style={[styles.loadingText, { color: theme.primary }]}>Delayn't</Text>
      <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 20 }} />
    </View>
  );
}

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isDark } = useTheme();

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const isComplete = await StorageService.isOnboardingComplete();
      setShowOnboarding(!isComplete);
    } catch (error) {
      console.error('Error checking onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking auth state
  if (authLoading || isLoading) return <LoadingScreen />;
  
  // Show auth screen if not authenticated
  if (!isAuthenticated) return <><StatusBar style={isDark ? 'light' : 'dark'} /><AuthScreen /></>;
  
  // Show onboarding for new users
  if (showOnboarding) return <><StatusBar style="light" /><OnboardingScreen onComplete={() => setShowOnboarding(false)} /></>;
  
  return <MainNavigator />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <GestureHandlerRootView style={styles.container}>
          <SafeAreaProvider>
            <AppContent />
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 22 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingEmoji: { fontSize: 80, marginBottom: 16 },
  loadingText: { fontSize: 32, fontWeight: 'bold' },
});