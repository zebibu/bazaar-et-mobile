import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GradientHeader } from '../../src/components/shared/GradientHeader';
import { chatApi, type ChatMessage, type ChatThread } from '../../src/services/api';
import { supabase } from '../../src/lib/supabase';
import { Colors } from '../../src/constants/colors';
import { useApp } from '../../src/context/AppContext';
import { ReportBlockSheet } from '../../src/features/chat/components/ReportBlockSheet';
import { useSingleStepBack } from '../../src/hooks/useSingleStepBack';

export default function OrderChatScreen() {
  const { orderId, productId } = useLocalSearchParams<{ orderId: string; productId?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, showNotification } = useApp();
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [acting, setActing] = useState(false);
  const [actionsVisible, setActionsVisible] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useSingleStepBack(() => router.back());

  useEffect(() => {
    if (!orderId && !productId) return;
    let active = true;

    const load = async () => {
      let threadRes;
      if (productId) {
        threadRes = await chatApi.getOrCreateProductThread(productId);
      } else if (orderId?.startsWith('product-thread-')) {
        const threadsRes = await chatApi.listThreads();
        if (!threadsRes.success || !threadsRes.data) {
          setLoading(false);
          showNotification(typeof threadsRes.error === 'string' ? threadsRes.error : 'Could not open chat.', 'error');
          return;
        }
        const existingThread = threadsRes.data.find((item) => item.id === orderId);
        threadRes = existingThread ? { success: true as const, data: existingThread } : { success: false as const, error: 'Could not open chat.' };
      } else {
        threadRes = await chatApi.getOrCreateThread(orderId);
      }
      if (!active) return;
      if (!threadRes.success || !threadRes.data) {
        setLoading(false);
        showNotification(typeof threadRes.error === 'string' ? threadRes.error : 'Could not open chat.', 'error');
        return;
      }

      setThread(threadRes.data);
      const messagesRes = await chatApi.listMessages(threadRes.data.id);
      if (!active) return;
      if (messagesRes.success && Array.isArray(messagesRes.data)) {
        setMessages(messagesRes.data);
        await chatApi.markThreadRead(threadRes.data.id);
      }
      setLoading(false);
    };

    load();
    return () => { active = false; };
  }, [orderId, productId, showNotification]);

  useEffect(() => {
    if (!thread?.id || thread.id.startsWith('product-thread-')) return;
    const channel = supabase
      .channel(`chat-thread-${thread.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `thread_id=eq.${thread.id}`,
        },
        async () => {
          const res = await chatApi.listMessages(thread.id);
          if (res.success && Array.isArray(res.data)) {
            setMessages(res.data);
            await chatApi.markThreadRead(thread.id);
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_threads',
          filter: `id=eq.${thread.id}`,
        },
        async () => {
          const threadsRes = await chatApi.listThreads();
          if (threadsRes.success && Array.isArray(threadsRes.data)) {
            const next = threadsRes.data.find((item) => item.id === thread.id);
            if (next) setThread(next);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [thread?.id]);

  const title = useMemo(() => {
    if (!thread || !user) return 'Customer Chat';
    const isBuyer = user.id === thread.buyerId;
    return isBuyer ? (thread.sellerName ?? 'Seller') : (thread.buyerName ?? 'Buyer');
  }, [thread, user]);

  const subtitle = useMemo(() => {
    if (!thread) return 'Marketplace chat';
    const parts: string[] = [];
    if (thread.sellerVerified) parts.push('Verified seller');
    if (thread.sellerRating && thread.sellerRating > 0) parts.push(`${thread.sellerRating.toFixed(1)} rating`);
    if (thread.productTitle) parts.push(thread.productTitle);
    return parts.join(' • ') || 'Marketplace chat';
  }, [thread]);

  const messagingDisabled = thread?.status && thread.status !== 'ACTIVE';
  const otherPartyLabel = useMemo(() => {
    if (!thread || !user) return 'member';
    return user.id === thread.buyerId ? (thread.sellerName ?? 'seller') : (thread.buyerName ?? 'buyer');
  }, [thread, user]);

  const send = async () => {
    const message = text.trim();
    if (!message || !thread || messagingDisabled) return;
    setSending(true);
    const res = await chatApi.sendMessage(thread.id, message);
    setSending(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not send message.', 'error');
      return;
    }
    setText('');
    const messagesRes = await chatApi.listMessages(thread.id);
    if (messagesRes.success && Array.isArray(messagesRes.data)) {
      setMessages(messagesRes.data);
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  };

  const handleOfferAction = async (messageId: string, action: 'accept' | 'decline') => {
    if (!thread) return;
    const res = await chatApi.respondToOffer(thread.id, messageId, action);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not update offer.', 'error');
      return;
    }
    const messagesRes = await chatApi.listMessages(thread.id);
    if (messagesRes.success && Array.isArray(messagesRes.data)) {
      setMessages(messagesRes.data);
    }
  };

  const handleCheckoutAcceptedOffer = (amount: number) => {
    if (!thread?.productId) return;
    router.push({
      pathname: '/(profile)/checkout',
      params: {
        productId: thread.productId,
        offerAmount: String(amount),
        threadId: thread.id,
      },
    });
  };

  const openProduct = () => {
    if (!thread?.productId) return;
    router.push({
      pathname: '/(profile)/products/[id]',
      params: { id: thread.productId },
    });
  };

  const handleReport = async () => {
    if (!thread) return;
    setActionsVisible(false);
    setActing(true);
    const res = await chatApi.reportThread(thread.id, 'unsafe_chat', 'Reported from marketplace chat');
    setActing(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not submit report.', 'error');
      return;
    }
    showNotification('Report submitted to Bazaar safety review.', 'success');
  };

  const handleBlock = async () => {
    if (!thread) return;
    setActionsVisible(false);
    setActing(true);
    const res = await chatApi.blockParticipant(thread.id, 'Blocked from marketplace chat');
    setActing(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not block this member.', 'error');
      return;
    }
    setThread({ ...thread, status: 'BLOCKED' });
    showNotification(`${otherPartyLabel} blocked. Messaging is now disabled.`, 'success');
  };

  const handleArchive = async () => {
    if (!thread) return;
    setActionsVisible(false);
    setActing(true);
    const res = await chatApi.archiveThread(thread.id);
    setActing(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not archive conversation.', 'error');
      return;
    }
    setThread({ ...thread, status: 'ARCHIVED' });
    showNotification('Conversation archived.', 'success');
  };

  const renderMessage = (item: ChatMessage) => {
    const mine = item.senderId === user?.id;
    const isSystem = item.kind === 'SYSTEM' || item.senderId === 'system';
    const isOffer = item.kind === 'OFFER' && item.offer;
    const isSeller = user?.id === thread?.sellerId;
    const isBuyer = user?.id === thread?.buyerId;

    if (isSystem) {
      return (
        <View style={styles.systemRow}>
          <Text style={styles.systemText}>{item.message}</Text>
        </View>
      );
    }

    if (isOffer && item.offer) {
      return (
        <View style={[styles.messageRow, mine && styles.messageRowMine]}>
          <View style={[styles.offerCard, mine ? styles.offerCardMine : styles.offerCardOther]}>
            {!mine && item.senderName ? <Text style={styles.sender}>{item.senderName}</Text> : null}
            <Text style={[styles.offerLabel, mine && styles.offerLabelMine]}>Offer</Text>
            <Text style={[styles.offerAmount, mine && styles.offerAmountMine]}>ETB {item.offer.amount.toLocaleString()}</Text>
            <Text style={[styles.offerStatus, mine && styles.offerStatusMine]}>
              {item.offer.status === 'PENDING' ? 'Pending response' : item.offer.status === 'ACCEPTED' ? 'Accepted' : 'Declined'}
            </Text>

            {isSeller && item.offer.status === 'PENDING' ? (
              <View style={styles.offerActions}>
                <TouchableOpacity style={styles.offerDeclineBtn} onPress={() => handleOfferAction(item.id, 'decline')}>
                  <Text style={styles.offerDeclineText}>Decline</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.offerAcceptBtn} onPress={() => handleOfferAction(item.id, 'accept')}>
                  <Text style={styles.offerAcceptText}>Accept</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {isBuyer && item.offer.status === 'ACCEPTED' ? (
              <TouchableOpacity style={styles.buyNowBtn} onPress={() => handleCheckoutAcceptedOffer(item.offer!.amount)}>
                <Text style={styles.buyNowText}>Buy now</Text>
              </TouchableOpacity>
            ) : null}

            <Text style={[styles.time, mine && styles.timeMine]}>
              {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        </View>
      );
    }

    return (
        <View style={[styles.messageRow, mine && styles.messageRowMine]}>
          <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
            {!mine && item.senderName ? <Text style={styles.sender}>{item.senderName}</Text> : null}
            <Text style={[styles.messageText, mine && styles.messageTextMine]}>{item.message}</Text>
            {item.isFlagged ? (
              <Text style={[styles.flagLabel, mine && styles.flagLabelMine]}>
                Safety reviewed
              </Text>
            ) : null}
            <Text style={[styles.time, mine && styles.timeMine]}>
              {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <GradientHeader title={title} subtitle={subtitle} showBack />
      <TouchableOpacity style={styles.moreButton} activeOpacity={0.88} onPress={() => setActionsVisible(true)}>
        <Ionicons name="ellipsis-horizontal" size={20} color="#22313F" />
      </TouchableOpacity>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 12 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        ListHeaderComponent={(
          <View style={styles.headerStack}>
            {thread?.productId ? (
              <TouchableOpacity style={styles.productCard} activeOpacity={0.9} onPress={openProduct}>
                {thread.productImage ? (
                  <Image source={{ uri: thread.productImage }} style={styles.productImage} />
                ) : (
                  <View style={[styles.productImage, styles.productImageFallback]}>
                    <Ionicons name="pricetag-outline" size={18} color={Colors.gray400} />
                  </View>
                )}
                <View style={styles.productMeta}>
                  <Text style={styles.productLabel}>About this listing</Text>
                  <Text style={styles.productTitle} numberOfLines={2}>{thread.productTitle ?? 'Product'}</Text>
                  <Text style={styles.productAction}>View listing</Text>
                </View>
              </TouchableOpacity>
            ) : null}

            <View style={styles.safetyBanner}>
              <Ionicons name="shield-checkmark-outline" size={18} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.safetyTitle}>Stay in Bazaar for safer transactions</Text>
                <Text style={styles.safetyText}>
                  Do not share phone numbers, email addresses, or external links. This conversation may be reviewed for safety.
                </Text>
              </View>
            </View>

            {thread?.status === 'BLOCKED' ? (
              <View style={styles.statusBanner}>
                <Ionicons name="ban-outline" size={18} color="#B54708" />
                <Text style={styles.statusBannerText}>Messaging is disabled because this conversation has been blocked.</Text>
              </View>
            ) : null}

            {thread?.status === 'ARCHIVED' ? (
              <View style={styles.statusBanner}>
                <Ionicons name="archive-outline" size={18} color="#B54708" />
                <Text style={styles.statusBannerText}>This conversation is archived. You can still review the history.</Text>
              </View>
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="chatbubble-ellipses-outline" size={28} color={Colors.gray300} />
              <Text style={styles.emptyTitle}>Start the conversation</Text>
              <Text style={styles.emptySub}>Ask about the item, negotiate, or complete an accepted offer.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => renderMessage(item)}
      />

      <View style={[styles.composer, { paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          style={styles.input}
          placeholder={messagingDisabled ? 'Messaging is disabled for this conversation' : 'Type a message...'}
          placeholderTextColor={Colors.gray400}
          value={text}
          onChangeText={setText}
          multiline
          editable={!messagingDisabled && !acting}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!text.trim() || sending || acting || messagingDisabled) && styles.sendBtnDisabled]}
          onPress={send}
          disabled={!text.trim() || sending || acting || messagingDisabled}
        >
          <Ionicons name="send" size={18} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <ReportBlockSheet
        visible={actionsVisible}
        onClose={() => setActionsVisible(false)}
        onReport={handleReport}
        onBlock={handleBlock}
        onArchive={handleArchive}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  headerStack: {
    gap: 12,
    marginBottom: 14,
  },
  moreButton: {
    position: 'absolute',
    top: 16,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  productCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: Colors.gray100,
  },
  productImageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  productMeta: {
    flex: 1,
    gap: 4,
  },
  productLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.gray900,
  },
  productAction: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  safetyBanner: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  safetyTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#14532D',
    marginBottom: 3,
  },
  safetyText: {
    fontSize: 12,
    lineHeight: 17,
    color: '#166534',
  },
  statusBanner: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statusBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#9A3412',
    fontWeight: '700',
  },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 48, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.gray800 },
  emptySub: { fontSize: 13, color: Colors.gray500, textAlign: 'center', maxWidth: 260 },
  systemRow: { alignItems: 'center', marginBottom: 10 },
  systemText: {
    fontSize: 12,
    color: Colors.gray500,
    textAlign: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '88%',
  },
  messageRow: { marginBottom: 10, alignItems: 'flex-start' },
  messageRowMine: { alignItems: 'flex-end' },
  bubble: { maxWidth: '82%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleMine: { backgroundColor: Colors.primary },
  bubbleOther: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.gray200 },
  offerCard: {
    maxWidth: '86%',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
  },
  offerCardMine: {
    backgroundColor: Colors.primary,
  },
  offerCardOther: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  sender: { fontSize: 11, fontWeight: '700', color: Colors.gray500, marginBottom: 4 },
  messageText: { fontSize: 14, color: Colors.gray800, lineHeight: 20 },
  messageTextMine: { color: Colors.white },
  flagLabel: {
    marginTop: 6,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  flagLabelMine: {
    color: 'rgba(255,255,255,0.74)',
  },
  offerLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.gray500,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  offerLabelMine: {
    color: 'rgba(255,255,255,0.78)',
  },
  offerAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.gray900,
  },
  offerAmountMine: {
    color: Colors.white,
  },
  offerStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray600,
    marginTop: 4,
  },
  offerStatusMine: {
    color: 'rgba(255,255,255,0.86)',
  },
  offerActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  offerDeclineBtn: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: Colors.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  offerDeclineText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.gray700,
  },
  offerAcceptBtn: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  offerAcceptText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  buyNowBtn: {
    marginTop: 12,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  buyNowText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },
  time: { fontSize: 10, color: Colors.gray400, marginTop: 6, alignSelf: 'flex-end' },
  timeMine: { color: 'rgba(255,255,255,0.75)' },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    backgroundColor: Colors.gray50,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.gray800,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
});
