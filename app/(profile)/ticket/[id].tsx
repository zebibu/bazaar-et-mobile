import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { supportTickets } from '../../../src/features/account/mockAccountData';

export default function TicketDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ticket = supportTickets.find((item) => item.id === id);
  return (
    <AccountScreen title="Ticket Details">
      <SectionCard title={ticket?.subject ?? 'Support ticket'}>
        <Text style={{ color: '#71808A' }}>Status: {ticket?.status ?? 'unknown'} · Category: {ticket?.category ?? 'N/A'}</Text>
      </SectionCard>
    </AccountScreen>
  );
}
