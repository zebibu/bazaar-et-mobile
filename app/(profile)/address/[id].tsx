import React, { useCallback, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../src/components/account/SectionCard';
import { SecondaryButton } from '../../../src/components/account/SecondaryButton';
import { addressApi } from '../../../src/services/api';
import type { SavedAddress } from '../../../src/features/account/types';
import { Fonts } from '../../../src/constants/typography';

export default function AddressDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [address, setAddress] = useState<SavedAddress | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const res = await addressApi.get(id);
    if (res.success && res.data) setAddress(res.data);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleDelete = () => {
    if (!id) return;
    Alert.alert('Delete address', 'Remove this saved address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await addressApi.remove(id);
          router.back();
        },
      },
    ]);
  };

  const openGoogleMaps = async () => {
    const query = address?.formattedAddress ?? `${address?.latitude},${address?.longitude}`;
    if (!query) return;
    await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`);
  };

  return (
    <AccountScreen title="Address Details" rightLabel="Edit" onRightPress={() => router.push(`/(profile)/edit-address/${id}` as any)}>
      <SectionCard title={address?.label ?? 'Address'}>
        <Text style={styles.heading}>{address?.fullName}</Text>
        <Text style={styles.copy}>{address?.phone}</Text>
        {address?.altPhone ? <Text style={styles.copy}>Alt phone: {address.altPhone}</Text> : null}
        <Text style={styles.copy}>{address?.subcity}, {address?.city}</Text>
        {address?.region ? <Text style={styles.copy}>{address.region}</Text> : null}
        {address?.area ? <Text style={styles.copy}>{address.area}</Text> : null}
        <Text style={styles.copy}>{address?.landmark}</Text>
        {address?.street ? <Text style={styles.copy}>{address.street}</Text> : null}
        {address?.postalCode ? <Text style={styles.copy}>Postal code: {address.postalCode}</Text> : null}
        {address?.formattedAddress ? <Text style={styles.copy}>{address.formattedAddress}</Text> : null}
        {address?.note ? <Text style={styles.copy}>Delivery note: {address.note}</Text> : null}
        {address?.isDefault ? <Text style={styles.defaultBadge}>Default address</Text> : null}
      </SectionCard>
      <View style={styles.row}>
        <SecondaryButton label="Check in Google Maps" onPress={() => void openGoogleMaps()} />
        <TouchableOpacity activeOpacity={0.92} style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteLabel}>Delete</Text>
        </TouchableOpacity>
      </View>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 18,
    lineHeight: 22,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  copy: {
    marginTop: 6,
    color: '#71808A',
    fontFamily: Fonts.regular,
  },
  defaultBadge: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E7F7F4',
    color: '#0E8E84',
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  deleteButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1F3',
  },
  deleteLabel: {
    fontSize: 16,
    lineHeight: 20,
    color: '#C24A57',
    fontFamily: Fonts.bold,
  },
});
