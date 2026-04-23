import React from 'react';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { ListingCard } from '../../src/components/account/ListingCard';
import { soldListings } from '../../src/features/account/mockAccountData';

export default function SoldItemsScreen() {
  const router = useRouter();

  return (
    <AccountScreen title="Sold Items" subtitle="See completed sales, sold dates, and buyer follow-up history.">
      {soldListings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} onPress={() => router.push(`/(profile)/sold-items/${listing.id}` as any)} />
      ))}
    </AccountScreen>
  );
}
