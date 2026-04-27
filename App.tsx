import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import * as Notifications from 'expo-notifications';
import DelaAvatar from './src/components/dela/DelaAvatar';
import HomeScreen from './src/screens/HomeScreen';
import AddGoalScreen from './src/screens/AddGoalScreen';
import AllGoalsScreen from './src/screens/AllGoalsScreen';
import GoalDetailScreen from './src/screens/GoalDetailScreen';
import StatsScreen from './src/screens/StatsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OnboardingChatScreen from './src/screens/OnboardingChatScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import DiscoverDetailScreen from './src/screens/DiscoverDetailScreen';
import DiscoverCategoryScreen from './src/screens/DiscoverCategoryScreen';
import AuthScreen from './src/screens/AuthScreen';
import FriendsScreen from './src/screens/FriendsScreen';
import ChatScreen from './src/screens/ChatScreen';
import ChatListScreen from './src/screens/ChatListScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import PremiumScreen from './src/screens/PremiumScreen';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import { StorageService } from './src/services/storage';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { PremiumProvider, usePremium } from './src/context/PremiumContext';
import { subscribeToChats, Chat } from './src/services/chatService';
import { NotificationService } from './src/services/notificationService';
import { initAdMob, startAppOpenAdListener, stopAppOpenAdListener } from './src/services/admobService';
import { PurchaseService } from './src/services/purchaseService';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TAB_ICONS: Record<string, string> = {
  HomeTab: '🏠',
  DiscoverTab: '🧭',
  AddTab: '➕',
  FriendsTab: '👥',
  ProfileTab: '👤',
};

const TabIcon = React.memo(({ name, focused, badge }: { name: string; focused: boolean; badge?: number }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.iconWrap, focused && { backgroundColor: theme.primaryLight }]}>
      <Text style={styles.icon}>{TAB_ICONS[name] || '📌'}</Text>
      {badge !== undefined && badge > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
    </View>
  );
});

function TabNavigator() {
  const { theme, isDark } = useTheme();
  const { user, isGuest } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  // Subscribe to chats to get unread count
  useEffect(() => {
    if (isGuest || !user) {
      setUnreadCount(0);
      return;
    }

    const unsubscribe = subscribeToChats((chats: Chat[]) => {
      let total = 0;
      chats.forEach((chat) => {
        total += chat.unreadCount?.[user.uid] || 0;
      });
      setUnreadCount(total);
    });

    return () => unsubscribe();
  }, [user, isGuest]);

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
        tabBarInactiveTintColor: theme.textTertiary,
        tabBarIcon: ({ focused }) => (
          <TabIcon
            name={route.name}
            focused={focused}
            badge={route.name === 'FriendsTab' ? unreadCount : undefined}
          />
        ),
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="DiscoverTab" component={DiscoverScreen} options={{ tabBarLabel: 'Discover' }} />
      <Tab.Screen name="AddTab" component={AddGoalScreen} options={{ tabBarLabel: 'Add' }} />
      <Tab.Screen name="FriendsTab" component={FriendsScreen} options={{ tabBarLabel: 'Friends' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

function MainNavigator({ navigationRef }: { navigationRef?: React.RefObject<NavigationContainerRef<any> | null> }) {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen name="DiscoverCategory" component={DiscoverCategoryScreen} />
          <Stack.Screen name="DiscoverDetail" component={DiscoverDetailScreen} />
          <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
          <Stack.Screen name="AllGoals" component={AllGoalsScreen} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="ChatList" component={ChatListScreen} />
          <Stack.Screen name="UserProfile" component={UserProfileScreen} />
          <Stack.Screen name="Friends" component={FriendsScreen} />
          <Stack.Screen name="Auth" component={AuthScreen} options={{ presentation: 'modal' }} />
          <Stack.Screen name="Premium" component={PremiumScreen} />
          <Stack.Screen name="AIAssistant" component={AIAssistantScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

function LoadingScreen() {
  const { theme } = useTheme();
  return (
    <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
      <View style={styles.loadingAvatarWrap}>
        <View style={styles.loadingAvatarBg} />
        <DelaAvatar state="greeting" size={160} />
      </View>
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
  const { isPremium } = usePremium();
  const navigationRef = useRef<NavigationContainerRef<any>>(null);
  const isPremiumRef = useRef(isPremium);

  useEffect(() => {
    isPremiumRef.current = isPremium;
  }, [isPremium]);

  useEffect(() => {
    startAppOpenAdListener(() => isPremiumRef.current);
    return () => stopAppOpenAdListener();
  }, []);

  // Re-check onboarding every time the user becomes authenticated
  // (covers sign-up, Google sign-in, sign-in after account deletion, etc.)
  useEffect(() => {
    if (!authLoading) {
      checkOnboarding();
    }
  }, [isAuthenticated, authLoading]);

  // Set up notifications when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    // Check if we need to prompt for notifications
    const promptForNotifications = async () => {
      const hasAsked = await StorageService.hasAskedForNotifications();
      if (!hasAsked) {
        // Show alert to ask user about notifications
        const { Alert } = require('react-native');
        Alert.alert(
          '🔔 Enable Notifications?',
          'Would you like to receive reminders about your delayed goals? This helps you stay on track!',
          [
            {
              text: 'No Thanks',
              style: 'cancel',
              onPress: async () => {
                await StorageService.setNotificationsEnabled(false);
              },
            },
            {
              text: 'Yes, Enable',
              onPress: async () => {
                await StorageService.setNotificationsEnabled(true);
                NotificationService.scheduleDelayedGoalNotifications();
              },
            },
          ]
        );
      } else {
        // User has already answered, schedule if enabled
        NotificationService.scheduleDelayedGoalNotifications();
      }
    };

    promptForNotifications();

    // Handle notification tap - navigate to the goal
    const responseSubscription = NotificationService.addNotificationResponseListener(
      (response) => {
        const data = response.notification.request.content.data;
        if (data?.goalId && data?.type === 'goal_reminder') {
          // Navigate to goal detail screen
          navigationRef.current?.navigate('GoalDetail', { goalId: data.goalId });
        }
      }
    );

    return () => {
      responseSubscription.remove();
    };
  }, [isAuthenticated]);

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
  if (showOnboarding) return <><StatusBar style="light" /><OnboardingChatScreen onComplete={() => setShowOnboarding(false)} /></>;

  return <MainNavigator navigationRef={navigationRef} />;
}

export default function App() {
  // Initialize AdMob and IAP early so StoreKit listeners are ready on launch
  React.useEffect(() => {
    initAdMob().catch((e) => {
      // eslint-disable-next-line no-console
      console.warn('AdMob init failed at app start:', e);
    });
    PurchaseService.init().catch((e) => {
      // eslint-disable-next-line no-console
      console.warn('IAP init failed at app start:', e);
    });
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <PremiumProvider>
          <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
              <AppContent />
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </PremiumProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 22 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingAvatarWrap: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  loadingAvatarBg: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(244,123,100,0.15)' },
  loadingText: { fontSize: 32, fontWeight: 'bold', marginTop: 8 },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});