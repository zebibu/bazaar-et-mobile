import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { ordersApi, productsApi, type Order, type ProductListItem } from '../../src/services/api';
import { Fonts } from '../../src/constants/typography';
import { formatETB } from '../../src/utils/formatETB';
import { useApp } from '../../src/context/AppContext';

export default function ImpactScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<ProductListItem[]>([]);

  const load = useCallback(async () => {
    if (!user?.id) return;
    const [salesRes, buyRes, productsRes] = await Promise.all([
      ordersApi.list({ role: 'seller', limit: '100' }),
      ordersApi.list({ role: 'buyer', limit: '100' }),
      productsApi.list({ sellerId: user.id, limit: 100 }),
    ]);
    const mergedOrders = [
      ...(salesRes.success && Array.isArray(salesRes.data) ? salesRes.data : []),
      ...(buyRes.success && Array.isArray(buyRes.data) ? buyRes.data : []),
    ];
    setOrders(mergedOrders);
    if (productsRes.success && Array.isArray(productsRes.data)) setProducts(productsRes.data);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const cities = new Set(
      orders
        .map((item) => item.delivery?.deliveryCity ?? item.delivery?.sellerCity ?? null)
        .filter(Boolean),
    );
    const reusedValue = orders.reduce((sum, item) => sum + Number(item.subtotal ?? 0), 0);
    return {
      listings: products.length,
      trades: orders.length,
      cities: cities.size,
      value: reusedValue,
    };
  }, [orders, products.length]);

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Your positive impact" subtitle="A Bazaar view inspired by Wallapop: show what your account has already circulated." />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 18 }}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>You are keeping items in motion</Text>
          <Text style={styles.heroCopy}>Every listing, sale, and purchase helps reuse products instead of leaving them unused.</Text>
        </View>
        <View style={styles.grid}>
          <MetricCard label="Items listed" value={String(stats.listings)} />
          <MetricCard label="Transactions" value={String(stats.trades)} />
          <MetricCard label="Cities reached" value={String(stats.cities)} />
          <MetricCard label="Value reused" value={formatETB(stats.value)} />
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How Bazaar reads this</Text>
          <Text style={styles.sectionCopy}>We estimate your impact from products you listed and the orders you completed in the app. It is simple, readable, and stays tied to your real activity.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F7F9' },
  heroCard: { backgroundColor: '#DDF7F1', borderRadius: 26, padding: 20, marginBottom: 14 },
  heroTitle: { fontSize: 24, lineHeight: 31, color: '#22313F', fontFamily: Fonts.bold },
  heroCopy: { marginTop: 8, fontSize: 14, lineHeight: 21, color: '#5F707B', fontFamily: Fonts.regular },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  metricCard: { width: '48.5%', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16 },
  metricValue: { fontSize: 20, color: '#22313F', fontFamily: Fonts.bold },
  metricLabel: { marginTop: 5, fontSize: 12, color: '#74838D', fontFamily: Fonts.regular },
  section: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18 },
  sectionTitle: { fontSize: 17, color: '#22313F', fontFamily: Fonts.bold },
  sectionCopy: { marginTop: 8, fontSize: 14, lineHeight: 22, color: '#6E7D88', fontFamily: Fonts.regular },
});
