import React, { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { TrackingTimeline } from '../../../src/components/account/TrackingTimeline';
import { useApp } from '../../../src/context/AppContext';
import { ordersApi, type Order } from '../../../src/services/api';
import { formatDate, mapOrderStatus } from '../../../src/features/account/liveMappers';
import { useSingleStepBack } from '../../../src/hooks/useSingleStepBack';

export default function TrackingScreen() {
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
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load tracking for this order.', 'error');
    }
  }, [id, showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadOrder();
    }, [loadOrder]),
  );

  const status = mapOrderStatus(order?.status);
  const activeIndex = status === 'delivered' ? 3 : status === 'shipped' ? 2 : 1;
  const destinationLabel = order?.deliveryMethod === 'meet_up'
    ? 'Meet-up area'
    : order?.deliveryMethod === 'third_party_courier' || order?.deliveryMethod === 'bus_delivery'
      ? 'Pickup point'
      : 'Delivery address';
  const preparingCopy = order?.deliveryMethod === 'meet_up'
    ? 'Meet-up coordination and seller confirmation updates appear here.'
    : order?.deliveryMethod === 'third_party_courier' || order?.deliveryMethod === 'bus_delivery'
      ? 'Courier drop-off and pickup-point readiness will appear here.'
      : 'Courier assignment and seller handoff updates appear here.';

  return (
    <AccountScreen title="Tracking" subtitle="Delivery progress, address, and estimated arrival.">
      <SectionCard title={order?.items[0]?.product.title ?? 'Order tracking'}>
        <Text style={{ color: '#71808A' }}>
          {destinationLabel}: {order?.delivery?.deliveryAddress ?? 'No destination available'}
        </Text>
      </SectionCard>
      <SectionCard title="Timeline">
        <TrackingTimeline
          activeIndex={activeIndex}
          steps={[
            { title: 'Seller confirmed', subtitle: formatDate(order?.createdAt) },
            { title: 'Pickup arranged', subtitle: preparingCopy },
            { title: 'On the way', subtitle: order?.delivery?.eta ?? 'Estimated soon' },
            { title: 'Delivered', subtitle: status === 'delivered' ? 'Delivery confirmed.' : 'Waiting for final completion' },
          ]}
        />
      </SectionCard>
    </AccountScreen>
  );
}
