import { useCallback, useEffect, useMemo, useState } from 'react';
import { conversationApi } from '../services/chatApi';
import { chatSocket } from '../services/chatSocket';
import { ChatMessageItem } from '../types';

export function useConversationMessages(conversationId?: string) {
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!conversationId) return;
    setLoading(true);
    const result = await conversationApi.getMessages(conversationId);
    if (result.success) {
      setMessages(result.data.messages);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, [conversationId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!conversationId) return;
    chatSocket.joinConversation(conversationId);
    const unsubscribe = chatSocket.on('receive_message', (payload) => {
      const message = payload as ChatMessageItem;
      if (message.conversationId !== conversationId) return;
      setMessages((current) => [...current, message]);
    });
    return () => {
      unsubscribe();
      chatSocket.leaveConversation(conversationId);
    };
  }, [conversationId]);

  const lastMessage = useMemo(() => messages[messages.length - 1], [messages]);

  return {
    messages,
    lastMessage,
    loading,
    error,
    reload: load,
    appendOptimisticMessage(message: ChatMessageItem) {
      setMessages((current) => [...current, message]);
    },
  };
}
