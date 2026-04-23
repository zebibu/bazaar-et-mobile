import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { payouts } from '../../../src/features/account/mockAccountData';

export default function PayoutDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const payout = payouts.find((item) => item.id === id);
  return (
    <AccountScreen title="Payout Details">
      <SectionCard title={payout?.destination ?? 'Payout'}>
        <Text style={{ color: '#71808A' }}>Status: {payout?.status ?? 'unknown'} · Requested on {payout?.createdAt ?? 'N/A'}</Text>
      </SectionCard>
    </AccountScreen>
  );
}
