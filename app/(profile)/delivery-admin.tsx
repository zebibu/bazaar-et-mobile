import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { deliveryApi } from '../../src/features/delivery/services/deliveryApi';
import { DeliveryStatusBadge } from '../../src/components/delivery/DeliveryStatusBadge';
import { RiderAssignmentCard } from '../../src/components/delivery/RiderAssignmentCard';
import { DeliveryOrder, RiderSummary } from '../../src/features/delivery/types';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { Fonts } from '../../src/constants/typography';
import { formatETB } from '../../src/utils/formatETB';

export default function DeliveryAdminScreen() {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [riders, setRiders] = useState<RiderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedRiderId, setSelectedRiderId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([deliveryApi.getRiders()]).then(([nextRiders]) => {
      if (!mounted) return;
      setRiders(nextRiders);
      setOrders([]);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Admin delivery" />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#46D0BF" />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No delivery orders yet</Text>
              <Text style={styles.emptyText}>When new admin-rider orders arrive, manual assignment will appear here.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderTitle}>{item.productTitle}</Text>
                  <Text style={styles.orderMeta}>{item.deliveryMethod.replace(/_/g, ' ')} · {formatETB(item.totalPrice)}</Text>
                </View>
                <DeliveryStatusBadge status={item.deliveryStatus} />
              </View>
              <Text style={styles.sectionTitle}>Assign rider</Text>
              <View style={styles.riderList}>
                {riders.map((rider) => (
                  <RiderAssignmentCard
                    key={rider.id}
                    rider={rider}
                    selected={selectedOrderId === item.id && selectedRiderId === rider.id}
                    onPress={() => {
                      setSelectedOrderId(item.id);
                      setSelectedRiderId(rider.id);
                    }}
                  />
                ))}
              </View>
              <TouchableOpacity style={styles.assignButton}>
                <Text style={styles.assignButtonText}>Assign selected rider</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F9FB' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: 20, gap: 16 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#DCE7EC',
  },
  emptyTitle: { fontSize: 18, color: '#111C25', fontFamily: Fonts.bold, marginBottom: 6 },
  emptyText: { fontSize: 14, lineHeight: 20, color: '#607585', fontFamily: Fonts.regular },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#DCE7EC',
    padding: 18,
    gap: 14,
  },
  orderHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  orderTitle: { fontSize: 18, color: '#111C25', fontFamily: Fonts.bold },
  orderMeta: { fontSize: 13, color: '#607585', fontFamily: Fonts.regular, marginTop: 4 },
  sectionTitle: { fontSize: 14, color: '#111C25', fontFamily: Fonts.bold },
  riderList: { gap: 10 },
  assignButton: {
    backgroundColor: '#46D0BF',
    borderRadius: 999,
    alignItems: 'center',
    paddingVertical: 14,
  },
  assignButtonText: { fontSize: 16, color: '#16313D', fontFamily: Fonts.bold },
});
