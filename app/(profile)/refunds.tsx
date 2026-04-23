import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { refunds } from '../../src/features/account/mockAccountData';
import { Fonts } from '../../src/constants/typography';

export default function RefundsScreen() {
  const router = useRouter();
  return (
    <AccountScreen title="Refunds" subtitle="Track refund requests, reasons, and settlement status.">
      {refunds.map((refund) => (
        <TouchableOpacity key={refund.id} activeOpacity={0.92} onPress={() => router.push(`/(profile)/refunds/${refund.id}` as any)}>
          <SectionCard title={refund.item}>
            <Text style={styles.reason}>{refund.reason}</Text>
            <Text style={styles.meta}>{refund.amount.toLocaleString()} ETB · {refund.status}</Text>
          </SectionCard>
        </TouchableOpacity>
      ))}
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  reason: {
    fontSize: 15,
    lineHeight: 21,
    color: '#71808A',
    fontFamily: Fonts.regular,
    flexShrink: 1,
  },
  meta: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 20,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
    flexShrink: 1,
  },
});
