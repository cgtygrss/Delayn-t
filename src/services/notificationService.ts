/**
 * Notification Service
 * Handles push notifications for delayed goals
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Goal, StorageService, calculateDaysDelayed } from './storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Notification messages based on days delayed
const getDelayMessage = (goalTitle: string, daysDelayed: number): { title: string; body: string } => {
  if (daysDelayed >= 7) {
    return {
      title: `⚠️ A week without progress!`,
      body: `You've been delaying "${goalTitle}" for ${daysDelayed} days. Time to get back on track!`,
    };
  } else if (daysDelayed >= 5) {
    return {
      title: `😬 5 days and counting...`,
      body: `"${goalTitle}" misses you! You've been away for ${daysDelayed} days.`,
    };
  } else if (daysDelayed >= 3) {
    return {
      title: `⏰ Time to Delayn't!`,
      body: `You've been delaying "${goalTitle}" for ${daysDelayed} days. Small steps count!`,
    };
  } else if (daysDelayed >= 2) {
    return {
      title: `👋 Hey there!`,
      body: `2 days since you worked on "${goalTitle}". Ready to make progress?`,
    };
  } else {
    return {
      title: `🌟 Daily Reminder`,
      body: `Don't forget about "${goalTitle}" today!`,
    };
  }
};

// Request notification permissions
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (!Device.isDevice) {
    console.log('Push notifications require a physical device');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permissions not granted');
    return false;
  }

  // Configure for Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Goal Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#F47B64',
    });
  }

  return true;
};

// Cancel all scheduled notifications
export const cancelAllNotifications = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

// Schedule daily notification for a specific goal
export const scheduleGoalReminder = async (
  goal: Goal,
  daysDelayed: number,
  hour: number = 10, // Default 10 AM
  minute: number = 0
): Promise<string | null> => {
  const message = getDelayMessage(goal.title, daysDelayed);

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: message.title,
        body: message.body,
        data: { goalId: goal.id, type: 'goal_reminder' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        hour,
        minute,
        repeats: true,
      },
    });
    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
};

// Schedule a one-time notification
export const scheduleOneTimeNotification = async (
  title: string,
  body: string,
  seconds: number = 5
): Promise<string | null> => {
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });
    return notificationId;
  } catch (error) {
    console.error('Error scheduling one-time notification:', error);
    return null;
  }
};

// Schedule notifications for all delayed goals
export const scheduleDelayedGoalNotifications = async (): Promise<void> => {
  // First cancel existing notifications to avoid duplicates
  await cancelAllNotifications();

  // Check if user has enabled notifications
  const notificationsEnabled = await StorageService.getNotificationsEnabled();
  if (!notificationsEnabled) {
    console.log('Notifications disabled by user preference');
    return;
  }

  // Check permissions
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return;

  // Get all goals
  const goals = await StorageService.getGoals();

  // Filter incomplete goals that have been delayed
  const delayedGoals = goals.filter((goal) => {
    if (goal.isCompleted) return false;
    const daysDelayed = calculateDaysDelayed(goal.lastProgressUpdate);
    return daysDelayed >= 1; // At least 1 day since last progress
  });

  // Schedule notifications for top 3 most delayed goals (to avoid spam)
  const sortedDelayed = delayedGoals
    .map((goal) => ({
      goal,
      daysDelayed: calculateDaysDelayed(goal.lastProgressUpdate),
    }))
    .sort((a, b) => b.daysDelayed - a.daysDelayed)
    .slice(0, 3);

  // Schedule at different times to spread notifications
  const times = [
    { hour: 9, minute: 0 },   // 9 AM
    { hour: 14, minute: 0 },  // 2 PM
    { hour: 19, minute: 0 },  // 7 PM
  ];

  for (let i = 0; i < sortedDelayed.length; i++) {
    const { goal, daysDelayed } = sortedDelayed[i];
    const time = times[i];
    await scheduleGoalReminder(goal, daysDelayed, time.hour, time.minute);
  }

  console.log(`Scheduled ${sortedDelayed.length} goal reminder notifications`);
};

// Get push token (for server-side notifications in the future)
export const getPushToken = async (): Promise<string | null> => {
  if (!Device.isDevice) return null;

  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({
      projectId: 'your-project-id', // Replace with your Expo project ID if using EAS
    });
    return token;
  } catch (error) {
    console.error('Error getting push token:', error);
    return null;
  }
};

// Add notification response listener (when user taps notification)
export const addNotificationResponseListener = (
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription => {
  return Notifications.addNotificationResponseReceivedListener(callback);
};

// Add notification received listener (when notification arrives while app is open)
export const addNotificationReceivedListener = (
  callback: (notification: Notifications.Notification) => void
): Notifications.Subscription => {
  return Notifications.addNotificationReceivedListener(callback);
};

export const NotificationService = {
  requestPermissions: requestNotificationPermissions,
  cancelAll: cancelAllNotifications,
  scheduleGoalReminder,
  scheduleOneTimeNotification,
  scheduleDelayedGoalNotifications,
  getPushToken,
  addNotificationResponseListener,
  addNotificationReceivedListener,
};
