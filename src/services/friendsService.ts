/**
 * Friends Service
 * Handles friend requests, friend list, and user search
 */

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { getDb, getAuthInstance } from '../config/firebase';

// Types
export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarEmoji: string;
  photoUrl?: string;
  bannerUrl?: string;
  level: number;
  createdAt: string;
}

export interface PublicGoalSummary {
  id: string;
  title: string;
  category: string;
  progress: number;
  isCompleted: boolean;
  createdAt?: string;
  completedAt?: string;
}

export interface PublicAchievementSummary {
  id: string;
  title: string;
  emoji: string;
  unlockedAt: string;
}

export interface UserProfileDetails extends UserProfile {
  xp: number;
  totalGoalsCompleted: number;
  totalGoalsCreated: number;
  goalFeedMode: 'active' | 'completed';
  goals: PublicGoalSummary[];
  achievements: PublicAchievementSummary[];
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserEmoji: string;
  fromUserPhotoUrl?: string;
  toUserId: string;
  toUserName: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Timestamp;
}

export interface Friend {
  id: string;
  displayName: string;
  email: string;
  avatarEmoji: string;
  photoUrl?: string;
  level: number;
  friendSince: Timestamp;
}

const resolvePhotoUrl = (
  data?: any,
  authPhotoUrl?: string | null
): string | null => {
  if (!data) {
    return authPhotoUrl ?? null;
  }

  return (
    data.photoUrl ??
    data.photoURL ??
    data.profile?.photoUrl ??
    data.profile?.photoURL ??
    authPhotoUrl ??
    null
  );
};

export const getUserProfileById = async (userId: string): Promise<UserProfile | null> => {
  const db = getDb();

  try {
    const userRef = doc(db, 'users', userId);
    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {
      return null;
    }

    const data = userSnapshot.data();
    return {
      id: userId,
      email: data.email || '',
      displayName: data.displayName || data.profile?.name || 'User',
      avatarEmoji: data.avatarEmoji || data.profile?.avatarEmoji || '👤',
      photoUrl: resolvePhotoUrl(data) || undefined,
      bannerUrl: data.bannerUrl || data.profile?.bannerUrl,
      level: data.level || data.profile?.level || 1,
      createdAt: data.createdAt || '',
    };
  } catch (error) {
    console.error('Error getting user profile by id:', error);
    return null;
  }
};

export const getUserProfileDetailsById = async (
  userId: string
): Promise<UserProfileDetails | null> => {
  const db = getDb();

  const toMillis = (value?: string): number => {
    if (!value) return 0;
    const ms = new Date(value).getTime();
    return Number.isFinite(ms) ? ms : 0;
  };

  try {
    const userRef = doc(db, 'users', userId);
    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {
      return null;
    }

    const data = userSnapshot.data();
    const profileData = data.profile || {};

    const goalsRaw = Array.isArray(data.goals) ? data.goals : [];
    const goalSummaries: PublicGoalSummary[] = goalsRaw
      .filter((goal: any) => goal && typeof goal === 'object')
      .map((goal: any) => ({
        id: goal.id || '',
        title: goal.title || 'Untitled Goal',
        category: goal.category || 'General',
        progress: Number(goal.progress) || 0,
        isCompleted: Boolean(goal.isCompleted),
        createdAt: goal.createdAt,
        completedAt: goal.completedAt,
      }))
      .filter((goal: PublicGoalSummary) => Boolean(goal.id));

    const activeGoals = goalSummaries
      .filter((goal) => !goal.isCompleted)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));

    const completedGoals = goalSummaries
      .filter((goal) => goal.isCompleted)
      .sort(
        (a, b) =>
          toMillis(b.completedAt || b.createdAt) - toMillis(a.completedAt || a.createdAt)
      );

    const selectedGoals = (activeGoals.length > 0 ? activeGoals : completedGoals).slice(0, 3);
    const goalFeedMode: 'active' | 'completed' = activeGoals.length > 0 ? 'active' : 'completed';

    const achievementsRaw = Array.isArray(data.achievements)
      ? data.achievements
      : [];
    const unlockedAchievements: PublicAchievementSummary[] = achievementsRaw
      .filter((achievement: any) => achievement && typeof achievement === 'object')
      .filter((achievement: any) => Boolean(achievement.unlockedAt))
      .map((achievement: any) => ({
        id: achievement.id || '',
        title: achievement.title || 'Achievement',
        emoji: achievement.emoji || '🏅',
        unlockedAt: achievement.unlockedAt,
      }))
      .filter((achievement: PublicAchievementSummary) => Boolean(achievement.id))
      .sort((a, b) => toMillis(b.unlockedAt) - toMillis(a.unlockedAt))
      .slice(0, 3);

    return {
      id: userId,
      email: data.email || '',
      displayName: data.displayName || profileData.name || 'User',
      avatarEmoji: data.avatarEmoji || profileData.avatarEmoji || '👤',
      photoUrl: resolvePhotoUrl(data) || undefined,
      bannerUrl: data.bannerUrl || profileData.bannerUrl,
      level: data.level || profileData.level || 1,
      createdAt: data.createdAt || '',
      xp: Number(profileData.xp) || 0,
      totalGoalsCompleted:
        Number(profileData.totalGoalsCompleted) ||
        goalSummaries.filter((goal) => goal.isCompleted).length,
      totalGoalsCreated:
        Number(profileData.totalGoalsCreated) || goalSummaries.length,
      goalFeedMode: goalFeedMode,
      goals: selectedGoals,
      achievements: unlockedAchievements,
    };
  } catch (error) {
    console.error('Error getting user profile details by id:', error);
    return null;
  }
};

// Get current user ID
const getCurrentUserId = (): string | null => {
  const auth = getAuthInstance();
  return auth.currentUser?.uid || null;
};

// Search users by email or display name
export const searchUsers = async (searchQuery: string): Promise<UserProfile[]> => {
  const db = getDb();
  const currentUserId = getCurrentUserId();

  if (!currentUserId || !searchQuery.trim()) return [];

  try {
    const usersRef = collection(db, 'users');
    const searchLower = searchQuery.toLowerCase();

    // Get all users and filter (Firestore doesn't support case-insensitive search)
    const snapshot = await getDocs(usersRef);
    const users: UserProfile[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (doc.id !== currentUserId) {
        const email = (data.email || '').toLowerCase();
        const name = (data.displayName || '').toLowerCase();

        if (email.includes(searchLower) || name.includes(searchLower)) {
          users.push({
            id: doc.id,
            email: data.email || '',
            displayName: data.displayName || data.profile?.name || 'User',
            avatarEmoji: data.avatarEmoji || data.profile?.avatarEmoji || '👤',
            photoUrl: resolvePhotoUrl(data) || undefined,
            bannerUrl: data.bannerUrl || data.profile?.bannerUrl,
            level: data.level || data.profile?.level || 1,
            createdAt: data.createdAt || '',
          });
        }
      }
    });

    return users.slice(0, 20); // Limit results
  } catch (error) {
    console.error('Error searching users:', error);
    return [];
  }
};

// Send friend request
export const sendFriendRequest = async (toUserId: string, toUserName: string): Promise<boolean> => {
  const db = getDb();
  const auth = getAuthInstance();
  const currentUser = auth.currentUser;

  if (!currentUser) return false;
  if (currentUser.uid === toUserId) return false;

  try {
    // Check if request already exists
    const existingQuery = query(
      collection(db, 'friendRequests'),
      where('fromUserId', '==', currentUser.uid),
      where('toUserId', '==', toUserId)
    );
    const existing = await getDocs(existingQuery);
    if (!existing.empty) {
      console.log('Friend request already sent');
      return false;
    }

    // Check if a reverse pending request already exists
    const reverseQuery = query(
      collection(db, 'friendRequests'),
      where('fromUserId', '==', toUserId),
      where('toUserId', '==', currentUser.uid),
      where('status', '==', 'pending')
    );
    const reverseExisting = await getDocs(reverseQuery);
    if (!reverseExisting.empty) {
      console.log('Reverse pending request already exists');
      return false;
    }

    // Check if already friends
    const friendDoc = await getDoc(doc(db, 'users', currentUser.uid, 'friends', toUserId));
    if (friendDoc.exists()) {
      console.log('Already friends');
      return false;
    }

    // Get current user's profile for the request
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    const userData = userDoc.data();

    // Create friend request
    const requestRef = doc(collection(db, 'friendRequests'));
    await setDoc(requestRef, {
      fromUserId: currentUser.uid,
      fromUserName: userData?.displayName || currentUser.displayName || 'User',
      fromUserEmoji: userData?.avatarEmoji || '👤',
      fromUserPhotoUrl: resolvePhotoUrl(userData, currentUser.photoURL),
      toUserId: toUserId,
      toUserName: toUserName,
      status: 'pending',
      createdAt: serverTimestamp(),
    });

    return true;
  } catch (error) {
    console.error('Error sending friend request:', error);
    return false;
  }
};

// Accept friend request
export const acceptFriendRequest = async (requestId: string, fromUserId: string, fromUserName: string, fromUserEmoji: string, fromUserPhotoUrl?: string): Promise<boolean> => {
  const db = getDb();
  const auth = getAuthInstance();
  const currentUserId = getCurrentUserId();

  if (!currentUserId) return false;

  try {
    // Update request status
    await updateDoc(doc(db, 'friendRequests', requestId), {
      status: 'accepted',
    });

    // Get current user data
    const currentUserDoc = await getDoc(doc(db, 'users', currentUserId));
    const currentUserData = currentUserDoc.data();
    const fromUserDoc = await getDoc(doc(db, 'users', fromUserId));
    const fromUserData = fromUserDoc.data();
    const resolvedFromUserPhotoUrl = resolvePhotoUrl(fromUserData, fromUserPhotoUrl ?? null);

    // Add to both users' friends list
    const friendSince = serverTimestamp();

    // Add friend to current user
    await setDoc(doc(db, 'users', currentUserId, 'friends', fromUserId), {
      displayName: fromUserName,
      avatarEmoji: fromUserEmoji,
      photoUrl: resolvedFromUserPhotoUrl,
      friendSince: friendSince,
    });

    // Add current user to friend's list
    await setDoc(doc(db, 'users', fromUserId, 'friends', currentUserId), {
      displayName: currentUserData?.displayName || 'User',
      avatarEmoji: currentUserData?.avatarEmoji || '👤',
      photoUrl: resolvePhotoUrl(currentUserData, auth.currentUser?.photoURL),
      friendSince: friendSince,
    });

    // Delete the request
    await deleteDoc(doc(db, 'friendRequests', requestId));

    return true;
  } catch (error) {
    console.error('Error accepting friend request:', error);
    return false;
  }
};

// Reject friend request
export const rejectFriendRequest = async (requestId: string): Promise<boolean> => {
  const db = getDb();

  try {
    await deleteDoc(doc(db, 'friendRequests', requestId));
    return true;
  } catch (error) {
    console.error('Error rejecting friend request:', error);
    return false;
  }
};

// Get pending friend requests (received)
export const subscribeToPendingRequests = (
  callback: (requests: FriendRequest[]) => void
): (() => void) => {
  const db = getDb();
  const currentUserId = getCurrentUserId();

  if (!currentUserId) {
    callback([]);
    return () => { };
  }

  const requestsQuery = query(
    collection(db, 'friendRequests'),
    where('toUserId', '==', currentUserId),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(requestsQuery, (snapshot) => {
    const requests: FriendRequest[] = [];
    snapshot.forEach((doc) => {
      requests.push({
        id: doc.id,
        ...doc.data(),
      } as FriendRequest);
    });
    callback(requests);
  }, (error) => {
    console.error('Error subscribing to requests:', error);
    callback([]);
  });
};

// Get friends list
export const subscribeToFriends = (
  callback: (friends: Friend[]) => void
): (() => void) => {
  const db = getDb();
  const currentUserId = getCurrentUserId();
  const profileCache = new Map<string, { data: any; ts: number }>();
  const PROFILE_CACHE_TTL_MS = 60 * 1000;
  let latestSnapshotToken = 0;

  if (!currentUserId) {
    callback([]);
    return () => { };
  }

  const friendsRef = collection(db, 'users', currentUserId, 'friends');

  return onSnapshot(friendsRef, async (snapshot) => {
    const snapshotToken = ++latestSnapshotToken;
    const baseFriends: Friend[] = snapshot.docs.map((snapshotDoc) => {
      const data = snapshotDoc.data();
      return {
        id: snapshotDoc.id,
        displayName: data.displayName || 'Friend',
        email: data.email || '',
        avatarEmoji: data.avatarEmoji || '👤',
        photoUrl: resolvePhotoUrl(data) || undefined,
        level: data.level || 1,
        friendSince: data.friendSince,
      } as Friend;
    });

    const enrichedFriends = await Promise.all(baseFriends.map(async (friend) => {
      const hasEnoughData = Boolean(
        friend.photoUrl &&
        friend.avatarEmoji &&
        friend.avatarEmoji !== '👤' &&
        friend.displayName &&
        friend.displayName !== 'Friend'
      );

      try {
        const now = Date.now();
        const cached = profileCache.get(friend.id);
        const isCached = Boolean(cached && now - cached.ts < PROFILE_CACHE_TTL_MS);
        const userData = isCached
          ? cached?.data
          : (await getDoc(doc(db, 'users', friend.id))).data();

        if (!userData) {
          return friend;
        }

        if (!isCached) {
          profileCache.set(friend.id, { data: userData, ts: now });
        }

        return {
          ...friend,
          displayName: friend.displayName === 'Friend'
            ? (userData.displayName || userData.profile?.name || friend.displayName)
            : friend.displayName,
          email: friend.email || userData.email || '',
          avatarEmoji: friend.avatarEmoji === '👤'
            ? (userData.avatarEmoji || userData.profile?.avatarEmoji || friend.avatarEmoji)
            : friend.avatarEmoji,
          photoUrl: friend.photoUrl || resolvePhotoUrl(userData) || undefined,
          level: Number(userData.level || userData.profile?.level || friend.level || 1),
        } as Friend;
      } catch (lookupError) {
        console.error('Error enriching friend data:', lookupError);
        return {
          ...friend,
          level: Number(friend.level || 1),
        } as Friend;
      }
    }));

    if (snapshotToken !== latestSnapshotToken) {
      return;
    }

    callback(enrichedFriends);
  }, (error) => {
    console.error('Error subscribing to friends:', error);
    callback([]);
  });
};

// Remove friend
export const removeFriend = async (friendId: string): Promise<boolean> => {
  const db = getDb();
  const currentUserId = getCurrentUserId();

  if (!currentUserId) return false;

  try {
    // Remove from both users
    await deleteDoc(doc(db, 'users', currentUserId, 'friends', friendId));
    await deleteDoc(doc(db, 'users', friendId, 'friends', currentUserId));
    return true;
  } catch (error) {
    console.error('Error removing friend:', error);
    return false;
  }
};

// Save user profile to Firestore (call on signup/signin)
export const saveUserProfile = async (): Promise<void> => {
  const db = getDb();
  const auth = getAuthInstance();
  const currentUser = auth.currentUser;

  if (!currentUser) return;

  try {
    const userRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      // Create new user profile
      await setDoc(userRef, {
        email: currentUser.email,
        displayName: currentUser.displayName || 'User',
        avatarEmoji: '🪄',
        photoUrl: currentUser.photoURL || null,
        bannerUrl: null,
        level: 1,
        createdAt: serverTimestamp(),
      });
    } else {
      // Update existing profile
      const existing = userDoc.data() || {};
      await updateDoc(userRef, {
        email: currentUser.email,
        displayName: currentUser.displayName || existing.displayName || existing.profile?.name || 'User',
        avatarEmoji: existing.avatarEmoji || existing.profile?.avatarEmoji || '🪄',
        level: existing.level || existing.profile?.level || 1,
        photoUrl: resolvePhotoUrl(existing, currentUser.photoURL),
        bannerUrl: existing.bannerUrl ?? existing.profile?.bannerUrl ?? null,
      });
    }
  } catch (error) {
    console.error('Error saving user profile:', error);
  }
};
