/**
 * Chat Service
 * Handles real-time messaging between friends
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
  updateDoc,
  serverTimestamp,
  Timestamp,
  limit,
  addDoc,
} from 'firebase/firestore';
import { getDb, getAuthInstance } from '../config/firebase';

// Types
export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Timestamp;
  read: boolean;
}

export interface Chat {
  id: string;
  participants: string[];
  participantNames: { [key: string]: string };
  participantEmojis: { [key: string]: string };
  participantLevels?: { [key: string]: number };
  lastMessage: string;
  lastMessageTime: Timestamp;
  lastMessageSenderId: string;
  unreadCount: { [key: string]: number };
}

// Get current user ID
const getCurrentUserId = (): string | null => {
  const auth = getAuthInstance();
  return auth.currentUser?.uid || null;
};

const toValidLevel = (value: unknown): number => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? Math.floor(numeric) : 1;
};

// Create or get existing chat between two users
export const getOrCreateChat = async (friendId: string, friendName: string, friendEmoji: string): Promise<string | null> => {
  const db = getDb();
  const currentUserId = getCurrentUserId();
  const auth = getAuthInstance();
  const currentUser = auth.currentUser;
  
  if (!currentUserId || !currentUser) return null;
  
  try {
    const friendshipDoc = await getDoc(doc(db, 'users', currentUserId, 'friends', friendId));
    if (!friendshipDoc.exists()) {
      console.log('Chat blocked: users are not friends');
      return null;
    }

    // Check if chat already exists
    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('participants', 'array-contains', currentUserId)
    );
    
    const snapshot = await getDocs(q);
    let existingChatId: string | null = null;
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.participants.includes(friendId)) {
        existingChatId = doc.id;
      }
    });
    
    if (existingChatId) {
      return existingChatId;
    }
    
    // Get current user's profile
    const userDoc = await getDoc(doc(db, 'users', currentUserId));
    const userData = userDoc.data();
    
    const friendDoc = await getDoc(doc(db, 'users', friendId));
    const friendData = friendDoc.data();

    // Create new chat
    const newChatRef = doc(collection(db, 'chats'));
    await setDoc(newChatRef, {
      participants: [currentUserId, friendId],
      participantNames: {
        [currentUserId]: userData?.displayName || currentUser.displayName || 'You',
        [friendId]: friendName,
      },
      participantEmojis: {
        [currentUserId]: userData?.avatarEmoji || '👤',
        [friendId]: friendEmoji,
      },
      participantLevels: {
        [currentUserId]: toValidLevel(userData?.level ?? userData?.profile?.level),
        [friendId]: toValidLevel(friendData?.level ?? friendData?.profile?.level),
      },
      lastMessage: '',
      lastMessageTime: serverTimestamp(),
      lastMessageSenderId: '',
      unreadCount: {
        [currentUserId]: 0,
        [friendId]: 0,
      },
      createdAt: serverTimestamp(),
    });
    
    return newChatRef.id;
  } catch (error) {
    console.error('Error creating chat:', error);
    return null;
  }
};

// Send a message
export const sendMessage = async (chatId: string, text: string): Promise<boolean> => {
  const db = getDb();
  const auth = getAuthInstance();
  const currentUser = auth.currentUser;
  
  if (!currentUser || !text.trim()) return false;
  
  try {
    // Get current user's name
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    const userData = userDoc.data();
    
    // Add message to messages subcollection
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    await addDoc(messagesRef, {
      chatId: chatId,
      senderId: currentUser.uid,
      senderName: userData?.displayName || currentUser.displayName || 'User',
      text: text.trim(),
      createdAt: serverTimestamp(),
      read: false,
    });
    
    // Update chat with last message
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    const chatData = chatDoc.data();
    
    // Get other participant ID
    const otherUserId = chatData?.participants.find((id: string) => id !== currentUser.uid);
    
    // Update unread count for the other user
    const newUnreadCount = { ...chatData?.unreadCount };
    if (otherUserId) {
      newUnreadCount[otherUserId] = (newUnreadCount[otherUserId] || 0) + 1;
    }
    
    await updateDoc(chatRef, {
      lastMessage: text.trim(),
      lastMessageTime: serverTimestamp(),
      lastMessageSenderId: currentUser.uid,
      unreadCount: newUnreadCount,
    });
    
    return true;
  } catch (error) {
    console.error('Error sending message:', error);
    return false;
  }
};

// Subscribe to messages in a chat
export const subscribeToMessages = (
  chatId: string,
  callback: (messages: Message[]) => void
): (() => void) => {
  const db = getDb();
  
  // Simple query - sort in memory to avoid index
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  
  return onSnapshot(messagesRef, (snapshot) => {
    const messages: Message[] = [];
    snapshot.forEach((doc) => {
      messages.push({
        id: doc.id,
        ...doc.data(),
      } as Message);
    });
    // Sort by createdAt in memory
    messages.sort((a, b) => {
      const timeA = a.createdAt?.toMillis?.() || 0;
      const timeB = b.createdAt?.toMillis?.() || 0;
      return timeA - timeB;
    });
    callback(messages);
  }, (error) => {
    console.error('Error subscribing to messages:', error);
    callback([]);
  });
};

// Subscribe to user's chats
export const subscribeToChats = (
  callback: (chats: Chat[]) => void
): (() => void) => {
  const db = getDb();
  const currentUserId = getCurrentUserId();
  
  if (!currentUserId) {
    callback([]);
    return () => {};
  }
  
  // Simplified query without orderBy to avoid index requirement
  const chatsQuery = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', currentUserId)
  );

  const LEVEL_CACHE_TTL_MS = 60 * 1000;
  const levelCache: Record<string, { level: number; fetchedAt: number }> = {};

  const getFriendLevel = async (friendId: string, fallbackLevel: number): Promise<number> => {
    const now = Date.now();
    const cached = levelCache[friendId];

    if (cached && now - cached.fetchedAt < LEVEL_CACHE_TTL_MS) {
      return cached.level;
    }

    try {
      const friendDoc = await getDoc(doc(db, 'users', friendId));
      const friendData = friendDoc.data();
      const friendLevel = toValidLevel(
        friendData?.level ?? friendData?.profile?.level ?? fallbackLevel
      );
      levelCache[friendId] = { level: friendLevel, fetchedAt: now };
      return friendLevel;
    } catch {
      return toValidLevel(fallbackLevel);
    }
  };
  
  return onSnapshot(chatsQuery, async (snapshot) => {
    try {
      const chats = await Promise.all(snapshot.docs.map(async (chatDoc) => {
        const chat = {
          id: chatDoc.id,
          ...chatDoc.data(),
        } as Chat;

        const friendId = chat.participants?.find((id) => id !== currentUserId);
        const participantLevels = { ...(chat.participantLevels || {}) };

        if (friendId) {
          const existingLevel = toValidLevel(participantLevels[friendId]);
          participantLevels[friendId] = await getFriendLevel(friendId, existingLevel);
        }

        chat.participantLevels = participantLevels;
        return chat;
      }));

      // Sort in memory instead
      chats.sort((a, b) => {
        const timeA = a.lastMessageTime?.toMillis?.() || 0;
        const timeB = b.lastMessageTime?.toMillis?.() || 0;
        return timeB - timeA;
      });
      callback(chats);
    } catch (error) {
      console.error('Error enriching chat list:', error);

      const fallbackChats: Chat[] = [];
      snapshot.forEach((chatDoc) => {
        fallbackChats.push({
          id: chatDoc.id,
          ...chatDoc.data(),
        } as Chat);
      });

      fallbackChats.sort((a, b) => {
        const timeA = a.lastMessageTime?.toMillis?.() || 0;
        const timeB = b.lastMessageTime?.toMillis?.() || 0;
        return timeB - timeA;
      });
      callback(fallbackChats);
    }
  }, (error) => {
    console.error('Error subscribing to chats:', error);
    callback([]);
  });
};

// Mark messages as read
export const markMessagesAsRead = async (chatId: string): Promise<void> => {
  const db = getDb();
  const currentUserId = getCurrentUserId();
  
  if (!currentUserId) return;
  
  try {
    // Reset unread count for current user
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    const chatData = chatDoc.data();
    
    if (chatData) {
      const newUnreadCount = { ...chatData.unreadCount };
      newUnreadCount[currentUserId] = 0;
      
      await updateDoc(chatRef, {
        unreadCount: newUnreadCount,
      });
    }
  } catch (error) {
    console.error('Error marking messages as read:', error);
  }
};

// Get unread message count for all chats
export const getUnreadCount = async (): Promise<number> => {
  const db = getDb();
  const currentUserId = getCurrentUserId();
  
  if (!currentUserId) return 0;
  
  try {
    const chatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUserId)
    );
    
    const snapshot = await getDocs(chatsQuery);
    let totalUnread = 0;
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      totalUnread += data.unreadCount?.[currentUserId] || 0;
    });
    
    return totalUnread;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};
