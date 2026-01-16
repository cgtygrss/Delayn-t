/**
 * Delayn't - Profile Screen
 * Fully themed for dark/light mode
 */

import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal, Dimensions, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { StorageService, UserProfile, Achievement } from '../services/storage';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NotificationService } from '../services/notificationService';

const { width } = Dimensions.get('window');

const AVATAR_OPTIONS = ['🚀', '🌟', '💪', '🔥', '⚡', '🎯', '👑', '🦁', '🐉', '🌈', '🎨', '🎮'];
const LEVEL_TITLES = ['Beginner', 'Starter', 'Achiever', 'Go-Getter', 'Champion', 'Master', 'Legend', 'Icon', 'Hero', 'Titan'];
const getLevelTitle = (level: number) => LEVEL_TITLES[Math.min(Math.floor((level - 1) / 5), LEVEL_TITLES.length - 1)];

const SettingsItem = ({ emoji, title, subtitle, onPress, showArrow = true, danger = false, theme }: {
  emoji: string; title: string; subtitle?: string; onPress: () => void; showArrow?: boolean; danger?: boolean; theme: ThemeColors;
}) => (
  <TouchableOpacity style={[styles.settingsItem, { borderBottomColor: theme.border }]} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.settingsEmoji}>{emoji}</Text>
    <View style={styles.settingsContent}>
      <Text style={[styles.settingsTitle, { color: theme.text }, danger && { color: theme.error }]}>{title}</Text>
      {subtitle && <Text style={[styles.settingsSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>}
    </View>
    {showArrow && <Text style={[styles.settingsArrow, { color: theme.textMuted }]}>›</Text>}
  </TouchableOpacity>
);

const StatBadge = ({ value, label, emoji, theme }: { value: number; label: string; emoji: string; theme: ThemeColors }) => (
  <View style={[styles.statBadge, { backgroundColor: theme.card }]}>
    <Text style={styles.statBadgeEmoji}>{emoji}</Text>
    <Text style={[styles.statBadgeValue, { color: theme.text }]}>{value}</Text>
    <Text style={[styles.statBadgeLabel, { color: theme.textSecondary }]}>{label}</Text>
  </View>
);

const ProfileScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, isGuest, logOut, dataVersion } = useAuth();
    const navigation = useNavigation();
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Achiever', level: 1, xp: 0, totalGoalsCompleted: 0, totalGoalsCreated: 0,
    joinedAt: new Date().toISOString(), avatarEmoji: '🚀',
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [newName, setNewName] = useState('');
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
    if (newName.trim().length > 0) {
      await StorageService.updateProfileName(newName.trim());
      setProfile({ ...profile, name: newName.trim() });
      setShowNameModal(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleSelectAvatar = async (emoji: string) => {
    await StorageService.updateProfileAvatar(emoji);
    setProfile({ ...profile, avatarEmoji: emoji });
    setShowAvatarModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleResetData = () => {
    Alert.alert('⚠️ Reset All Data', 'This will delete all your goals, achievements, and progress. This cannot be undone!', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset Everything', style: 'destructive', onPress: async () => {
        await StorageService.resetAll();
        await loadData();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert('✅ Done', 'All data has been reset.');
      }},
    ]);
  };

  const handleShare = () => {
    Alert.alert('🎉 Share Your Progress', `I've completed ${profile.totalGoalsCompleted} goals and reached Level ${profile.level} on Delayn't! Stop delaying, start living! 🚀`);
  };

  const unlockedCount = achievements.filter(a => a.unlockedAt).length;
  const xpProgress = (profile.xp % 100);
  const memberSince = new Date(profile.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const { isPremium, setPremium } = usePremium();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#FF6B35', '#FF4D7D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
          <TouchableOpacity style={styles.avatarContainer} onPress={() => setShowAvatarModal(true)} activeOpacity={0.8}>
            <Text style={styles.avatar}>{profile.avatarEmoji}</Text>
            <View style={styles.editBadge}><Text style={styles.editBadgeText}>✏️</Text></View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowNameModal(true)}>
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
            <View style={styles.xpBar}><View style={[styles.xpFill, { width: `${xpProgress}%` }]} /></View>
            <Text style={styles.xpText}>{xpProgress}/100 XP to next level</Text>
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <StatBadge value={profile.totalGoalsCreated} label="Goals" emoji="🎯" theme={theme} />
          <StatBadge value={profile.totalGoalsCompleted} label="Done" emoji="✅" theme={theme} />
          <StatBadge value={streakData.currentStreak} label="Streak" emoji="🔥" theme={theme} />
          <StatBadge value={unlockedCount} label="Badges" emoji="🏅" theme={theme} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🏆 Recent Achievements</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.achievementsScroll}>
            {achievements.filter(a => a.unlockedAt).slice(0, 5).map((achievement) => (
              <View key={achievement.id} style={[styles.achievementCard, { backgroundColor: theme.card }]}>
                <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
                <Text style={[styles.achievementTitle, { color: theme.text }]}>{achievement.title}</Text>
              </View>
            ))}
            {unlockedCount === 0 && (
              <View style={[styles.noAchievements, { backgroundColor: theme.card }]}>
                <Text style={[styles.noAchievementsText, { color: theme.textMuted }]}>🔒 Complete goals to unlock achievements!</Text>
              </View>
            )}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>👤 Account</Text>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            {!isGuest && user && (
              <SettingsItem emoji="📧" title="Email" subtitle={user.email || 'Not set'} onPress={() => {}} showArrow={false} theme={theme} />
            )}
            {isGuest && (
              <SettingsItem emoji="👤" title="Guest Mode" subtitle="Sign in to sync across devices" onPress={handleLogout} theme={theme} />
            )}
            <SettingsItem emoji="✏️" title="Edit Name" subtitle={profile.name} onPress={() => setShowNameModal(true)} theme={theme} />
            <SettingsItem emoji="😀" title="Change Avatar" subtitle={profile.avatarEmoji} onPress={() => setShowAvatarModal(true)} theme={theme} />
            <SettingsItem emoji="📅" title="Member Since" subtitle={memberSince} onPress={() => {}} showArrow={false} theme={theme} />
            <SettingsItem emoji="💎" title="Go Premium" subtitle="Unlock premium features" onPress={() => navigation.navigate('Premium' as never)} theme={theme} />
            {/* DEV helper to toggle premium locally (keeps existing server flag as well) */}
            {__DEV__ && (
              <SettingsItem
                emoji="🧪"
                title={isPremium ? 'Disable Premium (DEV)' : 'Enable Premium (DEV)'}
                subtitle={isPremium ? 'Turn off premium for testing' : 'Turn on premium for testing'}
                onPress={async () => { await setPremium(!isPremium); }}
                theme={theme}
              />
            )}
            {!isGuest && (
              <SettingsItem emoji="🚪" title="Sign Out" subtitle="Log out of your account" onPress={handleLogout} danger theme={theme} />
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🎨 Appearance</Text>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            <TouchableOpacity style={[styles.themeToggleRow, { borderBottomColor: theme.border }]} onPress={toggleTheme}>
              <View style={styles.settingsIcon}><Text style={styles.settingsEmoji}>{isDark ? '🌙' : '☀️'}</Text></View>
              <View style={styles.settingsContent}>
                <Text style={[styles.settingsTitle, { color: theme.text }]}>Dark Mode</Text>
                <Text style={[styles.settingsSubtitle, { color: theme.textMuted }]}>{isDark ? 'On' : 'Off'}</Text>
              </View>
              <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ false: theme.surfaceLight, true: theme.primary }} thumbColor={isDark ? '#fff' : '#f4f3f4'} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.themeToggleRow, { borderBottomWidth: 0 }]} onPress={() => handleNotificationToggle(!notificationsEnabled)}>
              <View style={styles.settingsIcon}><Text style={styles.settingsEmoji}>🔔</Text></View>
              <View style={styles.settingsContent}>
                <Text style={[styles.settingsTitle, { color: theme.text }]}>Goal Reminders</Text>
                <Text style={[styles.settingsSubtitle, { color: theme.textMuted }]}>Notify about delayed goals</Text>
              </View>
              <Switch value={notificationsEnabled} onValueChange={handleNotificationToggle} trackColor={{ false: theme.surfaceLight, true: theme.primary }} thumbColor={notificationsEnabled ? '#fff' : '#f4f3f4'} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>⚡ Actions</Text>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            <SettingsItem emoji="📤" title="Share Progress" subtitle="Show off your achievements" onPress={handleShare} theme={theme} />
            <SettingsItem emoji="⭐" title="Rate Delayn't" subtitle="Help others find us" onPress={() => Alert.alert('Thanks!', 'We appreciate your support! 💖')} theme={theme} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>⚠️ Danger Zone</Text>
          <View style={[styles.settingsCard, { backgroundColor: theme.card }]}>
            <SettingsItem emoji="🗑️" title="Reset All Data" subtitle="Delete everything and start fresh" onPress={handleResetData} danger theme={theme} />
          </View>
        </View>

        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: theme.primary }]}>Delayn't</Text>
          <Text style={[styles.appTagline, { color: theme.textMuted }]}>Stop Delaying. Start Living.</Text>
          <Text style={[styles.appVersion, { color: theme.textMuted }]}>Version 1.0.0</Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <Modal visible={showNameModal} animationType="slide" transparent onRequestClose={() => setShowNameModal(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>✏️ Edit Your Name</Text>
            <TextInput style={[styles.modalInput, { backgroundColor: theme.inputBackground, borderColor: theme.border, color: theme.text }]} value={newName} onChangeText={setNewName} placeholder="Enter your name" placeholderTextColor={theme.placeholder} maxLength={20} autoFocus />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.surfaceLight }]} onPress={() => setShowNameModal(false)}>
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
            <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.surfaceLight, marginTop: 16 }]} onPress={() => setShowAvatarModal(false)}>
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
  header: { padding: 24, paddingTop: 32, alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: { fontSize: 80, textAlign: 'center' },
  editBadge: { position: 'absolute', bottom: 0, right: -8, backgroundColor: '#FFFFFF', borderRadius: 16, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  editBadgeText: { fontSize: 16 },
  userName: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center' },
  editHint: { fontSize: 12, color: 'rgba(255, 255, 255, 0.6)', textAlign: 'center', marginTop: 4 },
  levelContainer: { marginTop: 16 },
  levelBadge: { backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, alignItems: 'center' },
  levelText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  levelTitle: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 12 },
  xpContainer: { width: '100%', marginTop: 16 },
  xpBar: { height: 8, backgroundColor: 'rgba(255, 255, 255, 0.3)', borderRadius: 4, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: '#FFC233', borderRadius: 4 },
  xpText: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 12, marginTop: 8, textAlign: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', padding: 20, marginTop: 10 },
  statBadge: { borderRadius: 16, padding: 12, alignItems: 'center', minWidth: 70 },
  statBadgeEmoji: { fontSize: 24, marginBottom: 4 },
  statBadgeValue: { fontSize: 20, fontWeight: 'bold' },
  statBadgeLabel: { fontSize: 10, marginTop: 2 },
  section: { padding: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  achievementsScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  achievementCard: { borderRadius: 16, padding: 16, marginRight: 12, alignItems: 'center', width: 100 },
  achievementEmoji: { fontSize: 32, marginBottom: 8 },
  achievementTitle: { fontSize: 12, textAlign: 'center' },
  noAchievements: { borderRadius: 16, padding: 20, flex: 1, alignItems: 'center', justifyContent: 'center' },
  noAchievementsText: { fontSize: 14 },
  settingsCard: { borderRadius: 16, overflow: 'hidden' },
  settingsItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  settingsEmoji: { fontSize: 24, marginRight: 12 },
  settingsContent: { flex: 1 },
  settingsTitle: { fontSize: 16, fontWeight: '500' },
  settingsSubtitle: { fontSize: 13, marginTop: 2 },
  settingsArrow: { fontSize: 24 },
  themeToggleRow: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  settingsIcon: { width: 36, alignItems: 'center' },
  appInfo: { alignItems: 'center', padding: 32 },
  appName: { fontSize: 24, fontWeight: 'bold' },
  appTagline: { fontSize: 14, marginTop: 4 },
  appVersion: { fontSize: 12, marginTop: 8 },
  bottomPadding: { height: 100 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalContent: { borderRadius: 24, padding: 24, width: width - 48, maxWidth: 400 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  modalInput: { borderRadius: 12, padding: 16, fontSize: 18, borderWidth: 1 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  modalButton: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  cancelButtonText: { fontWeight: '600', fontSize: 16 },
  saveButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  avatarOption: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  avatarOptionEmoji: { fontSize: 32 },
});

export default ProfileScreen;
