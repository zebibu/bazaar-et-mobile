import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { ListingCard } from '../../src/components/account/ListingCard';
import { SectionCard } from '../../src/components/account/SectionCard';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { useApp } from '../../src/context/AppContext';
import { productsApi, type ProductListItem } from '../../src/services/api';
import { mapProductToAccountListing } from '../../src/features/account/liveMappers';

export default function MyListingsScreen() {
  const router = useRouter();
  const { user, showNotification } = useApp();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadListings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await productsApi.list({ sellerId: user.id, limit: 100 });
    if (res.success && Array.isArray(res.data)) {
      setProducts(res.data);
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load your listings.', 'error');
    }
    setLoading(false);
  }, [showNotification, user]);

  useFocusEffect(
    useCallback(() => {
      void loadListings();
    }, [loadListings]),
  );

  const activeListings = useMemo(() => products.filter((item) => String(item.status).toUpperCase() === 'ACTIVE'), [products]);
  const soldListings = useMemo(() => products.filter((item) => String(item.status).toUpperCase() === 'SOLD'), [products]);
  const draftListings = useMemo(() => products.filter((item) => String(item.status).toUpperCase() === 'DRAFT'), [products]);

  const handleDelete = useCallback((product: ProductListItem) => {
    Alert.alert('Delete listing', `Remove "${product.title}" from your listings?`, [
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
          void loadListings();
        },
      },
    ]);
  }, [loadListings, showNotification]);

  return (
    <AccountScreen
      title="My Listings"
      subtitle="Manage the products you posted, review their status, and control them from one place."
      rightLabel="New"
      onRightPress={() => router.push('/(profile)/sell')}
    >
      <SectionCard title="Inventory overview" padded={false}>
        <MenuItemRow icon="radio-outline" label="Active listings" value={String(activeListings.length)} subtitle="Visible to buyers and ready for chats or checkout." />
        <MenuItemRow icon="checkmark-done-outline" label="Sold items" value={String(soldListings.length)} subtitle="Completed inventory you already handed off." />
        <MenuItemRow icon="document-text-outline" label="Draft items" value={String(draftListings.length)} subtitle="Saved or staged items that still need publishing." />
      </SectionCard>

      {loading ? (
        <SectionCard title="Loading listings">
          <Text style={{ color: '#71808A' }}>Refreshing your posted products...</Text>
        </SectionCard>
      ) : null}

      {!loading && products.length === 0 ? (
        <SectionCard title="No listings yet">
          <Text style={{ color: '#71808A', lineHeight: 21 }}>
            Publish your first item and it will appear here immediately for editing, selling, and status updates.
          </Text>
        </SectionCard>
      ) : null}

      {products.map((product) => {
        const listing = mapProductToAccountListing(product);
        return (
          <ListingCard
            key={product.id}
            listing={listing}
            onPress={() => router.push(`/(profile)/listings/${product.id}` as any)}
            onEdit={() => router.push(`/(profile)/listing-edit/${product.id}` as any)}
            onDelete={() => void handleDelete(product)}
          />
        );
      })}

      <SectionCard title="Next steps" padded={false}>
        <MenuItemRow icon="checkmark-circle-outline" label="Mark item as sold" subtitle="Open a listing to move it into sold items after the handoff is complete." />
        <MenuItemRow icon="trending-up-outline" label="Listing Performance" subtitle="Keep improving titles, price, and photos as buyer interest changes." onPress={() => router.push('/(profile)/listing-performance')} />
      </SectionCard>
    </AccountScreen>
  );
}
