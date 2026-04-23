import React from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useConversationList } from '../hooks/useConversationList';
import { ConversationListItem } from '../components/ConversationListItem';

type Props = {
  userId: string;
  onOpenConversation: (conversationId: string) => void;
};

export function ConversationListScreen({ userId, onOpenConversation }: Props) {
  const { conversations, loading, error } = useConversationList(userId);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="small" color="#46D0BF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Could not load chats</Text>
        <Text style={styles.copy}>{error}</Text>
      </View>
    );
  }

  if (!conversations.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>No marketplace chats yet</Text>
        <Text style={styles.copy}>When a buyer messages a seller from a product, the conversation will appear here.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={conversations}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <ConversationListItem item={item} onPress={() => onOpenConversation(item.id)} />
      )}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#15212B',
    textAlign: 'center',
  },
  copy: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: '#728591',
    textAlign: 'center',
  },
  list: {
    padding: 16,
  },
});
