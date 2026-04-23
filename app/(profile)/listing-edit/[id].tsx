import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { MenuItemRow } from '../../../src/components/account/MenuItemRow';
import { SecondaryButton } from '../../../src/components/account/SecondaryButton';
import { useApp } from '../../../src/context/AppContext';
import { productsApi, type ProductDetail } from '../../../src/services/api';
import { Fonts } from '../../../src/constants/typography';
import { formatETB } from '../../../src/utils/formatETB';
import { useSingleStepBack } from '../../../src/hooks/useSingleStepBack';

export default function EditListingScreen() {
  const router = useRouter();
  const { showNotification } = useApp();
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

  return (
    <AccountScreen
      title="Edit Listing"
      subtitle="Open a focused editor for price, photos, or pickup location. Each change saves back into your live listing."
      rightLabel="Done"
      onRightPress={() => router.back()}
    >
      <SectionCard title={product?.title ?? 'Listing'}>
        <Text style={styles.summaryCopy}>
          {product
            ? `Current live price ${formatETB(product.price)} · Pickup ${product.pickupAddress ?? product.city ?? 'Addis Ababa'}`
            : 'Loading your listing details...'}
        </Text>
        <View style={styles.summaryActions}>
          <SecondaryButton label="Back to listing" onPress={() => router.back()} />
          <SecondaryButton label="Open full sell flow" onPress={() => router.push('/(profile)/sell')} />
        </View>
      </SectionCard>

      <SectionCard title="Quick edit" padded={false}>
        <MenuItemRow
          icon="pricetag-outline"
          label="Update price"
          subtitle="Open a dedicated price editor with keyboard-safe spacing."
          onPress={() => router.push(`/(profile)/listing-edit/price/${id}` as any)}
        />
        <MenuItemRow
          icon="images-outline"
          label="Manage photos"
          subtitle="Add, replace, or remove listing photos used in Home and product details."
          onPress={() => router.push(`/(profile)/listing-edit/photos/${id}` as any)}
        />
        <MenuItemRow
          icon="pin-outline"
          label="Change location"
          subtitle="Update the saved pickup address used in nearby search and map view."
          onPress={() => router.push(`/(profile)/listing-edit/location/${id}` as any)}
        />
      </SectionCard>

      <SectionCard title="Live summary">
        <Text style={styles.detailCopy}>Price: {product ? formatETB(product.price) : '...'}</Text>
        <Text style={styles.detailCopy}>Photos: {product?.images.length ?? 0}</Text>
        <Text style={styles.detailCopy}>Location: {product?.pickupAddress ?? product?.pickupSubcity ?? product?.city ?? 'Addis Ababa'}</Text>
      </SectionCard>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  summaryCopy: {
    color: '#71808A',
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  summaryActions: {
    marginTop: 16,
    gap: 10,
  },
  detailCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: '#51626F',
    fontFamily: Fonts.regular,
  },
});
