/**
 * Chat List Screen
 * Shows all conversations with friends
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { subscribeToChats, Chat } from '../services/chatService';

export default function ChatListScreen({ navigation }: any) {
  const { theme } = useTheme();
  const { user, isGuest } = useAuth();
  
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  // Subscribe to chats
  useEffect(() => {
    if (isGuest || !user) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToChats((chatsList) => {
      setChats(chatsList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, isGuest]);

  // Format timestamp
  const formatTime = (timestamp: any): string => {
    if (!timestamp) return '';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } else if (diffDays === 1) {
        return 'Yesterday';
      } else if (diffDays < 7) {
        return date.toLocaleDateString([], { weekday: 'short' });
      } else {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      }
    } catch {
      return '';
    }
  };

  // Get friend info from chat
  const getFriendInfo = (chat: Chat) => {
    const friendId = chat.participants.find(id => id !== user?.uid) || '';
    const rawLevel = chat.participantLevels?.[friendId];
    const normalizedLevel = Number.isFinite(rawLevel) && (rawLevel as number) > 0
      ? Math.floor(rawLevel as number)
      : 1;

    return {
      id: friendId,
      name: chat.participantNames?.[friendId] || 'Friend',
      emoji: chat.participantEmojis?.[friendId] || '👤',
      level: normalizedLevel,
    };
  };

  // Get unread count for current user
  const getUnreadCount = (chat: Chat): number => {
    return chat.unreadCount?.[user?.uid || ''] || 0;
  };

  // Render chat item
  const renderChatItem = ({ item }: { item: Chat }) => {
    const friend = getFriendInfo(item);
    const unreadCount = getUnreadCount(item);
    const isUnread = unreadCount > 0;
    
    return (
      <TouchableOpacity
        style={[styles.chatCard, { backgroundColor: theme.surface }]}
        onPress={() => navigation.navigate('Chat', {
          chatId: item.id,
          friendName: friend.name,
          friendEmoji: friend.emoji,
          friendLevel: friend.level,
        })}
        activeOpacity={0.7}
      >
        <View style={styles.avatarContainer}>
          <Text style={styles.avatar}>{friend.emoji}</Text>
          {isUnread && (
            <View style={[styles.unreadBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.unreadText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <Text style={[
              styles.friendName, 
              { color: theme.text },
              isUnread && styles.unreadName
            ]}>
              {friend.name}
            </Text>
            <Text style={[styles.timeText, { color: theme.textTertiary }]}>
              {formatTime(item.lastMessageTime)}
            </Text>
          </View>
          <Text 
            style={[
              styles.lastMessage, 
              { color: isUnread ? theme.text : theme.textSecondary },
              isUnread && styles.unreadMessage
            ]}
            numberOfLines={1}
          >
            {`Level ${friend.level} • `}
            {item.lastMessageSenderId === user?.uid ? 'You: ' : ''}
            {item.lastMessage || 'No messages yet'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Guest mode view
  if (isGuest) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Messages</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.guestContainer}>
          <Text style={styles.guestEmoji}>💬</Text>
          <Text style={[styles.guestTitle, { color: theme.text }]}>Chat Feature</Text>
          <Text style={[styles.guestText, { color: theme.textSecondary }]}>
            Create an account to message your friends!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Messages</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={chats}
          renderItem={renderChatItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No Conversations</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                Start chatting with your friends!
              </Text>
              <TouchableOpacity
                style={[styles.findFriendsButton, { backgroundColor: theme.primary }]}
                onPress={() => navigation.navigate('Friends')}
              >
                <Text style={styles.findFriendsText}>Find Friends</Text>
              </TouchableOpacity>
            </View>
          }
        />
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
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
    width: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerRight: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    fontSize: 44,
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  chatInfo: {
    flex: 1,
    marginLeft: 14,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
  },
  unreadName: {
    fontWeight: '700',
  },
  timeText: {
    fontSize: 12,
  },
  lastMessage: {
    fontSize: 14,
  },
  unreadMessage: {
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyEmoji: {
    fontSize: 70,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 24,
  },
  findFriendsButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 25,
  },
  findFriendsText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  guestContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  guestEmoji: {
    fontSize: 70,
    marginBottom: 16,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  guestText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
