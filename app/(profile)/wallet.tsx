import React from 'react';
import { StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { BalanceCard } from '../../src/components/account/BalanceCard';
import { accountStats } from '../../src/features/account/mockAccountData';
import { Fonts } from '../../src/constants/typography';
import { walletMovements } from '../../src/features/account/mockAccountData';
import { TransactionItem } from '../../src/components/account/TransactionItem';

export default function WalletScreen() {
  const router = useRouter();

  return (
    <AccountScreen title="Wallet" subtitle="Balance, settlement, and payment shortcuts in ETB.">
      <SectionCard title="ETB balance">
        <Text style={styles.balance} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.68}>
          {accountStats.walletBalance.toLocaleString()} ETB
        </Text>
        <View style={styles.statsRow}>
          <BalanceCard title="Available" amount={`${accountStats.walletBalance.toLocaleString()} ETB`} subtitle="Ready for use" />
          <BalanceCard title="Pending" amount={`${accountStats.walletPending.toLocaleString()} ETB`} subtitle="Awaiting settlement" />
        </View>
      </SectionCard>

      <SectionCard title="Quick actions" padded={false}>
        <MenuItemRow icon="card-outline" label="Payment Methods" subtitle="Manage Telebirr, CBE Birr, cards, and bank accounts" onPress={() => router.push('/(profile)/payment-methods')} />
        <MenuItemRow icon="swap-horizontal-outline" label="Transactions" subtitle="Credits, debits, and settlement history" onPress={() => router.push('/(profile)/transactions')} />
        <MenuItemRow icon="cash-outline" label="Request payout" subtitle="Send your available ETB to a saved destination" onPress={() => router.push('/(profile)/payouts')} />
        <MenuItemRow icon="reload-outline" label="Refunds" subtitle="Refund cases linked to orders and payments" onPress={() => router.push('/(profile)/refunds')} />
      </SectionCard>

      <TouchableOpacity activeOpacity={0.92} style={styles.primaryButton} onPress={() => router.push('/(profile)/wallet-details')}>
        <Text style={styles.primaryLabel}>View wallet details</Text>
      </TouchableOpacity>

      <SectionCard title="Recent activity">
        {walletMovements.slice(0, 2).map((item) => (
          <TransactionItem
            key={item.id}
            kind={item.kind}
            title={item.title}
            subtitle={item.subtitle}
            amount={`${item.kind === 'credit' ? '+' : '-'}${item.amount.toLocaleString()} ETB`}
            onPress={() => router.push(`/(profile)/transactions/${item.id}` as any)}
          />
        ))}
      </SectionCard>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  balance: { fontSize: 30, lineHeight: 36, color: '#15232D', fontFamily: Fonts.bold, flexShrink: 1 },
  statsRow: { marginTop: 16, flexDirection: 'row', gap: 12, minWidth: 0 },
  primaryButton: { minHeight: 54, borderRadius: 18, backgroundColor: '#0E8E84', alignItems: 'center', justifyContent: 'center' },
  primaryLabel: { fontSize: 16, lineHeight: 20, color: '#FFFFFF', fontFamily: Fonts.bold },
});
