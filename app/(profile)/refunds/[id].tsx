import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { refunds } from '../../../src/features/account/mockAccountData';

export default function RefundDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const refund = refunds.find((item) => item.id === id);
  return (
    <AccountScreen title="Refund Details" subtitle="Refund reason, linked item, and expected settlement status.">
      <SectionCard title={refund?.item ?? 'Refund'}>
        <Text style={{ color: '#71808A' }}>{refund?.reason ?? 'No refund details found.'}</Text>
        <Text style={{ marginTop: 10, color: '#0E8E84' }}>{refund?.status ?? 'unknown'} · {refund?.amount?.toLocaleString() ?? 0} ETB</Text>
      </SectionCard>
    </AccountScreen>
  );
}
