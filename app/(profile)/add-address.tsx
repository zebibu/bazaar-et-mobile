import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Linking, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View, Platform } from 'react-native';

type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { PhoneNumberInput } from '../../src/components/account/PhoneNumberInput';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { MapNative } from '../../src/components/MapNative';
import { isValidEthiopianPhone } from '../../src/features/account/services/accountMockService';
import { Fonts } from '../../src/constants/typography';
import { addressApi } from '../../src/services/api';
import type { SavedAddress } from '../../src/features/account/types';

const DEFAULT_REGION: Region = {
  latitude: 8.9806,
  longitude: 38.7578,
  latitudeDelta: 0.03,
  longitudeDelta: 0.03,
};

export default function AddAddressScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = !!id;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [regionName, setRegionName] = useState('Addis Ababa');
  const [city, setCity] = useState('Addis Ababa');
  const [subcity, setSubcity] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [note, setNote] = useState('');
  const [label, setLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [isDefault, setIsDefault] = useState(true);
  const [region, setRegion] = useState<Region>(DEFAULT_REGION);
  const [formattedAddress, setFormattedAddress] = useState('Bole, Addis Ababa');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const hydrate = useCallback((address: SavedAddress | null) => {
    if (!address) return;
    setFullName(address.fullName);
    setPhone(address.phone);
    setAltPhone(address.altPhone ?? '');
    setCountry(address.country ?? 'Ethiopia');
    setRegionName(address.region ?? address.city);
    setCity(address.city);
    setSubcity(address.subcity);
    setArea(address.area ?? '');
    setLandmark(address.landmark);
    setStreet(address.street ?? '');
    setPostalCode(address.postalCode ?? '');
    setNote(address.note ?? '');
    setLabel(address.label);
    setIsDefault(!!address.isDefault);
    setFormattedAddress(address.formattedAddress ?? `${address.subcity}, ${address.city}`);
    setRegion({
      latitude: address.latitude,
      longitude: address.longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (!id) return () => { active = false; };
      addressApi.get(id).then((res) => {
        if (!active || !res.success || !res.data) return;
        hydrate(res.data);
      });
      return () => { active = false; };
    }, [hydrate, id]),
  );

  const pinCoordinate = useMemo(
    () => ({ latitude: region.latitude, longitude: region.longitude }),
    [region.latitude, region.longitude],
  );

  const saveLocationFromCoords = useCallback(async (latitude: number, longitude: number) => {
    try {
      const details = await Location.reverseGeocodeAsync({ latitude, longitude });
      const item = details[0];
      setFormattedAddress(item?.formattedAddress || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
      setCity(item?.city || item?.region || city || 'Addis Ababa');
      setRegionName(item?.region || regionName || 'Addis Ababa');
      setSubcity((prev) => prev || item?.district || item?.subregion || 'Bole');
      setArea((prev) => prev || item?.district || '');
    } catch {
      setFormattedAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
    }
  }, [city, regionName]);

  const searchPlace = useCallback(async () => {
    const query = search.trim();
    if (!query) return;
    try {
      const results = await Location.geocodeAsync(query);
      if (!results.length) {
        setError('Location not found. Try Bole, Piassa, Megenagna, or a nearby landmark.');
        return;
      }
      setError('');
      const item = results[0];
      const nextRegion = {
        latitude: item.latitude,
        longitude: item.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };
      setRegion(nextRegion);
      await saveLocationFromCoords(item.latitude, item.longitude);
    } catch {
      setError('Could not search that location right now.');
    }
  }, [saveLocationFromCoords, search]);

  const useCurrentLocation = useCallback(async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      setError('Location permission is required to drop your delivery pin.');
      return;
    }
    const current = await Location.getCurrentPositionAsync({});
    const nextRegion = {
      latitude: current.coords.latitude,
      longitude: current.coords.longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
    setRegion(nextRegion);
    await saveLocationFromCoords(current.coords.latitude, current.coords.longitude);
    setError('');
  }, [saveLocationFromCoords]);

  const openInGoogleMaps = useCallback(async () => {
    const query = formattedAddress || `${region.latitude},${region.longitude}`;
    await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`);
  }, [formattedAddress, region.latitude, region.longitude]);

  const handleSave = useCallback(async () => {
    if (!fullName.trim()) return setError('Full name is required.');
    if (!isValidEthiopianPhone(phone)) return setError('Enter a valid Ethiopian mobile number.');
    if (altPhone.trim() && !isValidEthiopianPhone(altPhone)) return setError('Alternate phone must be a valid Ethiopian mobile number.');
    if (!city.trim() || !subcity.trim() || !landmark.trim()) return setError('City, subcity, and landmark are required.');
    setError('');
    setSaving(true);
    const payload: SavedAddress = {
      id: id ?? `address-${Date.now()}`,
      label,
      fullName: fullName.trim(),
      phone: phone.trim(),
      altPhone: altPhone.trim() || undefined,
      country: country.trim(),
      region: regionName.trim(),
      city: city.trim(),
      subcity: subcity.trim(),
      area: area.trim() || undefined,
      woreda: undefined,
      landmark: landmark.trim(),
      street: street.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      note: note.trim() || undefined,
      formattedAddress: formattedAddress.trim(),
      latitude: region.latitude,
      longitude: region.longitude,
      isDefault,
    };
    const res = await addressApi.save(payload);
    setSaving(false);
    if (!res.success) {
      setError(typeof res.error === 'string' ? res.error : 'Could not save address.');
      return;
    }
    router.back();
  }, [altPhone, city, country, formattedAddress, fullName, id, isDefault, label, landmark, note, phone, postalCode, region.latitude, region.longitude, regionName, router, street, subcity, area]);

  const footer = (
    <PrimaryButton label={saving ? 'Saving...' : isEditing ? 'Update address' : 'Save address'} onPress={handleSave} disabled={saving} />
  );

  return (
    <FormScreenLayout
      title={isEditing ? 'Edit Address' : 'Add Address'}
      subtitle={<Text style={styles.subtitle}>Use a map pin, subcity, and landmark so riders can find you faster.</Text>}
      footer={footer}
    >
      <SectionCard title="Customer info">
        <InputField label="Full name" value={fullName} onChangeText={setFullName} placeholder="Abel Tesfaye" />
        <PhoneNumberInput value={phone} onChangeText={setPhone} helperText="Main contact for rider or seller coordination." />
        <InputField label="Alternate phone (optional)" value={altPhone} onChangeText={setAltPhone} placeholder="9 11 222 334" />
      </SectionCard>

      <SectionCard title="Delivery address">
        <InputField label="Country" value={country} onChangeText={setCountry} placeholder="Ethiopia" />
        <InputField label="Region" value={regionName} onChangeText={setRegionName} placeholder="Addis Ababa" />
        <InputField label="City" value={city} onChangeText={setCity} placeholder="Addis Ababa" />
        <InputField label="Subcity / district" value={subcity} onChangeText={setSubcity} placeholder="Bole" />
        <InputField label="Area / neighborhood" value={area} onChangeText={setArea} placeholder="Atlas" />
        <InputField label="Landmark" value={landmark} onChangeText={setLandmark} placeholder="Near Atlas Hotel" helperText="Use landmarks like schools, banks, malls, and known junctions." />
        <InputField label="Street / building (optional)" value={street} onChangeText={setStreet} placeholder="Building 14, 2nd floor" />
        <InputField label="Postal code (optional)" value={postalCode} onChangeText={setPostalCode} placeholder="1000" />
        <InputField label="Delivery note (optional)" value={note} onChangeText={setNote} placeholder="Call before arrival" multiline />
      </SectionCard>

      <SectionCard title="Pin on map">
        <View style={styles.searchWrap}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search Bole, Piassa, Megenagna..."
            placeholderTextColor="#92A0AA"
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={() => void searchPlace()}
          />
          <TouchableOpacity style={styles.searchButton} activeOpacity={0.9} onPress={() => void searchPlace()}>
            <Ionicons name="search-outline" size={18} color="#10202B" />
          </TouchableOpacity>
        </View>

        <View style={styles.mapWrap}>
          <MapNative
            region={region}
            setRegion={setRegion}
            pinCoordinate={pinCoordinate}
            saveLocationFromCoords={saveLocationFromCoords}
            useCurrentLocation={useCurrentLocation}
            styles={styles}
          />
        </View>


        <Text style={styles.mapLabel}>{formattedAddress}</Text>
        <View style={styles.mapActions}>
          <TouchableOpacity style={styles.secondaryAction} activeOpacity={0.9} onPress={() => void openInGoogleMaps()}>
            <Text style={styles.secondaryActionText}>Check in Google Maps</Text>
          </TouchableOpacity>
        </View>
      </SectionCard>

      <SectionCard title="Address label">
        <View style={styles.chips}>
          {(['Home', 'Work', 'Other'] as const).map((item) => (
            <TouchableOpacity key={item} activeOpacity={0.92} style={[styles.chip, label === item && styles.chipActive]} onPress={() => setLabel(item)}>
              <Text style={[styles.chipText, label === item && styles.chipTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Set as default address</Text>
          <Switch value={isDefault} onValueChange={setIsDefault} />
        </View>
        {error ? <FormHelperText text={error} tone="error" /> : null}
      </SectionCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: '#75858F',
  },
  searchWrap: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#F4F7F8',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#15232D',
    fontFamily: Fonts.regular,
  },
  searchButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  mapWrap: {
    marginTop: 12,
    height: 260,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#DDE8ED',
  },
  locateButton: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  mapLabel: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: '#41535F',
    fontFamily: Fonts.medium,
  },
  mapActions: {
    marginTop: 12,
    flexDirection: 'row',
  },
  secondaryAction: {
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D6E3E9',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  chips: {
    marginTop: 4,
    flexDirection: 'row',
    gap: 10,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F7F8',
  },
  chipActive: {
    backgroundColor: '#E7F7F4',
  },
  chipText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#75858F',
    fontFamily: Fonts.medium,
  },
  chipTextActive: {
    color: '#0E8E84',
  },
  switchRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontSize: 15,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.medium,
  },
});
