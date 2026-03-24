/**
 * Friends Screen
 * View friends, pending requests, and search for users
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  subscribeToPendingRequests,
  subscribeToFriends,
  removeFriend,
  UserProfile,
  FriendRequest,
  Friend,
} from '../services/friendsService';
import { getOrCreateChat, subscribeToChats, Chat } from '../services/chatService';

type TabType = 'friends' | 'requests' | 'search';

export default function FriendsScreen({ navigation }: any) {
  const { theme } = useTheme();
  const { user, isGuest } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('friends');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadByFriend, setUnreadByFriend] = useState<{ [friendId: string]: number }>({});

  // Subscribe to friends and requests
  useEffect(() => {
    if (isGuest || !user) return;

    const unsubFriends = subscribeToFriends((friendsList) => {
      setFriends(friendsList);
    });

    const unsubRequests = subscribeToPendingRequests((requestsList) => {
      setRequests(requestsList);
    });

    return () => {
      unsubFriends();
      unsubRequests();
    };
  }, [user, isGuest]);

  // Subscribe to chats to track unread messages per friend
  useEffect(() => {
    if (isGuest || !user) return;

    const unsubChats = subscribeToChats((chats) => {
      const unreadMap: { [friendId: string]: number } = {};
      chats.forEach((chat) => {
        // Find the friend's ID (the other participant)
        const friendId = chat.participants.find((p) => p !== user.uid);
        if (friendId) {
          const myUnread = chat.unreadCount?.[user.uid] || 0;
          if (myUnread > 0) {
            unreadMap[friendId] = myUnread;
          }
        }
      });
      setUnreadByFriend(unreadMap);
    });

    return () => unsubChats();
  }, [user, isGuest]);

  // Search users
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const results = await searchUsers(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Send friend request
  const handleSendRequest = async (userId: string, userName: string) => {
    setLoading(true);
    const success = await sendFriendRequest(userId, userName);
    setLoading(false);

    if (success) {
      Alert.alert('Success', `Friend request sent to ${userName}!`);
      // Remove from search results
      setSearchResults(prev => prev.filter(u => u.id !== userId));
    } else {
      Alert.alert('Error', 'Could not send friend request. You may already be friends or have a pending request.');
    }
  };

  // Accept friend request
  const handleAcceptRequest = async (request: FriendRequest) => {
    setLoading(true);
    const success = await acceptFriendRequest(
      request.id,
      request.fromUserId,
      request.fromUserName,
      request.fromUserEmoji,
      request.fromUserPhotoUrl
    );
    setLoading(false);

    if (success) {
      Alert.alert('Success', `You are now friends with ${request.fromUserName}!`);
    } else {
      Alert.alert('Error', 'Could not accept friend request');
    }
  };

  // Reject friend request
  const handleRejectRequest = async (requestId: string) => {
    const success = await rejectFriendRequest(requestId);
    if (!success) {
      Alert.alert('Error', 'Could not reject friend request');
    }
  };

  // Remove friend
  const handleRemoveFriend = async (friend: Friend) => {
    Alert.alert(
      'Remove Friend',
      `Are you sure you want to remove ${friend.displayName} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const success = await removeFriend(friend.id);
            if (!success) {
              Alert.alert('Error', 'Could not remove friend');
            }
          },
        },
      ]
    );
  };

  // Start chat with friend
  const handleStartChat = async (friend: Friend) => {
    setLoading(true);
    const chatId = await getOrCreateChat(friend.id, friend.displayName, friend.avatarEmoji);
    setLoading(false);

    if (chatId) {
      navigation.navigate('Chat', {
        chatId,
        friendName: friend.displayName,
        friendEmoji: friend.avatarEmoji,
      });
    } else {
      Alert.alert('Error', 'Could not start chat');
    }
  };

  const openUserProfile = (params: {
    userId: string;
    displayName: string;
    email?: string;
    avatarEmoji?: string;
    photoUrl?: string;
    level?: number;
    isFriend?: boolean;
    hasPendingRequest?: boolean;
  }) => {
    navigation.navigate('UserProfile', {
      userId: params.userId,
      displayName: params.displayName,
      email: params.email,
      avatarEmoji: params.avatarEmoji,
      photoUrl: params.photoUrl,
      level: params.level,
      isFriend: params.isFriend,
    });
  };

  // Guest mode view
  if (isGuest) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.guestContainer}>
          <Text style={styles.guestEmoji}>👥</Text>
          <Text style={[styles.guestTitle, { color: theme.text }]}>Friends Feature</Text>
          <Text style={[styles.guestText, { color: theme.textSecondary }]}>
            Create an account to add friends, send messages, and share your progress!
          </Text>
          <TouchableOpacity
            style={[styles.createAccountButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.createAccountText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Render friend item
  const renderFriendItem = ({ item }: { item: Friend }) => {
    const unreadCount = unreadByFriend[item.id] || 0;

    return (
      <View style={[styles.friendCard, { backgroundColor: theme.surface }]}>
        <TouchableOpacity
          style={styles.friendInfo}
          onPress={() => openUserProfile({
            userId: item.id,
            displayName: item.displayName,
            email: item.email,
            avatarEmoji: item.avatarEmoji,
            photoUrl: item.photoUrl,
            level: item.level,
            isFriend: true,
          })}
          activeOpacity={0.8}
        >
          <View style={styles.avatarContainer}>
            {item.photoUrl ? (
              <Image source={{ uri: item.photoUrl }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.friendEmoji}>{item.avatarEmoji}</Text>
            )}
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.friendDetails}>
            <Text style={[styles.friendName, { color: theme.text }]}>{item.displayName}</Text>
            <Text style={[styles.friendLevel, { color: theme.textSecondary }]}>
              {unreadCount > 0 ? `${unreadCount} new message${unreadCount > 1 ? 's' : ''}` : `Level ${item.level || 1}`}
            </Text>
          </View>
        </TouchableOpacity>
        <View style={styles.friendActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: unreadCount > 0 ? '#EF4444' : theme.primary }]}
            onPress={() => handleStartChat(item)}
          >
            <Ionicons name="chatbubble" size={18} color="#FFF" />
            {unreadCount > 0 && (
              <View style={styles.chatButtonBadge}>
                <Text style={styles.chatButtonBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.error }]}
            onPress={() => handleRemoveFriend(item)}
          >
            <Ionicons name="person-remove" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Render request item
  const renderRequestItem = ({ item }: { item: FriendRequest }) => (
    <View style={[styles.requestCard, { backgroundColor: theme.surface }]}>
      <TouchableOpacity
        style={styles.friendInfo}
        onPress={() => openUserProfile({
          userId: item.fromUserId,
          displayName: item.fromUserName,
          avatarEmoji: item.fromUserEmoji,
          photoUrl: item.fromUserPhotoUrl,
          isFriend: false,
          hasPendingRequest: true,
        })}
        activeOpacity={0.8}
      >
        <View style={styles.avatarContainer}>
          {item.fromUserPhotoUrl ? (
            <Image source={{ uri: item.fromUserPhotoUrl }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.friendEmoji}>{item.fromUserEmoji}</Text>
          )}
        </View>
        <View style={styles.friendDetails}>
          <Text style={[styles.friendName, { color: theme.text }]}>{item.fromUserName}</Text>
          <Text style={[styles.requestLabel, { color: theme.textSecondary }]}>wants to be your friend</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.requestActions}>
        <TouchableOpacity
          style={[styles.acceptButton, { backgroundColor: theme.success }]}
          onPress={() => handleAcceptRequest(item)}
        >
          <Ionicons name="checkmark" size={20} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.rejectButton, { backgroundColor: theme.error }]}
          onPress={() => handleRejectRequest(item.id)}
        >
          <Ionicons name="close" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render search result item
  const renderSearchItem = ({ item }: { item: UserProfile }) => (
    <View style={[styles.friendCard, { backgroundColor: theme.surface }]}>
      <TouchableOpacity
        style={styles.friendInfo}
        onPress={() => openUserProfile({
          userId: item.id,
          displayName: item.displayName,
          email: item.email,
          avatarEmoji: item.avatarEmoji,
          photoUrl: item.photoUrl,
          level: item.level,
          isFriend: false,
        })}
        activeOpacity={0.8}
      >
        <View style={styles.avatarContainer}>
          {item.photoUrl ? (
            <Image source={{ uri: item.photoUrl }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.friendEmoji}>{item.avatarEmoji}</Text>
          )}
        </View>
        <View style={styles.friendDetails}>
          <Text style={[styles.friendName, { color: theme.text }]}>{item.displayName}</Text>
          <Text style={[styles.friendLevel, { color: theme.textSecondary }]}>{item.email}</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: theme.primary }]}
        onPress={() => handleSendRequest(item.id, item.displayName)}
      >
        <Ionicons name="person-add" size={18} color="#FFF" />
        <Text style={styles.addButtonText}>Add</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header redesigned */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Friends</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Connect and share progress 🪄</Text>
        </View>
        <TouchableOpacity
          style={[styles.chatListButton, { backgroundColor: theme.primary + '15' }]}
          onPress={() => navigation.navigate('ChatList')}
        >
          <Ionicons name="chatbubbles" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={[styles.tabContainer, { backgroundColor: theme.surface }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' && { backgroundColor: theme.primary }]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'friends' ? '#FFF' : theme.textSecondary }]}>
            Friends ({friends.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' && { backgroundColor: theme.primary }]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'requests' ? '#FFF' : theme.textSecondary }]}>
            Requests ({requests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'search' && { backgroundColor: theme.primary }]}
          onPress={() => setActiveTab('search')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'search' ? '#FFF' : theme.textSecondary }]}>
            Search
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar (only in search tab) */}
      {activeTab === 'search' && (
        <View style={styles.searchContainer}>
          <View style={[styles.searchBar, { backgroundColor: theme.surface }]}>
            <Ionicons name="search" size={20} color={theme.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search by email or name..."
              placeholderTextColor={theme.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity
            style={[styles.searchButton, { backgroundColor: theme.primary }]}
            onPress={handleSearch}
          >
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Loading indicator */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      )}

      {/* Content */}
      {activeTab === 'friends' && (
        <FlatList
          data={friends}
          renderItem={renderFriendItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { }} tintColor={theme.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>👥</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No friends yet. Search for users to add friends!
              </Text>
            </View>
          }
        />
      )}

      {activeTab === 'requests' && (
        <FlatList
          data={requests}
          renderItem={renderRequestItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>📬</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No pending friend requests
              </Text>
            </View>
          }
        />
      )}

      {activeTab === 'search' && (
        <FlatList
          data={searchResults}
          renderItem={renderSearchItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            searchQuery ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No users found. Try a different search term.
                </Text>
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  Search for users by email or display name
                </Text>
              </View>
            )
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 4,
    fontWeight: '500',
    opacity: 0.8,
  },
  chatListButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  searchButton: {
    paddingHorizontal: 20,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  friendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 14,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  friendEmoji: {
    fontSize: 30,
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  unreadBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  friendDetails: {
    flex: 1,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
  },
  friendLevel: {
    fontSize: 13,
    marginTop: 2,
  },
  friendActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  chatButtonBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FFF',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#EF4444',
  },
  chatButtonBadgeText: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: 'bold',
  },
  requestCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  requestLabel: {
    fontSize: 13,
    marginTop: 2,
  },
  requestActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    gap: 8,
  },
  acceptButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rejectButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  addButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  guestContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  guestEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  guestTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  guestText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  createAccountButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
  },
  createAccountText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
