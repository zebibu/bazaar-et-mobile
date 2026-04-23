import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';

import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { MapPicker } from '../../src/components/sell/MapPicker';
import { Fonts } from '../../src/constants/typography';

export default function SellLocationPickerScreen() {
  const [picked, setPicked] = useState({
    latitude: 8.9806,
    longitude: 38.7578,
    address: 'Bole, Addis Ababa',
    city: 'Addis Ababa',
    subcity: 'Bole',
  });
  const [search, setSearch] = useState('');

  const region = useMemo<Region>(
    () => ({
      latitude: picked.latitude,
      longitude: picked.longitude,
      latitudeDelta: 0.08,
      longitudeDelta: 0.06,
    }),
    [picked],
  );

  const useCurrentLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') return;
    const current = await Location.getCurrentPositionAsync({});
    setPicked((prev) => ({
      ...prev,
      latitude: current.coords.latitude,
      longitude: current.coords.longitude,
      address: `${current.coords.latitude.toFixed(5)}, ${current.coords.longitude.toFixed(5)}`,
    }));
  };

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Pick your product location" subtitle="Use the same live map experience as nearby browsing, then confirm the pickup point." />
      <View style={styles.body}>
        <MapPicker
          region={region}
          location={picked}
          searchValue={search}
          onSearchChange={setSearch}
          onSearchSubmit={() => {}}
          onRegionChangeComplete={(nextRegion) =>
            setPicked((prev) => ({
              ...prev,
              latitude: nextRegion.latitude,
              longitude: nextRegion.longitude,
            }))
          }
          onUseCurrentLocation={useCurrentLocation}
          onMapPress={(nextRegion) =>
            setPicked((prev) => ({
              ...prev,
              latitude: nextRegion.latitude,
              longitude: nextRegion.longitude,
              address: `${nextRegion.latitude.toFixed(5)}, ${nextRegion.longitude.toFixed(5)}`,
            }))
          }
          onPlaceSelect={(nextLocation, nextRegion) => {
            setSearch(nextLocation.address);
            setPicked(nextLocation);
          }}
          productTitle="Listing preview"
          productDescription="This pickup point will be shown to buyers in nearby discovery and on the product map."
          productPriceEtb=""
        />
      </View>
      <View style={styles.footer}>
        <Text style={styles.label}>Save pickup location for nearby discovery and delivery pricing.</Text>
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Save location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F9FB' },
  body: {
    flex: 1,
    paddingHorizontal: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    gap: 12,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    color: '#5F7483',
    fontFamily: Fonts.regular,
  },
  primaryButton: {
    borderRadius: 18,
    paddingVertical: 16,
    backgroundColor: '#0E8E84',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
});
