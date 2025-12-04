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

// Create or get existing chat between two users
export const getOrCreateChat = async (friendId: string, friendName: string, friendEmoji: string): Promise<string | null> => {
  const db = getDb();
  const currentUserId = getCurrentUserId();
  const auth = getAuthInstance();
  const currentUser = auth.currentUser;
  
  if (!currentUserId || !currentUser) return null;
  
  try {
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
  
  return onSnapshot(chatsQuery, (snapshot) => {
    const chats: Chat[] = [];
    snapshot.forEach((doc) => {
      chats.push({
        id: doc.id,
        ...doc.data(),
      } as Chat);
    });
    // Sort in memory instead
    chats.sort((a, b) => {
      const timeA = a.lastMessageTime?.toMillis?.() || 0;
      const timeB = b.lastMessageTime?.toMillis?.() || 0;
      return timeB - timeA;
    });
    callback(chats);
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
