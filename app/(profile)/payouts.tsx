import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { payouts } from '../../src/features/account/mockAccountData';

export default function PayoutsScreen() {
  const router = useRouter();
  return (
    <AccountScreen title="Payouts" subtitle="Withdrawal requests and payout history for sellers.">
      {payouts.map((payout) => (
        <TouchableOpacity key={payout.id} activeOpacity={0.92} onPress={() => router.push(`/(profile)/payouts/${payout.id}` as any)}>
          <SectionCard title={payout.destination}>
            <Text style={{ color: '#71808A' }}>{payout.amount.toLocaleString()} ETB · {payout.status}</Text>
          </SectionCard>
        </TouchableOpacity>
      ))}
    </AccountScreen>
  );
}
