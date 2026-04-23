import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { ConversationListItem as ConversationListRow } from '../types';

type Props = {
  item: ConversationListRow;
  onPress: () => void;
};

export function ConversationListItem({ item, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.9} onPress={onPress}>
      {item.product.imageUrl ? (
        <Image source={{ uri: item.product.imageUrl }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.thumbnail, styles.thumbnailFallback]} />
      )}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.userName} numberOfLines={1}>{item.otherUser.name}</Text>
          <Text style={styles.time}>{new Date(item.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <Text style={styles.productTitle} numberOfLines={1}>{item.product.title}</Text>
        <Text style={styles.preview} numberOfLines={1}>{item.lastMessagePreview}</Text>
      </View>
      {item.unreadCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.unreadCount}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E7EDF0',
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: '#EFF4F6',
  },
  thumbnailFallback: {
    backgroundColor: '#EFF4F6',
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  userName: {
    flex: 1,
    fontSize: 13,
    color: '#718692',
    fontFamily: 'System',
  },
  productTitle: {
    marginTop: 2,
    fontSize: 18,
    color: '#15212B',
    fontWeight: '700',
  },
  preview: {
    marginTop: 3,
    fontSize: 15,
    color: '#8EA0AA',
  },
  time: {
    fontSize: 12,
    color: '#A4B3BB',
  },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#46D0BF',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#0D1C24',
    fontWeight: '700',
    fontSize: 12,
  },
});
