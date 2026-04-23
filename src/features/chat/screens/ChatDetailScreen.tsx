import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useConversationMessages } from '../hooks/useConversationMessages';
import { ChatBubble } from '../components/ChatBubble';
import { OfferCard } from '../components/OfferCard';
import { ProductPinnedCard } from '../components/ProductPinnedCard';
import { ReportBlockSheet } from '../components/ReportBlockSheet';
import { SystemMessage } from '../components/SystemMessage';
import { TypingIndicator } from '../components/TypingIndicator';
import { ChatMessageItem, ConversationDetail } from '../types';

type Props = {
  currentUserId: string;
  conversation: ConversationDetail;
  onSendMessage: (messageText: string) => Promise<void>;
  onSendOffer: (amount: number) => Promise<void>;
  onAcceptOffer?: (offerId: string) => Promise<void>;
  onRejectOffer?: (offerId: string) => Promise<void>;
  onArchiveConversation?: () => Promise<void>;
  onBlockUser?: () => Promise<void>;
  onReport?: () => Promise<void>;
};

export function ChatDetailScreen({
  currentUserId,
  conversation,
  onSendMessage,
  onSendOffer,
  onAcceptOffer,
  onRejectOffer,
  onArchiveConversation,
  onBlockUser,
  onReport,
}: Props) {
  const { messages } = useConversationMessages(conversation.id);
  const [draft, setDraft] = useState('');
  const [showActions, setShowActions] = useState(false);
  const [typingLabel] = useState<string | null>(null);

  const otherUser = useMemo(
    () => (currentUserId === conversation.buyer.id ? conversation.seller : conversation.buyer),
    [conversation, currentUserId],
  );

  const renderMessage = ({ item }: { item: ChatMessageItem }) => {
    if (item.messageType === 'system' || item.messageType === 'order_update') {
      return <SystemMessage text={item.messageText ?? ''} />;
    }

    if (item.messageType === 'offer') {
      return (
        <OfferCard
          amount={item.offerAmount ?? 0}
          status={item.offerStatus ?? 'pending'}
          isMine={item.senderId === currentUserId}
          canRespond={item.senderId !== currentUserId && item.offerStatus === 'pending'}
          onAccept={onAcceptOffer ? () => onAcceptOffer(item.id) : undefined}
          onReject={onRejectOffer ? () => onRejectOffer(item.id) : undefined}
        />
      );
    }

    return <ChatBubble message={item} isMine={item.senderId === currentUserId} />;
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topCard}>
        <ProductPinnedCard product={conversation.product} />
        <Text style={styles.userLabel}>
          Chatting with {otherUser.name}{otherUser.isVerified ? ' · verified' : ''}
        </Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
      />

      {typingLabel ? <TypingIndicator label={typingLabel} /> : null}

      <View style={styles.inputRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Ask about condition, meet-up, or delivery"
          placeholderTextColor="#8FA0A9"
          style={styles.input}
        />
        <TouchableOpacity style={styles.offerButton} onPress={() => onSendOffer(8000)}>
          <Text style={styles.offerButtonText}>Offer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.sendButton}
          onPress={async () => {
            const text = draft.trim();
            if (!text) return;
            setDraft('');
            await onSendMessage(text);
          }}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.moreButton} onPress={() => setShowActions(true)}>
        <Text style={styles.moreButtonText}>More</Text>
      </TouchableOpacity>

      <ReportBlockSheet
        visible={showActions}
        onClose={() => setShowActions(false)}
        onArchive={() => {
          setShowActions(false);
          void onArchiveConversation?.();
        }}
        onBlock={() => {
          setShowActions(false);
          void onBlockUser?.();
        }}
        onReport={() => {
          setShowActions(false);
          void onReport?.();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FA',
  },
  topCard: {
    padding: 16,
    gap: 10,
  },
  userLabel: {
    fontSize: 12,
    color: '#748792',
  },
  messageList: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4ECEF',
    paddingHorizontal: 14,
  },
  offerButton: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2F3B',
  },
  offerButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  sendButton: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#46D0BF',
  },
  sendButtonText: {
    color: '#102229',
    fontWeight: '800',
  },
  moreButton: {
    alignSelf: 'center',
    marginBottom: 10,
  },
  moreButtonText: {
    fontSize: 13,
    color: '#6F8490',
    textDecorationLine: 'underline',
  },
});
