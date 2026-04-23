import React from 'react';
import { useRouter } from 'expo-router';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { ListingCard } from '../../src/components/account/ListingCard';
import { draftListings } from '../../src/features/account/mockAccountData';

export default function DraftListingsScreen() {
  const router = useRouter();

  return (
    <AccountScreen title="Draft Listings" subtitle="Unpublished item drafts that can resume the sell flow later.">
      {draftListings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} onPress={() => router.push(`/(profile)/draft-listings/${listing.id}` as any)} />
      ))}
    </AccountScreen>
  );
}
