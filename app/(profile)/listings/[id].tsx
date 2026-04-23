import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { SecondaryButton } from '../../../src/components/account/SecondaryButton';
import { useApp } from '../../../src/context/AppContext';
import { activityApi, productsApi, type ProductDetail } from '../../../src/services/api';
import { formatETB } from '../../../src/utils/formatETB';
import { Fonts } from '../../../src/constants/typography';
import { makeActivityEntry, mapListingStatus } from '../../../src/features/account/liveMappers';
import { useSingleStepBack } from '../../../src/hooks/useSingleStepBack';

export default function ListingDetailsScreen() {
  const router = useRouter();
  const { user, showNotification } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);

  useSingleStepBack(() => router.back());

  const loadListing = useCallback(async () => {
    if (!id) return;
    const res = await productsApi.get(id);
    if (res.success && res.data) {
      setProduct(res.data);
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load this listing.', 'error');
    }
  }, [id, showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadListing();
    }, [loadListing]),
  );

  const handleMarkSold = useCallback(() => {
    if (!product) return;
    Alert.alert('Mark as sold', `Move "${product.title}" into sold items?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark sold',
        onPress: async () => {
          const res = await productsApi.update(product.id, { status: 'SOLD' });
          if (!res.success) {
            showNotification(typeof res.error === 'string' ? res.error : 'Could not update this listing.', 'error');
            return;
          }
          if (user) {
            await activityApi.add(makeActivityEntry({
              userId: user.id,
              type: 'listing_sold',
              title: `You marked ${product.title} as sold`,
              subtitle: 'The item moved into your sold listings.',
              relatedProductId: product.id,
            }));
          }
          showNotification('Listing marked as sold.', 'success');
          void loadListing();
        },
      },
    ]);
  }, [loadListing, product, showNotification, user]);

  const handleDelete = useCallback(() => {
    if (!product) return;
    Alert.alert('Delete listing', `Permanently remove "${product.title}" from Bazaar?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const res = await productsApi.delete(product.id);
          if (!res.success) {
            showNotification(typeof res.error === 'string' ? res.error : 'Could not delete this listing.', 'error');
            return;
          }
          showNotification('Listing deleted.', 'success');
          router.back();
        },
      },
    ]);
  }, [product, router, showNotification]);

  if (!product) {
    return (
      <AccountScreen title="Listing Details">
        <SectionCard title="Listing not found">
          <Text style={styles.copy}>This listing could not be loaded for the current signed-in account.</Text>
        </SectionCard>
      </AccountScreen>
    );
  }

  const listingStatus = mapListingStatus(product.status);
  const statusLabel = listingStatus === 'sold' ? 'Sold' : listingStatus === 'draft' ? 'Draft' : listingStatus === 'boosted' ? 'Boosted' : 'Live';
  const heroImage = product.images[0]?.url;

  return (
    <AccountScreen title="Listing Details" rightLabel="Edit" onRightPress={() => router.push(`/(profile)/listing-edit/${product.id}` as any)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imageRow}>
        {heroImage ? (
          <Image source={{ uri: heroImage }} style={styles.heroImage} contentFit="cover" />
        ) : (
          <View style={[styles.heroImage, styles.imageFallback]}>
            <Text style={styles.imageFallbackLabel}>No photo yet</Text>
          </View>
        )}
      </ScrollView>

      <SectionCard title={product.title}>
        <View style={styles.statusRow}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>{statusLabel}</Text>
          </View>
          <Text style={styles.bucketLabel}>{product.category.name}</Text>
        </View>
        <Text style={styles.price}>{formatETB(product.price)}</Text>
        <Text style={styles.copy}>{product.description}</Text>
        <Text style={styles.meta}>{product.city ?? 'Addis Ababa'} · {product.reviewCount} reviews · {product.rating.toFixed(1)} rating</Text>
        <View style={styles.buttonRow}>
          <SecondaryButton label="View public listing" onPress={() => router.push(`/(profile)/products/${product.id}` as any)} />
          {listingStatus === 'sold' ? (
            <SecondaryButton label="Delete listing" onPress={handleDelete} />
          ) : (
            <SecondaryButton label="Mark as sold" onPress={handleMarkSold} />
          )}
        </View>
      </SectionCard>

      <SectionCard title="Manage listing" padded={false}>
        <TouchableOpacity activeOpacity={0.92} style={styles.manageRow} onPress={() => router.push(`/(profile)/listing-edit/${product.id}` as any)}>
          <View>
            <Text style={styles.manageTitle}>Edit listing</Text>
            <Text style={styles.manageCopy}>Update title, price, description, category, or pickup details.</Text>
          </View>
          <Text style={styles.manageChevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.92} style={styles.manageRow} onPress={() => router.push('/(profile)/sales')}>
          <View>
            <Text style={styles.manageTitle}>Back to My Listings</Text>
            <Text style={styles.manageCopy}>Return to the full list of active, sold, and draft items.</Text>
          </View>
          <Text style={styles.manageChevron}>›</Text>
        </TouchableOpacity>
      </SectionCard>

      <SectionCard title="Listing details">
        <Text style={styles.copy}>Condition: {product.condition}</Text>
        <Text style={styles.copy}>Pickup point: {product.pickupAddress ?? `${product.city ?? 'Addis Ababa'} pickup area`}</Text>
        <Text style={styles.copy}>Delivery methods: {(product.deliveryMethods ?? []).join(', ') || 'Not set'}</Text>
      </SectionCard>

      <TouchableOpacity activeOpacity={0.92} style={styles.primaryButton} onPress={() => router.push(`/(profile)/listing-edit/${product.id}` as any)}>
        <Text style={styles.primaryLabel}>Open editor</Text>
      </TouchableOpacity>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  imageRow: { gap: 12 },
  heroImage: { width: 280, height: 210, borderRadius: 24, backgroundColor: '#EAF1F4' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  imageFallbackLabel: { color: '#74838E', fontFamily: Fonts.medium, fontSize: 14 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  statusBadge: {
    minHeight: 30,
    borderRadius: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7FAF7',
  },
  statusBadgeText: { fontSize: 12, lineHeight: 16, color: '#0E8E84', fontFamily: Fonts.bold },
  bucketLabel: { fontSize: 13, lineHeight: 18, color: '#71808A', fontFamily: Fonts.medium },
  price: { fontSize: 24, lineHeight: 30, color: '#15232D', fontFamily: Fonts.bold },
  copy: { marginTop: 8, fontSize: 14, lineHeight: 20, color: '#71808A', fontFamily: Fonts.regular },
  meta: { marginTop: 10, fontSize: 13, lineHeight: 18, color: '#0E8E84', fontFamily: Fonts.medium },
  buttonRow: { marginTop: 16, flexDirection: 'row', gap: 10 },
  manageRow: {
    minHeight: 76,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F4',
  },
  manageTitle: { fontSize: 15, lineHeight: 20, color: '#15232D', fontFamily: Fonts.bold },
  manageCopy: { marginTop: 4, fontSize: 13, lineHeight: 18, color: '#71808A', fontFamily: Fonts.regular },
  manageChevron: { fontSize: 26, lineHeight: 26, color: '#9AACB5', fontFamily: Fonts.medium },
  primaryButton: { minHeight: 54, borderRadius: 18, backgroundColor: '#0E8E84', alignItems: 'center', justifyContent: 'center' },
  primaryLabel: { fontSize: 16, lineHeight: 20, color: '#FFFFFF', fontFamily: Fonts.bold },
});
