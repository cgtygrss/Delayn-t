/**
 * Delayn't - Profile Screen (Sincere UI)
 * Warm, approachable, and encouraging design
 */

import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal, Dimensions, Switch, Share, Linking, Image, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { StorageService, UserProfile, Achievement } from '../services/storage';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NotificationService } from '../services/notificationService';
import { ImageService } from '../services/imageService';

const { width } = Dimensions.get('window');

const AVATAR_OPTIONS = ['🪄', '🧠', '🌊', '🧩', '🦋', '🎯', '👑', '🦁', '🐉', '🌈', '🎨', '🎮'];
const LEVEL_TITLES = ['Beginner', 'Starter', 'Achiever', 'Go-Getter', 'Champion', 'Master', 'Legend', 'Icon', 'Hero', 'Titan'];
const getLevelTitle = (level: number) => LEVEL_TITLES[Math.min(Math.floor((level - 1) / 5), LEVEL_TITLES.length - 1)];

const SettingsItem = ({ icon, title, subtitle, onPress, showArrow = true, danger = false, theme }: {
  icon: string; title: string; subtitle?: string; onPress: () => void; showArrow?: boolean; danger?: boolean; theme: ThemeColors;
}) => (
  <TouchableOpacity style={[styles.settingsItem, { borderBottomColor: theme.border }]} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.settingsIconContainer, { backgroundColor: danger ? `${theme.error}15` : theme.surfaceSubtle }]}>
      <Ionicons name={icon as any} size={20} color={danger ? theme.error : theme.primary} />
    </View>
    <View style={styles.settingsContent}>
      <Text style={[styles.settingsTitle, { color: theme.text }, danger && { color: theme.error }]}>{title}</Text>
      {subtitle && <Text style={[styles.settingsSubtitle, { color: theme.textTertiary }]} numberOfLines={1}>{subtitle}</Text>}
    </View>
    {showArrow && <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />}
  </TouchableOpacity>
);

const StatBadge = ({ value, label, icon, color, theme, delay }: { value: number; label: string; icon: string; color: string; theme: ThemeColors; delay: number }) => (
  <Animated.View entering={FadeInDown.delay(delay).springify()} style={[styles.statBadge, { backgroundColor: theme.card }]}>
    <View style={[styles.statIconBg, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon as any} size={20} color={color} />
    </View>
    <Text style={[styles.statBadgeValue, { color: theme.text }]}>{value}</Text>
    <Text style={[styles.statBadgeLabel, { color: theme.textSecondary }]}>{label}</Text>
  </Animated.View>
);

const ProfileScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, isGuest, logOut, deleteAccount, dataVersion } = useAuth();
  const navigation = useNavigation();
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Achiever', level: 1, xp: 0, totalGoalsCompleted: 0, totalGoalsCreated: 0,
    joinedAt: new Date().toISOString(), avatarEmoji: '🪄',
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState('');
  const [streakData, setStreakData] = useState({ currentStreak: 0, longestStreak: 0, totalCheckIns: 0 });
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Load notification preference
  useEffect(() => {
    const loadNotificationPreference = async () => {
      const enabled = await StorageService.getNotificationsEnabled();
      setNotificationsEnabled(enabled);
    };
    loadNotificationPreference();
  }, []);

  // Handle notification toggle
  const handleNotificationToggle = async (value: boolean) => {
    setNotificationsEnabled(value);
    await StorageService.setNotificationsEnabled(value);

    if (value) {
      // Schedule notifications when enabled
      await NotificationService.scheduleDelayedGoalNotifications();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      // Cancel all notifications when disabled
      await NotificationService.cancelAll();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      '👋 Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await logOut();
          }
        },
      ]
    );
  };

  const loadData = async () => {
    const profileData = await StorageService.getProfile();
    setProfile(profileData);
    setNewName(profileData.name);
    const achievementsData = await StorageService.getAchievements();
    setAchievements(achievementsData);
    const streak = await StorageService.getStreakData();
    setStreakData(streak);
  };

  // Reload when screen focuses OR when dataVersion changes (user login/logout)
  useFocusEffect(useCallback(() => { loadData(); }, [dataVersion]));

  const handleUpdateName = async () => {
    if (!newName.trim()) {
      setNameError('Name cannot be empty.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setNameError('');
    await StorageService.updateProfileName(newName.trim());
    setProfile({ ...profile, name: newName.trim() });
    setShowNameModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleUpdateAvatar = async () => {
    const uri = await ImageService.pickImage([1, 1]);
    if (uri) {
      const url = await ImageService.uploadProfileImage(uri, 'avatar');
      if (url) {
        await StorageService.updateProfilePhoto(url);
        setProfile({ ...profile, photoUrl: url });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };

  const handleUpdateBanner = async () => {
    const uri = await ImageService.pickImage([16, 9]);
    if (uri) {
      const url = await ImageService.uploadProfileImage(uri, 'banner');
      if (url) {
        await StorageService.updateProfileBanner(url);
        setProfile({ ...profile, bannerUrl: url });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };

  const handleSelectAvatar = async (emoji: string) => {
    await StorageService.updateProfileAvatar(emoji);
    setProfile({ ...profile, avatarEmoji: emoji });
    setShowAvatarModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '⚠️ Delete Account',
      'This will permanently delete your account, all goals, achievements, and progress. This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete My Account',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you sure?',
              'This action is irreversible. Your account and all data will be permanently deleted.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, Delete',
                  style: 'destructive',
                  onPress: async () => {
                    const result = await deleteAccount();
                    if (result.success) {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                    } else {
                      Alert.alert('Error', result.error || 'Failed to delete account.');
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  const handleShare = () => {
    const message = `🎯 I've completed ${profile.totalGoalsCompleted} goals and reached Level ${profile.level} on Delayn't!\n\nStop delaying, start living! 🪄\n\nDownload: https://delaynot.app`;

    Alert.alert(
      '📤 Share Your Progress',
      'Choose where to share your achievements!',
      [
        {
          text: 'Instagram Story',
          onPress: () => {
            Linking.openURL('instagram://story-camera');
          },
        },
        {
          text: 'Twitter/X',
          onPress: () => {
            const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`;
            Linking.openURL(twitterUrl);
          },
        },
        {
          text: 'TikTok',
          onPress: () => {
            Linking.openURL('tiktok://');
          },
        },
        {
          text: 'Telegram',
          onPress: () => {
            const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent('https://delaynot.app')}&text=${encodeURIComponent(message)}`;
            Linking.openURL(telegramUrl);
          },
        },
        {
          text: 'More Options',
          onPress: async () => {
            try {
              await Share.share({
                message: message,
                title: 'My Delayn\'t Progress',
              });
            } catch (error) {
              console.error('Share error:', error);
            }
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const unlockedCount = achievements.filter(a => a.unlockedAt).length;
  const xpProgress = (profile.xp % 100);
  const memberSince = new Date(profile.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const { isPremium, setPremium } = usePremium();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.headerContainer}>
          {profile.bannerUrl ? (
            <ImageBackground source={{ uri: profile.bannerUrl }} style={styles.bannerBackground} imageStyle={{ opacity: 0.85 }}>
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={styles.bannerOverlay} />
            </ImageBackground>
          ) : (
            <View style={[styles.bannerBackground, { backgroundColor: theme.primary }]}>
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.3)']} style={styles.bannerOverlay} />
            </View>
          )}

          <TouchableOpacity style={styles.editBannerButton} onPress={handleUpdateBanner}>
            <Ionicons name="camera" size={18} color="#FFF" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.avatarContainer} onPress={() => {
              Alert.alert('Update Photo', 'Choose how you want to look!', [
                { text: 'Upload Photo', onPress: handleUpdateAvatar },
                { text: 'Choose Emoji', onPress: () => setShowAvatarModal(true) },
                { text: 'Cancel', style: 'cancel' }
              ]);
            }} activeOpacity={0.8}>
              {profile.photoUrl ? (
                <Image source={{ uri: profile.photoUrl }} style={styles.avatarImage} />
              ) : (
                <View style={[styles.avatarEmojiBg, { backgroundColor: theme.card }]}>
                  <Text style={styles.avatar}>{profile.avatarEmoji}</Text>
                </View>
              )}
              <View style={[styles.editBadge, { backgroundColor: theme.card }]}><Text style={styles.editBadgeText}>✏️</Text></View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowNameModal(true)} style={styles.nameContainer}>
              <Text style={styles.userName}>{profile.name}</Text>
              <Text style={styles.editHint}>Tap to edit</Text>
            </TouchableOpacity>

            <View style={styles.levelContainer}>
              <View style={styles.levelBadge}>
                <Text style={styles.levelText}>Level {profile.level}</Text>
                <Text style={styles.levelTitle}>{getLevelTitle(profile.level)}</Text>
              </View>
            </View>

            <View style={styles.xpContainer}>
              <View style={styles.xpBar}><View style={[styles.xpFill, { width: `${xpProgress}%`, backgroundColor: theme.accent }]} /></View>
              <Text style={styles.xpText}>{xpProgress}/100 XP to next level</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatBadge value={profile.totalGoalsCreated} label="Goals" icon="flag" color={theme.primary} theme={theme} delay={0} />
          <StatBadge value={profile.totalGoalsCompleted} label="Done" icon="checkmark-done" color={theme.success} theme={theme} delay={50} />
          <StatBadge value={streakData.currentStreak} label="Streak" icon="flame" color="#F47B64" theme={theme} delay={100} />
          <StatBadge value={unlockedCount} label="Badges" icon="medal" color={theme.accent} theme={theme} delay={150} />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="trophy" size={20} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Achievements</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.achievementsScroll}>
            {achievements.filter(a => a.unlockedAt).slice(0, 5).map((achievement) => (
              <View key={achievement.id} style={[styles.achievementCard, { backgroundColor: theme.card }]}>
                <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
                <Text style={[styles.achievementTitle, { color: theme.text }]}>{achievement.title}</Text>
              </View>
            ))}
            {unlockedCount === 0 && (
              <View style={[styles.noAchievements, { backgroundColor: theme.card }]}>
                <Text style={[styles.noAchievementsText, { color: theme.textTertiary }]}>🔒 Complete goals to unlock achievements!</Text>
              </View>
            )}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="person" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Account</Text>
          </View>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            {!isGuest && user && (
              <SettingsItem icon="mail" title="Email" subtitle={user.email || 'Not set'} onPress={() => { }} showArrow={false} theme={theme} />
            )}
            {isGuest && (
              <SettingsItem icon="person-circle" title="Guest Mode" subtitle="Sign in to sync across devices" onPress={handleLogout} theme={theme} />
            )}
            <SettingsItem icon="create" title="Edit Name" subtitle={profile.name} onPress={() => { setNameError(''); setShowNameModal(true); }} theme={theme} />
            <SettingsItem icon="happy" title="Change Avatar" subtitle={profile.avatarEmoji} onPress={() => setShowAvatarModal(true)} theme={theme} />
            <SettingsItem icon="calendar" title="Member Since" subtitle={memberSince} onPress={() => { }} showArrow={false} theme={theme} />
            <SettingsItem icon="diamond" title="Go Premium" subtitle="Unlock premium features" onPress={() => navigation.navigate('Premium' as never)} theme={theme} />
            {/* DEV helper to toggle premium locally (keeps existing server flag as well) */}
            {__DEV__ && (
              <SettingsItem
                icon="flask"
                title={isPremium ? 'Disable Premium (DEV)' : 'Enable Premium (DEV)'}
                subtitle={isPremium ? 'Turn off premium for testing' : 'Turn on premium for testing'}
                onPress={async () => { await setPremium(!isPremium); }}
                theme={theme}
              />
            )}
            {!isGuest && (
              <SettingsItem icon="log-out" title="Sign Out" subtitle="Log out of your account" onPress={handleLogout} danger theme={theme} />
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="color-palette" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>
          </View>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            <TouchableOpacity style={[styles.themeToggleRow, { borderBottomColor: theme.border }]} onPress={toggleTheme}>
              <View style={[styles.settingsIconContainer, { backgroundColor: theme.surfaceSubtle }]}>
                <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={theme.primary} />
              </View>
              <View style={styles.settingsContent}>
                <Text style={[styles.settingsTitle, { color: theme.text }]}>Dark Mode</Text>
                <Text style={[styles.settingsSubtitle, { color: theme.textTertiary }]}>{isDark ? 'On' : 'Off'}</Text>
              </View>
              <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ false: theme.surfaceSubtle, true: theme.primary }} thumbColor={isDark ? '#fff' : '#f4f3f4'} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.themeToggleRow, { borderBottomWidth: 0 }]} onPress={() => handleNotificationToggle(!notificationsEnabled)}>
              <View style={[styles.settingsIconContainer, { backgroundColor: theme.surfaceSubtle }]}>
                <Ionicons name="notifications" size={20} color={theme.primary} />
              </View>
              <View style={styles.settingsContent}>
                <Text style={[styles.settingsTitle, { color: theme.text }]}>Goal Reminders</Text>
                <Text style={[styles.settingsSubtitle, { color: theme.textTertiary }]}>Notify about delayed goals</Text>
              </View>
              <Switch value={notificationsEnabled} onValueChange={handleNotificationToggle} trackColor={{ false: theme.surfaceSubtle, true: theme.primary }} thumbColor={notificationsEnabled ? '#fff' : '#f4f3f4'} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="flash" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Actions</Text>
          </View>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            <SettingsItem icon="share-social" title="Share Progress" subtitle="Show off your achievements" onPress={handleShare} theme={theme} />
            <SettingsItem icon="star" title="Rate Delayn't" subtitle="Help others find us" onPress={() => Alert.alert('Thanks!', 'We appreciate your support! 💖')} theme={theme} />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="warning" size={20} color={theme.error} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Danger Zone</Text>
          </View>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            <SettingsItem icon="trash" title="Delete Account" subtitle="Permanently delete your account and all data" onPress={handleDeleteAccount} danger theme={theme} />
          </View>
        </View>

        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: theme.primary }]}>Delayn't</Text>
          <Text style={[styles.appTagline, { color: theme.textTertiary }]}>Stop Delaying. Start Living.</Text>
          <Text style={[styles.appVersion, { color: theme.textTertiary }]}>Version 1.0.0</Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <Modal visible={showNameModal} animationType="slide" transparent onRequestClose={() => setShowNameModal(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Edit Your Name</Text>
            <TextInput style={[styles.modalInput, { backgroundColor: theme.inputBackground, borderColor: nameError ? '#EF4444' : theme.border, color: theme.text }]} value={newName} onChangeText={(t) => { setNewName(t); if (nameError) setNameError(''); }} placeholder="Enter your name" placeholderTextColor={theme.placeholder} maxLength={20} autoFocus />
            {nameError ? <Text style={styles.nameErrorText}>{nameError}</Text> : null}
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.surfaceSubtle }]} onPress={() => setShowNameModal(false)}>
                <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.primary }]} onPress={handleUpdateName}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAvatarModal} animationType="slide" transparent onRequestClose={() => setShowAvatarModal(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>😀 Choose Your Avatar</Text>
            <View style={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((emoji) => (
                <TouchableOpacity key={emoji} style={[styles.avatarOption, { backgroundColor: theme.inputBackground }, profile.avatarEmoji === emoji && { borderColor: theme.primary, backgroundColor: theme.primaryLight }]} onPress={() => handleSelectAvatar(emoji)}>
                  <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.surfaceSubtle, marginTop: 16 }]} onPress={() => setShowAvatarModal(false)}>
              <Text style={[styles.cancelButtonText, { color: theme.text }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  headerContainer: { overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, minHeight: 320, backgroundColor: '#000' },
  bannerBackground: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bannerOverlay: { ...StyleSheet.absoluteFillObject },
  editBannerButton: { position: 'absolute', top: 16, right: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  headerContent: { padding: 24, paddingTop: 48, alignItems: 'center', zIndex: 1 },
  avatarContainer: { position: 'relative', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8 },
  avatarImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: '#FFF' },
  avatarEmojiBg: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#FFF' },
  avatar: { fontSize: 60, textAlign: 'center' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, borderRadius: 16, width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#f0f0f0' },
  editBadgeText: { fontSize: 16 },
  nameContainer: { alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginBottom: 8 },
  userName: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#FFF' },
  editHint: { fontSize: 12, textAlign: 'center', marginTop: 4, color: 'rgba(255,255,255,0.7)' },
  levelContainer: { marginTop: 8 },
  levelBadge: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.25)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.4)' },
  levelText: { fontWeight: 'bold', fontSize: 16, color: '#FFF' },
  levelTitle: { fontSize: 12, color: 'rgba(255, 255, 255, 0.9)' },
  xpContainer: { width: '100%', marginTop: 24, paddingHorizontal: 20 },
  xpBar: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: 'rgba(255, 255, 255, 0.3)' },
  xpFill: { height: '100%', borderRadius: 4 },
  xpText: { fontSize: 12, marginTop: 8, textAlign: 'center', color: 'rgba(255, 255, 255, 0.9)', fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', padding: 20, marginTop: 10, gap: 12 },
  statBadge: { borderRadius: 20, padding: 14, alignItems: 'center', flex: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  statIconBg: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statBadgeValue: { fontSize: 20, fontWeight: '700' },
  statBadgeLabel: { fontSize: 11, marginTop: 2, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  section: { padding: 16, paddingTop: 8 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  achievementsScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  achievementCard: { borderRadius: 20, padding: 16, marginRight: 12, alignItems: 'center', width: 100, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  achievementEmoji: { fontSize: 32, marginBottom: 8 },
  achievementTitle: { fontSize: 12, textAlign: 'center', fontWeight: '600' },
  noAchievements: { borderRadius: 20, padding: 24, flex: 1, alignItems: 'center', justifyContent: 'center' },
  noAchievementsText: { fontSize: 14 },
  settingsCard: { borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  settingsItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, gap: 12 },
  settingsIconContainer: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingsContent: { flex: 1 },
  settingsTitle: { fontSize: 16, fontWeight: '600' },
  settingsSubtitle: { fontSize: 13, marginTop: 2 },
  themeToggleRow: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, gap: 12 },
  appInfo: { alignItems: 'center', padding: 32 },
  appName: { fontSize: 24, fontWeight: 'bold' },
  appTagline: { fontSize: 14, marginTop: 4 },
  appVersion: { fontSize: 12, marginTop: 8 },
  bottomPadding: { height: 8 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalContent: { borderRadius: 28, padding: 28, width: width - 48, maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 12 },
  modalTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  modalInput: { borderRadius: 14, padding: 16, fontSize: 18, borderWidth: 1 },
  nameErrorText: { color: '#EF4444', fontSize: 13, marginTop: 6 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  modalButton: { flex: 1, padding: 16, borderRadius: 14, alignItems: 'center' },
  cancelButtonText: { fontWeight: '600', fontSize: 16 },
  saveButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  avatarOption: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  avatarOptionEmoji: { fontSize: 32 },
});

export default ProfileScreen;
