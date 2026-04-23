import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { formatETB } from '../../utils/formatETB';
import { StatusBadge } from './Badge';
import type { Order } from '../../services/api';

interface Props {
  order:    Order;
  onPress?: () => void;
}

export function OrderCard({ order, onPress }: Props) {
  const firstItem = order.items?.[0];
  const thumb = firstItem?.product?.images?.find(i => i.isThumbnail)?.url ?? firstItem?.product?.images?.[0]?.url;
  const itemCount = order.items?.length ?? 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      <View style={styles.header}>
        <Text style={styles.orderId} numberOfLines={1}>#{order.id.slice(-8).toUpperCase()}</Text>
        <StatusBadge status={order.status} small />
      </View>

      <View style={styles.body}>
        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" transition={150} />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Ionicons name="cube-outline" size={24} color={Colors.gray300} />
          </View>
        )}
        <View style={styles.details}>
          <Text style={styles.productTitle} numberOfLines={2}>
            {firstItem?.product?.title ?? 'Order Item'}
          </Text>
          {itemCount > 1 && (
            <Text style={styles.moreItems}>+{itemCount - 1} more item{itemCount > 2 ? 's' : ''}</Text>
          )}
          <Text style={styles.seller}>
            from {order.seller?.shopName ?? order.seller?.name}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Ionicons name="calendar-outline" size={13} color={Colors.gray400} />
          <Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString('en-ET')}</Text>
        </View>
        <Text style={styles.total}>{formatETB(order.totalAmount)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  orderId: { fontSize: 12, fontWeight: '700', color: Colors.gray500, fontFamily: 'monospace' },
  body: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  thumb: { width: 64, height: 64, borderRadius: 10 },
  thumbPlaceholder: { backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },
  details: { flex: 1 },
  productTitle: { fontSize: 14, fontWeight: '600', color: Colors.gray800, marginBottom: 3 },
  moreItems: { fontSize: 12, color: Colors.primary, fontWeight: '500', marginBottom: 3 },
  seller: { fontSize: 12, color: Colors.gray500 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: Colors.gray100, paddingTop: 10 },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  date: { fontSize: 12, color: Colors.gray400 },
  total: { fontSize: 15, fontWeight: '700', color: Colors.primary },
});
