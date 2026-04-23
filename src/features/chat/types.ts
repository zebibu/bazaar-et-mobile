export type ConversationStatus = 'active' | 'archived' | 'blocked';
export type MessageType = 'text' | 'image' | 'offer' | 'system' | 'location' | 'order_update';
export type OfferStatus = 'pending' | 'accepted' | 'rejected';

export interface ConversationParticipant {
  id: string;
  name: string;
  avatarUrl?: string;
  isVerified?: boolean;
}

export interface ConversationProductSnapshot {
  id: string;
  title: string;
  price: number;
  imageUrl?: string;
  locationLabel?: string;
}

export interface ConversationListItem {
  id: string;
  product: ConversationProductSnapshot;
  otherUser: ConversationParticipant;
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadCount: number;
  status: ConversationStatus;
  isArchived: boolean;
}

export interface ChatMessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  messageType: MessageType;
  messageText?: string;
  offerAmount?: number;
  offerStatus?: OfferStatus;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export interface OfferPayload {
  id: string;
  conversationId: string;
  amount: number;
  status: OfferStatus;
  buyerId: string;
  sellerId: string;
  createdAt: string;
}

export interface ConversationDetail {
  id: string;
  product: ConversationProductSnapshot;
  buyer: ConversationParticipant;
  seller: ConversationParticipant;
  status: ConversationStatus;
  unreadCount: number;
}
