import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AccountScreen } from '../../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../../src/components/account/SectionCard';
import { useApp } from '../../../../src/context/AppContext';
import { productsApi, type ProductDetail } from '../../../../src/services/api';
import { Fonts } from '../../../../src/constants/typography';
import { useSingleStepBack } from '../../../../src/hooks/useSingleStepBack';

export default function EditListingLocationScreen() {
  const router = useRouter();
  const { showNotification } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [subcity, setSubcity] = useState('');
  const [pickupLat, setPickupLat] = useState<number | null>(null);
  const [pickupLng, setPickupLng] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useSingleStepBack(() => router.back());

  const loadListing = useCallback(async () => {
    if (!id) return;
    const res = await productsApi.get(id);
    if (res.success && res.data) {
      setProduct(res.data);
      setAddress(res.data.pickupAddress ?? '');
      setCity(res.data.city ?? 'Addis Ababa');
      setSubcity(res.data.pickupSubcity ?? '');
      setPickupLat(res.data.pickupLat ?? null);
      setPickupLng(res.data.pickupLng ?? null);
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load this listing.', 'error');
    }
  }, [id, showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadListing();
    }, [loadListing]),
  );

  const useCurrentLocation = useCallback(async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        showNotification('Location permission is needed to update the pickup point.', 'info');
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      setPickupLat(current.coords.latitude);
      setPickupLng(current.coords.longitude);
      const details = await Location.reverseGeocodeAsync({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
      const item = details[0];
      setAddress(item?.street && item?.name ? `${item.name}, ${item.street}` : `${current.coords.latitude.toFixed(5)}, ${current.coords.longitude.toFixed(5)}`);
      setCity(item?.city || item?.region || 'Addis Ababa');
      setSubcity(item?.district || item?.subregion || 'Bole');
      showNotification('Pickup location updated from your current position.', 'success');
    } catch {
      showNotification('Could not get your current location right now.', 'error');
    }
  }, [showNotification]);

  const saveLocation = useCallback(async () => {
    if (!id) return;
    if (!address.trim() || !city.trim()) {
      showNotification('Set the pickup address and city before saving.', 'error');
      return;
    }
    setSaving(true);
    const res = await productsApi.update(id, {
      pickupAddress: address.trim(),
      city: city.trim(),
      pickupSubcity: subcity.trim(),
      pickupLat,
      pickupLng,
    });
    setSaving(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not update the pickup location.', 'error');
      return;
    }
    showNotification('Pickup location updated.', 'success');
    router.back();
  }, [address, city, id, pickupLat, pickupLng, router, showNotification, subcity]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.screen}>
      <AccountScreen title="Change Location" subtitle="Update the saved pickup point used in nearby search and map view." rightLabel="Done" onRightPress={() => router.back()}>
        <SectionCard title={product?.title ?? 'Listing'}>
          <Text style={styles.summaryCopy}>
            {product ? `Current pickup area: ${product.pickupAddress ?? product.pickupSubcity ?? product.city ?? 'Addis Ababa'}` : 'Loading location...'}
          </Text>
        </SectionCard>

        <SectionCard title="Pickup location">
          <Text style={styles.fieldLabel}>Pickup address</Text>
          <TextInput value={address} onChangeText={setAddress} placeholder="Bole, near Atlas Hotel" placeholderTextColor="#93A4AE" style={styles.input} />
          <Text style={styles.fieldLabel}>City</Text>
          <TextInput value={city} onChangeText={setCity} placeholder="Addis Ababa" placeholderTextColor="#93A4AE" style={styles.input} />
          <Text style={styles.fieldLabel}>Subcity</Text>
          <TextInput value={subcity} onChangeText={setSubcity} placeholder="Bole" placeholderTextColor="#93A4AE" style={styles.input} />
          <TouchableOpacity style={styles.locationButton} activeOpacity={0.92} onPress={() => void useCurrentLocation()}>
            <Ionicons name="locate-outline" size={18} color="#0E8E84" />
            <Text style={styles.locationButtonText}>Use current location</Text>
          </TouchableOpacity>
          <Text style={styles.helperText}>
            {pickupLat != null && pickupLng != null
              ? `Map coordinates saved: ${pickupLat.toFixed(4)}, ${pickupLng.toFixed(4)}`
              : 'Coordinates will be saved when you use current location.'}
          </Text>
        </SectionCard>

        <TouchableOpacity activeOpacity={0.92} style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={() => void saveLocation()} disabled={saving}>
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save location'}</Text>
        </TouchableOpacity>
      </AccountScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  summaryCopy: {
    color: '#71808A',
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  fieldLabel: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 13,
    color: '#62737E',
    fontFamily: Fonts.medium,
  },
  input: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: '#F3F7F9',
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1B2933',
    fontFamily: Fonts.regular,
    marginBottom: 8,
  },
  locationButton: {
    marginTop: 8,
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBE6E2',
    backgroundColor: '#F5FBFA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  locationButtonText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  helperText: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    color: '#71808A',
    fontFamily: Fonts.regular,
  },
  saveButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: '#0E8E84',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
});
