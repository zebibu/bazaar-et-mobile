import React from 'react';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { ListingCard } from '../../src/components/account/ListingCard';
import { activeListings } from '../../src/features/account/mockAccountData';

export default function RecentlyViewedScreen() {
  const router = useRouter();
  return (
    <AccountScreen title="Recently Viewed" subtitle="Products you opened recently, ready to revisit.">
      {activeListings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} onPress={() => router.push(`/(profile)/products/${listing.id}` as any)} />
      ))}
    </AccountScreen>
  );
}
