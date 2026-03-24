import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import {
  UserProfile,
  sendFriendRequest,
  getUserProfileDetailsById,
  UserProfileDetails,
} from '../services/friendsService';
import { getOrCreateChat } from '../services/chatService';

interface RouteParams {
  userId: string;
  displayName?: string;
  email?: string;
  avatarEmoji?: string;
  photoUrl?: string;
  level?: number;
  isFriend?: boolean;
  hasPendingRequest?: boolean;
}

const fallbackProfile = (params: RouteParams): UserProfile => ({
  id: params.userId,
  email: params.email || '',
  displayName: params.displayName || 'User',
  avatarEmoji: params.avatarEmoji || '👤',
  photoUrl: params.photoUrl,
  level: params.level || 1,
  createdAt: '',
});

const fallbackDetails = (params: RouteParams): UserProfileDetails => ({
  ...fallbackProfile(params),
  xp: 0,
  totalGoalsCompleted: 0,
  totalGoalsCreated: 0,
  goalFeedMode: 'active',
  goals: [],
  achievements: [],
});

export default function UserProfileScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const params = route.params;

  const [profile, setProfile] = useState<UserProfileDetails>(fallbackDetails(params));
  const [loading, setLoading] = useState(true);
  const [sendingRequest, setSendingRequest] = useState(false);
  const [isPendingRequest, setIsPendingRequest] = useState(Boolean(params.hasPendingRequest));

  const isFriend = Boolean(params.isFriend);
  const hasPendingRequest = isPendingRequest;

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const serverProfile = await getUserProfileDetailsById(params.userId);
      if (serverProfile) {
        setProfile(serverProfile);
      } else {
        setProfile(fallbackDetails(params));
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      setProfile(fallbackDetails(params));
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAddFriend = async () => {
    if (isPendingRequest || isFriend) {
      return;
    }

    setSendingRequest(true);
    try {
      const success = await sendFriendRequest(profile.id, profile.displayName);
      if (success) {
        setIsPendingRequest(true);
        Alert.alert('Request sent', `Friend request sent to ${profile.displayName}.`);
      } else {
        Alert.alert('Could not send', 'You may already be friends or have a pending request.');
      }
    } catch (error) {
      console.error('Error sending request from profile:', error);
      Alert.alert('Error', 'Something went wrong while sending the request.');
    } finally {
      setSendingRequest(false);
    }
  };

  const handleMessage = () => {
    if (!isFriend) {
      return;
    }

    const openChat = async () => {
      const chatId = await getOrCreateChat(profile.id, profile.displayName, profile.avatarEmoji || '👤');
      if (chatId) {
        navigation.navigate('Chat', {
          chatId,
          friendName: profile.displayName,
          friendEmoji: profile.avatarEmoji || '👤',
        });
      } else {
        Alert.alert('Error', 'Could not open chat right now.');
      }
    };

    openChat();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.card, { backgroundColor: theme.surface }]}> 
            {profile.photoUrl ? (
              <Image source={{ uri: profile.photoUrl }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: theme.primary + '18' }]}>
                <Text style={styles.avatarEmoji}>{profile.avatarEmoji || '👤'}</Text>
              </View>
            )}

            <Text style={[styles.name, { color: theme.text }]}>{profile.displayName}</Text>
            <Text style={[styles.level, { color: theme.textSecondary }]}>Level {profile.level || 1}</Text>
            {profile.email ? (
              <Text style={[styles.email, { color: theme.textTertiary }]}>{profile.email}</Text>
            ) : null}

            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: theme.background }]}> 
                <Text style={[styles.statValue, { color: theme.text }]}>{profile.xp}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>XP</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: theme.background }]}> 
                <Text style={[styles.statValue, { color: theme.text }]}>{profile.totalGoalsCompleted}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Done</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: theme.background }]}> 
                <Text style={[styles.statValue, { color: theme.text }]}>{profile.achievements.length}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Awards</Text>
              </View>
            </View>

            {isFriend ? (
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: theme.primary }]}
                onPress={handleMessage}
              >
                <Ionicons name="chatbubble" size={18} color="#FFF" />
                <Text style={styles.primaryButtonText}>Message</Text>
              </TouchableOpacity>
            ) : hasPendingRequest ? (
              <View style={[styles.primaryButton, { backgroundColor: theme.background }]}> 
                <Ionicons name="time" size={18} color={theme.textSecondary} />
                <Text style={[styles.primaryButtonText, { color: theme.textSecondary }]}>Request Pending</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: theme.primary }]}
                onPress={handleAddFriend}
                disabled={sendingRequest}
              >
                {sendingRequest ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="person-add" size={18} color="#FFF" />
                    <Text style={styles.primaryButtonText}>Add Friend</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          <View style={[styles.section, { backgroundColor: theme.surface }]}> 
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {profile.goalFeedMode === 'active' ? 'Latest Active Goals' : 'Latest Completed Goals'}
            </Text>
            {profile.goals.length === 0 ? (
              <Text style={[styles.emptySectionText, { color: theme.textSecondary }]}>No goals to show yet.</Text>
            ) : (
              profile.goals.map((goal) => (
                <View key={goal.id} style={styles.goalItem}>
                  <View style={styles.goalRowTop}>
                    <Text style={[styles.goalTitle, { color: theme.text }]} numberOfLines={1}>
                      {goal.title}
                    </Text>
                    <Text style={[styles.goalMeta, { color: theme.textSecondary }]}>
                      {goal.isCompleted ? 'Completed' : `${goal.progress}%`}
                    </Text>
                  </View>
                  <Text style={[styles.goalCategory, { color: theme.textTertiary }]}>{goal.category}</Text>
                  <View style={[styles.progressTrack, { backgroundColor: theme.background }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: goal.isCompleted ? theme.success : theme.primary,
                          width: `${Math.max(0, Math.min(goal.progress, 100))}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={[styles.section, { backgroundColor: theme.surface }]}> 
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Latest Achievements</Text>
            {profile.achievements.length === 0 ? (
              <Text style={[styles.emptySectionText, { color: theme.textSecondary }]}>No achievements unlocked yet.</Text>
            ) : (
              profile.achievements.map((achievement) => (
                <View key={achievement.id} style={styles.achievementItem}>
                  <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
                  <Text style={[styles.achievementTitle, { color: theme.text }]} numberOfLines={1}>
                    {achievement.title}
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 14,
  },
  card: {
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  avatarImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 14,
  },
  avatarFallback: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarEmoji: {
    fontSize: 52,
  },
  name: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  level: {
    fontSize: 16,
    marginTop: 8,
    fontWeight: '600',
  },
  email: {
    fontSize: 14,
    marginTop: 6,
  },
  primaryButton: {
    marginTop: 20,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 18,
    minWidth: 170,
  },
  primaryButtonText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 16,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 18,
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  section: {
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },
  emptySectionText: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.85,
  },
  goalItem: {
    marginBottom: 12,
  },
  goalRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  goalTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  goalMeta: {
    fontSize: 12,
    fontWeight: '700',
  },
  goalCategory: {
    marginTop: 2,
    marginBottom: 6,
    fontSize: 12,
    fontWeight: '500',
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 8,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  achievementEmoji: {
    fontSize: 20,
  },
  achievementTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});
