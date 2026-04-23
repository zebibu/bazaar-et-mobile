import { useCallback, useEffect, useState } from 'react';
import { conversationApi } from '../services/chatApi';
import { ConversationListItem } from '../types';

export function useConversationList(userId?: string) {
  const [data, setData] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const result = await conversationApi.listConversations(userId);
    if (result.success) {
      setData(result.data.conversations);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    conversations: data,
    loading,
    error,
    reload: load,
  };
}
