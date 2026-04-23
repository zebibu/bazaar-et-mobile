import React, { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { AddressCard } from '../../src/components/account/AddressCard';
import { SectionCard } from '../../src/components/account/SectionCard';
import { addressApi } from '../../src/services/api';
import type { SavedAddress } from '../../src/features/account/types';

export default function SavedAddressesScreen() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);

  const loadAddresses = useCallback(async () => {
    const res = await addressApi.list();
    if (res.success && res.data) setAddresses(res.data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadAddresses();
    }, [loadAddresses]),
  );

  return (
    <AccountScreen title="Saved Addresses" subtitle="Home, work, and checkout-ready delivery addresses." rightLabel="Add" onRightPress={() => router.push('/(profile)/add-address')}>
      <SectionCard title="Delivery note">
        <Text style={{ color: '#75858F' }}>Use clear Addis landmarks like Atlas, Megenagna, Piassa, or nearby schools and banks so delivery is smoother.</Text>
      </SectionCard>
      {addresses.map((address) => (
        <AddressCard key={address.id} address={address} onPress={() => router.push(`/(profile)/address/${address.id}` as any)} />
      ))}
      {addresses.length === 0 ? (
        <SectionCard title="No saved addresses">
          <Text style={{ color: '#75858F' }}>Add a delivery address with phone number, landmark, and map pin so riders can reach you.</Text>
        </SectionCard>
      ) : null}
    </AccountScreen>
  );
}
