import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, RefreshControl, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../src/constants/colors';
import { chatApi, type ChatThread } from '../../src/services/api';
import { useApp } from '../../src/context/AppContext';
import { Fonts } from '../../src/constants/typography';

type InboxTab = 'messages' | 'notifications';

type ConversationRow = {
  id: string;
  routeOrderId: string;
  productId?: string;
  otherParty: string;
  title: string;
  preview: string;
  imageUrl?: string;
  dateLabel: string;
  unread: boolean;
  badge: 'offer' | 'system' | null;
};

function formatMessagesDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
  });
}

function getPreview(thread: ChatThread) {
  if (!thread.lastMessage) return 'Ask about the item or send an offer.';
  if (thread.lastMessage.kind === 'OFFER' && thread.lastMessage.offer) {
    if (thread.lastMessage.offer.status === 'PENDING') return 'Offer pending response.';
    if (thread.lastMessage.offer.status === 'ACCEPTED') return 'Offer accepted. Continue to checkout.';
    if (thread.lastMessage.offer.status === 'DECLINED') return 'Offer declined.';
  }
  if (thread.lastMessage.kind === 'SYSTEM') return thread.lastMessage.message;
  return thread.lastMessage.message;
}

function mapThreads(threads: ChatThread[], currentUserId?: string): ConversationRow[] {
  return threads.map((thread) => {
    const isBuyer = currentUserId === thread.buyerId;
    const lastMessage = thread.lastMessage;
    return {
      id: thread.id,
      routeOrderId: thread.id,
      productId: thread.productId,
      otherParty: isBuyer ? (thread.sellerName ?? 'Seller') : (thread.buyerName ?? 'Buyer'),
      title: thread.productTitle ?? 'Marketplace item',
      preview: getPreview(thread),
      imageUrl: thread.productImage,
      dateLabel: formatMessagesDate(thread.updatedAt),
      unread: !!lastMessage && !lastMessage.isRead && lastMessage.senderId !== currentUserId,
      badge: lastMessage?.kind === 'OFFER' ? 'offer' : lastMessage?.kind === 'SYSTEM' ? 'system' : null,
    };
  });
}

export default function ChatHomeScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<InboxTab>(tab === 'notifications' ? 'notifications' : 'messages');
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await chatApi.listThreads();
    if (res.success && Array.isArray(res.data)) setThreads(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (tab === 'notifications') {
      setActiveTab('notifications');
      return;
    }
    if (tab === 'messages') {
      setActiveTab('messages');
    }
  }, [tab]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const rows = useMemo(() => mapThreads(threads, user?.id), [threads, user?.id]);
  const unreadCount = rows.filter((item) => item.unread).length;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 10 }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Chat</Text>
          <Text style={styles.subtitle}>Stay in Bazaar for safer conversations and offers.</Text>
        </View>
        <TouchableOpacity activeOpacity={0.9} style={styles.headerIcon}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#0E8E84" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={[styles.tabPill, activeTab === 'messages' && styles.tabPillActive]}
          onPress={() => setActiveTab('messages')}
        >
          <Text style={[styles.tabText, activeTab === 'messages' && styles.tabTextActive]}>Conversations</Text>
          {unreadCount > 0 ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.9}
          style={[styles.tabPill, activeTab === 'notifications' && styles.tabPillActive]}
          onPress={() => setActiveTab('notifications')}
        >
          <Text style={[styles.tabText, activeTab === 'notifications' && styles.tabTextActive]}>Safety updates</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'messages' ? (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 88 }]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.92}
              style={styles.messageRow}
              onPress={() => router.push({
                pathname: '/chat/[orderId]',
                params: item.productId ? { orderId: item.routeOrderId, productId: item.productId } : { orderId: item.routeOrderId },
              })}
            >
              <View style={styles.thumbWrap}>
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
                ) : (
                  <View style={[styles.thumb, styles.thumbFallback]}>
                    <Ionicons name="image-outline" size={20} color="#9AAAB6" />
                  </View>
                )}

                {item.badge === 'offer' ? (
                  <View style={[styles.badgeBubble, styles.badgeOffer]}>
                    <Ionicons name="cash-outline" size={13} color="#FFFFFF" />
                  </View>
                ) : item.badge === 'system' ? (
                  <View style={[styles.badgeBubble, styles.badgeSystem]}>
                    <Ionicons name="information-outline" size={14} color="#FFFFFF" />
                  </View>
                ) : null}
              </View>

              <View style={styles.content}>
                <View style={styles.metaRow}>
                  <Text style={styles.name} numberOfLines={1}>{item.otherParty}</Text>
                  <Text style={styles.date}>{item.dateLabel}</Text>
                </View>

                <Text style={styles.productTitle} numberOfLines={1}>{item.title}</Text>
                <View style={styles.previewRow}>
                  <Text style={[styles.preview, item.unread && styles.previewUnread]} numberOfLines={1}>{item.preview}</Text>
                  {item.unread ? <View style={styles.dot} /> : null}
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="chatbubble-ellipses-outline" size={38} color="#B8C7D0" />
                <Text style={styles.emptyTitle}>No conversations yet</Text>
                <Text style={styles.emptyCopy}>When you message a seller from a product, the conversation will appear here.</Text>
              </View>
            ) : null
          }
        />
      ) : (
        <View style={styles.noticeWrap}>
          <View style={styles.noticeCard}>
            <Ionicons name="shield-outline" size={26} color="#0E8E84" />
            <Text style={styles.noticeTitle}>Bazaar safety reminders</Text>
            <Text style={styles.noticeCopy}>Keep payments and communication inside the app. Avoid sharing phone numbers, emails, or external links.</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    color: '#13202A',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#73848E',
    fontFamily: Fonts.regular,
    maxWidth: 270,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECF8F6',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    backgroundColor: '#F2F6F8',
  },
  tabPillActive: {
    backgroundColor: '#22313F',
  },
  tabText: {
    fontSize: 14,
    color: '#22313F',
    fontFamily: Fonts.bold,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    backgroundColor: '#46D0BF',
  },
  unreadBadgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  listContent: {
    paddingBottom: 24,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F5',
    backgroundColor: '#FFFFFF',
  },
  thumbWrap: {
    position: 'relative',
    width: 70,
    marginRight: 12,
  },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: '#EEF2F4',
  },
  thumbFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeBubble: {
    position: 'absolute',
    right: 6,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeOffer: {
    backgroundColor: '#0E8E84',
  },
  badgeSystem: {
    backgroundColor: '#13202A',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 15,
    color: '#13202A',
    fontFamily: Fonts.bold,
  },
  date: {
    fontSize: 12,
    color: '#7C8D98',
    fontFamily: Fonts.medium,
  },
  productTitle: {
    fontSize: 13,
    color: '#4C5D67',
    fontFamily: Fonts.medium,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  preview: {
    flex: 1,
    fontSize: 13,
    color: '#7B8A94',
    fontFamily: Fonts.regular,
  },
  previewUnread: {
    color: '#22313F',
    fontFamily: Fonts.medium,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#46D0BF',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 84,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 17,
    color: '#22313F',
    fontFamily: Fonts.bold,
  },
  emptyCopy: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#7C8D98',
    textAlign: 'center',
    fontFamily: Fonts.regular,
  },
  noticeWrap: {
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  noticeCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#CBEAE3',
    backgroundColor: '#F3FCFA',
    padding: 18,
  },
  noticeTitle: {
    marginTop: 12,
    fontSize: 16,
    color: '#16303D',
    fontFamily: Fonts.bold,
  },
  noticeCopy: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#55737F',
    fontFamily: Fonts.regular,
  },
});
