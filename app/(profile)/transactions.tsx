import React from 'react';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { TransactionItem } from '../../src/components/account/TransactionItem';
import { walletMovements } from '../../src/features/account/mockAccountData';
import { SectionCard } from '../../src/components/account/SectionCard';
import { Text } from 'react-native';

export default function TransactionsScreen() {
  const router = useRouter();

  return (
    <AccountScreen title="Transactions" subtitle="Credits, debits, and ETB movement history.">
      <SectionCard title="Filter summary">
        <Text style={{ color: '#75858F' }}>Recent wallet activity across Telebirr, cards, refunds, and payouts.</Text>
      </SectionCard>
      {walletMovements.map((item) => (
        <TransactionItem
          key={item.id}
          kind={item.kind}
          title={item.title}
          subtitle={item.subtitle}
          amount={`${item.kind === 'credit' ? '+' : '-'}${item.amount.toLocaleString()} ETB`}
          onPress={() => router.push(`/(profile)/transactions/${item.id}` as any)}
        />
      ))}
    </AccountScreen>
  );
}
