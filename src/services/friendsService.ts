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
            photoUrl: data.photoUrl || data.profile?.photoUrl,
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
      fromUserPhotoUrl: userData?.photoUrl || null,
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

    // Add to both users' friends list
    const friendSince = serverTimestamp();

    // Add friend to current user
    await setDoc(doc(db, 'users', currentUserId, 'friends', fromUserId), {
      displayName: fromUserName,
      avatarEmoji: fromUserEmoji,
      photoUrl: fromUserPhotoUrl || null,
      friendSince: friendSince,
    });

    // Add current user to friend's list
    await setDoc(doc(db, 'users', fromUserId, 'friends', currentUserId), {
      displayName: currentUserData?.displayName || 'User',
      avatarEmoji: currentUserData?.avatarEmoji || '👤',
      photoUrl: currentUserData?.photoUrl || null,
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

  if (!currentUserId) {
    callback([]);
    return () => { };
  }

  const friendsRef = collection(db, 'users', currentUserId, 'friends');

  return onSnapshot(friendsRef, (snapshot) => {
    const friends: Friend[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      friends.push({
        id: doc.id,
        displayName: data.displayName || 'Friend',
        email: data.email || '',
        avatarEmoji: data.avatarEmoji || '👤',
        photoUrl: data.photoUrl,
        level: data.level || 1,
        friendSince: data.friendSince,
      } as Friend);
    });
    callback(friends);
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
        avatarEmoji: '🚀',
        photoUrl: null,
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
        avatarEmoji: existing.avatarEmoji || existing.profile?.avatarEmoji || '🚀',
        level: existing.level || existing.profile?.level || 1,
        photoUrl: existing.photoUrl ?? existing.profile?.photoUrl ?? null,
        bannerUrl: existing.bannerUrl ?? existing.profile?.bannerUrl ?? null,
      });
    }
  } catch (error) {
    console.error('Error saving user profile:', error);
  }
};
