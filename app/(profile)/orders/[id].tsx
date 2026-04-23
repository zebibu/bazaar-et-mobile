import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { OrderCard } from '../../../src/components/account/OrderCard';
import { SecondaryButton } from '../../../src/components/account/SecondaryButton';
import { TrackingTimeline } from '../../../src/components/account/TrackingTimeline';
import { useApp } from '../../../src/context/AppContext';
import { ordersApi, type Order } from '../../../src/services/api';
import { Fonts } from '../../../src/constants/typography';
import { formatETB } from '../../../src/utils/formatETB';
import { formatDate, mapOrderStatus, mapOrderToAccountOrder } from '../../../src/features/account/liveMappers';
import { useSingleStepBack } from '../../../src/hooks/useSingleStepBack';

export default function OrderDetailsScreen() {
  const router = useRouter();
  const { showNotification } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  useSingleStepBack(() => router.back());

  const loadOrder = useCallback(async () => {
    if (!id) return;
    const res = await ordersApi.get(id);
    if (res.success && res.data) {
      setOrder(res.data);
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load this order.', 'error');
    }
  }, [id, showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadOrder();
    }, [loadOrder]),
  );

  if (!order) {
    return (
      <AccountScreen title="Order Details">
        <SectionCard title="Order not found">
          <Text style={styles.copy}>This order could not be loaded for the current signed-in account.</Text>
        </SectionCard>
      </AccountScreen>
    );
  }

  const cardOrder = mapOrderToAccountOrder(order);
  const firstItem = order.items[0];
  const paymentLabel = order.payment?.status ?? 'PAID';
  const orderStatus = mapOrderStatus(order.status);
  const activeIndex = orderStatus === 'delivered' ? 3 : orderStatus === 'shipped' ? 2 : 1;
  const deliveryLabel = order.deliveryMethod === 'meet_up'
    ? 'Meet-up arrangement'
    : order.deliveryMethod === 'third_party_courier' || order.deliveryMethod === 'bus_delivery'
      ? 'Pickup point'
      : 'Delivery address';
  const progressIntro = order.deliveryMethod === 'meet_up'
    ? 'Meet-up confirmation and handoff updates appear here.'
    : order.deliveryMethod === 'third_party_courier' || order.deliveryMethod === 'bus_delivery'
      ? 'Drop-off and collection updates appear here.'
      : 'Seller pickup and rider assignment updates appear here.';

  return (
    <AccountScreen title="Order Details">
      <OrderCard order={cardOrder} />

      {firstItem ? (
        <SectionCard title="Purchased item">
          <Text style={styles.itemTitle}>{firstItem.product.title}</Text>
          <Text style={styles.copy}>
            {firstItem.quantity} item · {firstItem.product.category.name} · Sold by {order.seller.shopName ?? order.seller.name}
          </Text>
        </SectionCard>
      ) : null}

      <SectionCard title="Payment summary">
        <Text style={styles.price}>{formatETB(order.totalAmount)}</Text>
        <Text style={styles.copy}>Subtotal: {formatETB(order.subtotal)}</Text>
        <Text style={styles.copy}>Protection & platform fee: {formatETB(order.platformFee)}</Text>
        <Text style={styles.copy}>Payment status: {paymentLabel}</Text>
        <Text style={styles.copy}>Delivery method: {cardOrder.deliveryMethod}</Text>
        <Text style={styles.copy}>{deliveryLabel}: {cardOrder.address}</Text>
      </SectionCard>

      <SectionCard title="Order progress">
        <TrackingTimeline
          activeIndex={activeIndex}
          steps={[
            { title: 'Order confirmed', subtitle: formatDate(order.createdAt) },
            { title: 'Preparing item', subtitle: progressIntro },
            { title: 'On the way', subtitle: order.delivery?.eta ?? 'Tracking will appear here as the order moves.' },
            { title: 'Delivered', subtitle: orderStatus === 'delivered' ? 'Delivery confirmed.' : 'Awaiting final delivery confirmation.' },
          ]}
        />
      </SectionCard>

      <View style={styles.buttonRow}>
        <SecondaryButton
          label="Chat with seller"
          onPress={() => router.push({ pathname: '/chat/[orderId]', params: { orderId: order.id } })}
        />
        <TouchableOpacity activeOpacity={0.92} style={styles.primaryButton} onPress={() => router.push(`/(profile)/orders/tracking?id=${order.id}` as any)}>
          <Text style={styles.primaryLabel}>Track order</Text>
        </TouchableOpacity>
      </View>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  itemTitle: { fontSize: 18, lineHeight: 24, color: '#15232D', fontFamily: Fonts.bold },
  price: { fontSize: 22, lineHeight: 28, color: '#15232D', fontFamily: Fonts.bold },
  copy: { marginTop: 8, fontSize: 14, lineHeight: 20, color: '#71808A', fontFamily: Fonts.regular },
  buttonRow: { flexDirection: 'row', gap: 10 },
  primaryButton: { flex: 1, minHeight: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0E8E84' },
  primaryLabel: { fontSize: 16, lineHeight: 20, color: '#FFFFFF', fontFamily: Fonts.bold },
});
