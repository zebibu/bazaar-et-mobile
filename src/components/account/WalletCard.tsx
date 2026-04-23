import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function WalletCard({
  balance,
  incoming,
  outgoing,
}: {
  balance: string;
  incoming: string;
  outgoing: string;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Available balance</Text>
      <Text style={styles.balance}>{balance}</Text>
      <View style={styles.statsRow}>
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>Incoming</Text>
          <Text style={styles.statValue}>{incoming}</Text>
        </View>
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>Outgoing</Text>
          <Text style={styles.statValue}>{outgoing}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    padding: 20,
    backgroundColor: '#1D4F57',
    minWidth: 0,
  },
  label: {
    fontSize: 13,
    color: '#C7D7DE',
    fontFamily: Fonts.regular,
  },
  balance: {
    marginTop: 8,
    fontSize: 32,
    lineHeight: 38,
    color: '#FFFFFF',
    fontFamily: Fonts.headingBold,
    flexShrink: 1,
  },
  statsRow: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 16,
    minWidth: 0,
  },
  statBlock: {
    flex: 1,
    minWidth: 0,
  },
  statLabel: {
    fontSize: 12,
    color: '#BDD0D7',
    fontFamily: Fonts.regular,
  },
  statValue: {
    marginTop: 4,
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
});
