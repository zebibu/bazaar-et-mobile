import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { soldListings } from '../../../src/features/account/mockAccountData';
import { formatETB } from '../../../src/utils/formatETB';
import { Fonts } from '../../../src/constants/typography';

export default function SoldItemDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = soldListings.find((entry) => entry.id === id);

  return (
    <AccountScreen title="Sold Item Details">
      <SectionCard title={item?.title ?? 'Sold item'}>
        <Text style={styles.price}>{formatETB(item?.price ?? 0)}</Text>
        <Text style={styles.copy}>{item?.subtitle ?? 'Sale details are not available.'}</Text>
        <Text style={styles.meta}>Buyer placeholder · Sold in Addis Ababa · Completed payout</Text>
      </SectionCard>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  price: { fontSize: 24, lineHeight: 30, color: '#15232D', fontFamily: Fonts.bold },
  copy: { marginTop: 8, fontSize: 14, lineHeight: 20, color: '#71808A', fontFamily: Fonts.regular },
  meta: { marginTop: 10, fontSize: 13, lineHeight: 18, color: '#0E8E84', fontFamily: Fonts.medium },
});
