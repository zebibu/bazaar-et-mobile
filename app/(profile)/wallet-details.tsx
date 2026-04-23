import React from 'react';
import { Text } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { BalanceCard } from '../../src/components/account/BalanceCard';
import { accountStats } from '../../src/features/account/mockAccountData';

export default function WalletDetailsScreen() {
  return (
    <AccountScreen title="Wallet Details" subtitle="A clearer fintech-style wallet summary with settlement context.">
      <BalanceCard title="Total wallet balance" amount={`${accountStats.walletBalance.toLocaleString()} ETB`} subtitle="Including available and pending amounts" />
      <SectionCard title="Settlement summary">
        <Text style={{ color: '#71808A' }}>Wallet details can later include escrow holds, payout reserve, and itemized marketplace fees per order.</Text>
      </SectionCard>
    </AccountScreen>
  );
}
