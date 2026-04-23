import React, { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ProductCard } from '../../../src/components/shared/ProductCard';
import { SubpageHeader } from '../../../src/components/shared/SubpageHeader';
import { productsApi, sellerLocationApi, type ProductListItem, type SellerLocationProfile } from '../../../src/services/api';
import { Fonts } from '../../../src/constants/typography';
import { useApp } from '../../../src/context/AppContext';

export default function SellerProfileScreen() {
  const { id, sellerName, shopName } = useLocalSearchParams<{ id: string; sellerName?: string; shopName?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showNotification } = useApp();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [sellerLocation, setSellerLocation] = useState<SellerLocationProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    productsApi.list({ sellerId: id, status: 'ACTIVE', limit: 24 }).then((res) => {
      if (res.success && Array.isArray(res.data)) setProducts(res.data);
      setLoading(false);
    });
    sellerLocationApi.getBySellerId(id).then((res) => {
      if (res.success && res.data) setSellerLocation(res.data);
    });
  }, [id]);

  const seller = useMemo(() => products[0]?.seller, [products]);
  const sellerDisplayName = shopName || seller?.shopName || sellerName || seller?.name || 'Marketplace seller';
  const sellerRealName = sellerName || seller?.name || 'Bazaar member';
  const shopArea = [sellerLocation?.landmark, sellerLocation?.subcity, sellerLocation?.city].filter(Boolean).join(', ')
    || sellerLocation?.formattedAddress
    || sellerLocation?.city
    || products[0]?.city
    || 'Addis Ababa';
  const pickupArea = [products[0]?.pickupAddress, products[0]?.pickupSubcity, products[0]?.city].filter(Boolean).join(', ')
    || shopArea;

  const startChat = () => {
    const firstProduct = products[0];
    if (!firstProduct) {
      showNotification('No active listing found to start a chat yet.', 'info');
      return;
    }
    router.push({
      pathname: '/chat/[orderId]',
      params: { orderId: firstProduct.id, productId: firstProduct.id },
    });
  };

  const openMaps = async (query: string) => {
    try {
      await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`);
    } catch {
      showNotification('Unable to open Google Maps right now.', 'error');
    }
  };

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Seller profile" subtitle="Ratings, active listings, and trust details." />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{sellerDisplayName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.shopName}>{sellerDisplayName}</Text>
            <Text style={styles.memberName}>{sellerRealName}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="shield-checkmark" size={14} color="#0E8E84" />
              <Text style={styles.metaText}>Verified marketplace profile</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="star" size={14} color="#F4C542" />
              <Text style={styles.metaText}>{(seller?.ratingAverage ?? 0).toFixed(1)} rating · {products.length} active listings</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.primaryAction} activeOpacity={0.92} onPress={startChat}>
            <Text style={styles.primaryActionText}>Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryAction} activeOpacity={0.92} onPress={() => showNotification('Report flow can open from here next.', 'info')}>
            <Text style={styles.secondaryActionText}>Report</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.locationGrid}>
          <TouchableOpacity style={styles.locationCard} activeOpacity={0.92} onPress={() => void openMaps(shopArea)}>
            <View style={styles.locationIconWrap}>
              <Ionicons name="storefront-outline" size={18} color="#0E8E84" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationLabel}>Shop area</Text>
              <Text style={styles.locationValue}>{shopArea}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.locationCard} activeOpacity={0.92} onPress={() => void openMaps(pickupArea)}>
            <View style={styles.locationIconWrap}>
              <Ionicons name="location-outline" size={18} color="#0E8E84" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationLabel}>Pickup area</Text>
              <Text style={styles.locationValue}>{pickupArea}</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active listings</Text>
          <Text style={styles.sectionMeta}>{loading ? 'Loading...' : `${products.length} items`}</Text>
        </View>

        <View style={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </View>

        {!loading && products.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="albums-outline" size={30} color="#A3B4BE" />
            <Text style={styles.emptyTitle}>No active listings</Text>
            <Text style={styles.emptyCopy}>This seller does not have visible products right now.</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F8FA' },
  content: { paddingHorizontal: 18, gap: 16 },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E7F6F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 28,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  shopName: {
    fontSize: 22,
    lineHeight: 28,
    color: '#16222D',
    fontFamily: Fonts.bold,
  },
  memberName: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: '#6E7F89',
    fontFamily: Fonts.regular,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  metaText: { fontSize: 13, lineHeight: 18, color: '#41535F', fontFamily: Fonts.medium },
  actionRow: { flexDirection: 'row', gap: 10 },
  primaryAction: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#0E8E84',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: { fontSize: 15, color: '#FFFFFF', fontFamily: Fonts.bold },
  secondaryAction: {
    minWidth: 110,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: { fontSize: 15, color: '#22313F', fontFamily: Fonts.bold },
  locationGrid: {
    gap: 10,
  },
  locationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7F4',
  },
  locationLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: '#70808A',
    fontFamily: Fonts.medium,
  },
  locationValue: {
    marginTop: 3,
    fontSize: 14,
    lineHeight: 19,
    color: '#16222D',
    fontFamily: Fonts.bold,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { fontSize: 19, lineHeight: 24, color: '#16222D', fontFamily: Fonts.bold },
  sectionMeta: { fontSize: 13, color: '#72838D', fontFamily: Fonts.medium },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
  },
  emptyTitle: { marginTop: 10, fontSize: 16, color: '#22313F', fontFamily: Fonts.bold },
  emptyCopy: { marginTop: 6, fontSize: 13, lineHeight: 18, color: '#6F7F89', textAlign: 'center', fontFamily: Fonts.regular },
});
