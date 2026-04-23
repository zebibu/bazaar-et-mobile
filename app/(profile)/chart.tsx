import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { StatsCard } from '../../src/components/account/StatsCard';
import { SectionCard } from '../../src/components/account/SectionCard';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';

export default function ChartScreen() {
  const router = useRouter();

  return (
    <AccountScreen
      title="Chart & Insights"
      subtitle="Track listing performance, chats, and sales activity from one place."
    >
      <View style={styles.statsGrid}>
        <StatsCard label="Active listings" value="12" />
        <StatsCard label="Chats started" value="17" />
      </View>

      <View style={styles.statsGrid}>
        <StatsCard label="Weekly views" value="428" />
        <StatsCard label="Items sold" value="9" />
      </View>

      <SectionCard title="Performance breakdown" padded={false}>
        <MenuItemRow
          icon="trending-up-outline"
          label="Listing Performance"
          subtitle="Views, saves, and engagement"
          onPress={() => router.push('/(profile)/listing-performance')}
        />
        <MenuItemRow
          icon="pricetag-outline"
          label="My Listings"
          subtitle="Manage active, sold, and draft items"
          onPress={() => router.push('/(profile)/sales')}
        />
        <MenuItemRow
          icon="cash-outline"
          label="Payouts"
          subtitle="Track available and pending payouts"
          onPress={() => router.push('/(profile)/payouts')}
        />
      </SectionCard>

      <View style={styles.tipCard}>
        <Ionicons name="analytics-outline" size={20} color="#0E8E84" />
        <View style={styles.tipBody}>
          <Text style={styles.tipTitle}>Use insights to improve your listings</Text>
          <Text style={styles.tipText}>
            Better photos, accurate pricing, and fast replies usually lead to more chats and more completed sales.
          </Text>
        </View>
      </View>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  tipCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 22,
    backgroundColor: '#F3FCFA',
    borderWidth: 1,
    borderColor: '#CBEAE3',
  },
  tipBody: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#14303B',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#56727E',
  },
});
