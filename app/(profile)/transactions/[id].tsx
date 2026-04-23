import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { walletMovements } from '../../../src/features/account/mockAccountData';
import { formatETB } from '../../../src/utils/formatETB';

export default function TransactionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = walletMovements.find((entry) => entry.id === id);

  return (
    <AccountScreen title="Transaction Details">
      <SectionCard title={item?.title ?? 'Transaction'}>
        <Text style={{ color: '#71808A' }}>{item?.subtitle ?? 'No details available.'}</Text>
        <Text style={{ marginTop: 10, color: '#15232D' }}>{item ? formatETB(item.amount) : '0 ETB'}</Text>
        <Text style={{ marginTop: 10, color: '#0E8E84' }}>Status: {item?.status ?? 'unknown'} · Payment type: {item?.paymentType ?? 'N/A'}</Text>
      </SectionCard>
      <SectionCard title="Timeline">
        <Text style={{ color: '#71808A' }}>Created, processed, and settled timestamps can appear here later for a more complete fintech audit trail.</Text>
      </SectionCard>
    </AccountScreen>
  );
}
