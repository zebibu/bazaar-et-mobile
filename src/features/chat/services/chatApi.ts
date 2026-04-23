import {
  ChatMessageItem,
  ConversationDetail,
  ConversationListItem,
  OfferPayload,
} from '../types';

type ApiSuccess<T> = { success: true; data: T };
type ApiFailure = { success: false; error: string };
type ApiResult<T> = Promise<ApiSuccess<T> | ApiFailure>;

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api';

async function apiRequest<T>(path: string, options?: RequestInit): ApiResult<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      ...options,
    });

    const json = await response.json();
    if (!response.ok || !json.success) {
      return { success: false, error: json.error ?? 'Request failed' };
    }
    return { success: true, data: json.data as T };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network request failed' };
  }
}

export const conversationApi = {
  startConversation(payload: { productId: string; buyerId: string; sellerId: string }) {
    return apiRequest<ConversationDetail>('/conversations/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  listConversations(userId: string) {
    return apiRequest<{ conversations: ConversationListItem[] }>(`/conversations?userId=${encodeURIComponent(userId)}`);
  },

  getConversation(id: string) {
    return apiRequest<ConversationDetail>(`/conversations/${id}`);
  },

  getMessages(id: string, cursor?: string) {
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
    return apiRequest<{ messages: ChatMessageItem[]; nextCursor?: string | null }>(`/conversations/${id}/messages${query}`);
  },

  sendMessage(payload: {
    conversationId: string;
    senderId: string;
    messageType: ChatMessageItem['messageType'];
    messageText?: string;
    offerAmount?: number;
    metadataJson?: Record<string, unknown>;
    receiverId?: string;
  }) {
    return apiRequest<ChatMessageItem>('/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  markRead(conversationId: string, readerId: string) {
    return apiRequest<{ conversationId: string; readerId: string; readAt: string }>(`/conversations/${conversationId}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ readerId }),
    });
  },

  archiveConversation(conversationId: string, actorId: string) {
    return apiRequest<{ conversationId: string; status: string }>(`/conversations/${conversationId}/archive`, {
      method: 'PATCH',
      body: JSON.stringify({ actorId }),
    });
  },

  reportMessage(messageId: string, payload: { conversationId: string; reportedBy: string; reason: string }) {
    return apiRequest(`/messages/${messageId}/report`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  blockConversation(conversationId: string, payload: { actorId: string; blockedUserId: string; reason?: string }) {
    return apiRequest(`/conversations/${conversationId}/block`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  sendOffer(payload: { conversationId: string; productId: string; buyerId: string; sellerId: string; amount: number }) {
    return apiRequest<OfferPayload>('/offers/send', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  respondToOffer(offerId: string, payload: { actorId: string; action: 'accept' | 'reject'; notifyUserId: string }) {
    return apiRequest<{ offerId: string; status: OfferPayload['status'] }>(`/offers/${offerId}/respond`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
