import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { pickupLocations } from '../../src/features/account/mockAccountData';

export default function PickupLocationsScreen() {
  return (
    <AccountScreen title="Pickup Locations" subtitle="Saved meetup and pickup points, ready for later map integration.">
      {pickupLocations.map((location) => (
        <TouchableOpacity key={location.id} activeOpacity={0.92}>
          <SectionCard title={location.name}>
            <Text style={{ color: '#71808A' }}>{location.subtitle}</Text>
          </SectionCard>
        </TouchableOpacity>
      ))}
    </AccountScreen>
  );
}
