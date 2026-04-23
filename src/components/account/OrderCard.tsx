import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import { formatETB } from '../../utils/formatETB';
import { StatusBadge } from './StatusBadge';
import type { AccountOrder } from '../../features/account/types';

export function OrderCard({ order, onPress }: { order: AccountOrder; onPress?: () => void }) {
  return (
    <TouchableOpacity activeOpacity={0.92} style={styles.card} onPress={onPress}>
      {order.imageUrl ? (
        <Image source={{ uri: order.imageUrl }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.imageFallback]}>
          <Ionicons name="cube-outline" size={22} color="#9DAEB8" />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>{order.title}</Text>
          <StatusBadge
            label={order.status}
            tone={order.status === 'delivered' ? 'success' : order.status === 'canceled' ? 'warning' : 'neutral'}
          />
        </View>
        <Text style={styles.subtitle}>{order.sellerName} · {order.deliveryMethod}</Text>
        <Text style={styles.address} numberOfLines={1}>{order.address}</Text>
        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.price}>{formatETB(order.price)}</Text>
            <Text style={styles.eta}>{order.eta}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#8B9AA4" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    minWidth: 0,
  },
  image: {
    width: 84,
    height: 84,
    borderRadius: 18,
    backgroundColor: '#EEF4F6',
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    gap: 8,
    minWidth: 0,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#72828D',
    fontFamily: Fonts.regular,
    flexShrink: 1,
  },
  address: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
    color: '#7F8E98',
    fontFamily: Fonts.regular,
  },
  bottomRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 17,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
  eta: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
});
