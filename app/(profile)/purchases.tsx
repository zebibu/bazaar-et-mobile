import React, { useCallback, useMemo, useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { OrderCard } from '../../src/components/account/OrderCard';
import { SectionCard } from '../../src/components/account/SectionCard';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { useApp } from '../../src/context/AppContext';
import { ordersApi, type Order } from '../../src/services/api';
import { mapOrderStatus, mapOrderToAccountOrder } from '../../src/features/account/liveMappers';

export default function MyOrdersScreen() {
  const router = useRouter();
  const { showNotification } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const res = await ordersApi.list({ role: 'buyer' });
    if (res.success && Array.isArray(res.data)) {
      setOrders(res.data);
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load your orders.', 'error');
    }
    setLoading(false);
  }, [showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadOrders();
    }, [loadOrders]),
  );

  const ongoingCount = useMemo(
    () => orders.filter((order) => {
      const status = mapOrderStatus(order.status);
      return status === 'processing' || status === 'shipped';
    }).length,
    [orders],
  );
  const completedCount = useMemo(() => orders.filter((order) => mapOrderStatus(order.status) === 'delivered').length, [orders]);
  const canceledCount = useMemo(() => orders.filter((order) => mapOrderStatus(order.status) === 'canceled').length, [orders]);

  return (
    <AccountScreen title="My Orders" subtitle="Track purchases, payment summaries, and seller handoff from one buyer dashboard.">
      <SectionCard title="Order overview" padded={false}>
        <MenuItemRow icon="time-outline" label="Ongoing" value={String(ongoingCount)} subtitle="Orders being prepared, shipped, or awaiting handoff." />
        <MenuItemRow icon="checkmark-circle-outline" label="Completed" value={String(completedCount)} subtitle="Delivered or confirmed purchases." />
        <MenuItemRow icon="close-circle-outline" label="Canceled" value={String(canceledCount)} subtitle="Orders that were canceled or refunded." />
      </SectionCard>

      {loading ? (
        <SectionCard title="Loading orders">
          <Text style={{ color: '#71808A' }}>Refreshing your purchase history...</Text>
        </SectionCard>
      ) : null}

      {!loading && orders.length === 0 ? (
        <SectionCard title="No purchases yet">
          <Text style={{ color: '#71808A', lineHeight: 21 }}>
            Checkout from any product page and your orders will appear here immediately with tracking and seller chat links.
          </Text>
        </SectionCard>
      ) : null}

      {orders.map((order) => (
        <OrderCard key={order.id} order={mapOrderToAccountOrder(order)} onPress={() => router.push(`/(profile)/orders/${order.id}` as any)} />
      ))}
    </AccountScreen>
  );
}
