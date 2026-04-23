import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { deliveryApi } from '../../src/features/delivery/services/deliveryApi';
import { DeliveryStatusBadge } from '../../src/components/delivery/DeliveryStatusBadge';
import { DeliveryOrder, DeliveryStatus } from '../../src/features/delivery/types';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { Fonts } from '../../src/constants/typography';

const NEXT_STATUS: Record<DeliveryStatus, DeliveryStatus | null> = {
  pending: 'assigned',
  assigned: 'picked_up',
  picked_up: 'on_the_way',
  on_the_way: 'delivered',
  delivered: null,
  canceled: null,
};

export default function RiderOrdersScreen() {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);

  useEffect(() => {
    setOrders([]);
  }, []);

  const advanceStatus = async (order: DeliveryOrder) => {
    const next = NEXT_STATUS[order.deliveryStatus];
    if (!next) return;
    await deliveryApi.updateStatus(order.id, next);
    setOrders((current) => current.map((item) => (item.id === order.id ? { ...item, deliveryStatus: next } : item)));
  };

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Rider updates" />
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No rider tasks yet</Text>
            <Text style={styles.emptyText}>Assigned deliveries will appear here for pickup and status updates.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <Text style={styles.title}>{item.productTitle}</Text>
            <Text style={styles.meta}>{item.deliveryAddress}</Text>
            <DeliveryStatusBadge status={item.deliveryStatus} />
            <TouchableOpacity style={styles.button} onPress={() => advanceStatus(item)} disabled={!NEXT_STATUS[item.deliveryStatus]}>
              <Text style={styles.buttonText}>
                {NEXT_STATUS[item.deliveryStatus] ? `Mark ${NEXT_STATUS[item.deliveryStatus]?.replace(/_/g, ' ')}` : 'Completed'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F9FB' },
  listContent: { padding: 20, gap: 14 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#DCE7EC',
    padding: 20,
  },
  emptyTitle: { fontSize: 18, color: '#111C25', fontFamily: Fonts.bold, marginBottom: 6 },
  emptyText: { fontSize: 14, lineHeight: 20, color: '#607585', fontFamily: Fonts.regular },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#DCE7EC',
    padding: 18,
    gap: 10,
  },
  title: { fontSize: 18, color: '#111C25', fontFamily: Fonts.bold },
  meta: { fontSize: 13, color: '#607585', fontFamily: Fonts.regular },
  button: {
    marginTop: 4,
    backgroundColor: '#46D0BF',
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
  },
  buttonText: { fontSize: 15, color: '#16313D', fontFamily: Fonts.bold },
});
