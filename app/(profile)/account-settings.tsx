import React, { useMemo, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { Fonts } from '../../src/constants/typography';
import { useApp } from '../../src/context/AppContext';

const DEFAULT_REGION: Region = {
  latitude: 8.9806,
  longitude: 38.7578,
  latitudeDelta: 0.03,
  longitudeDelta: 0.03,
};

export default function AccountSettingsScreen() {
  const router = useRouter();
  const { user, updateProfile, showNotification } = useApp();
  const isShopOwner = user?.accountType === 'shop_owner';
  const existingShopParts = (user?.shopCity ?? 'Addis Ababa')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const initialShopCity = existingShopParts.length > 1 ? existingShopParts[existingShopParts.length - 1] : (user?.shopCity ?? 'Addis Ababa');
  const initialShopSubcity = user?.shopSubcity ?? (existingShopParts.length > 1 ? existingShopParts[0] : 'Bole');
  const [name, setName] = useState(user?.name ?? 'Alex Johnson');
  const [email, setEmail] = useState(user?.email ?? 'buyer@bazaar.com');
  const [phone, setPhone] = useState(user?.phone ?? '+251 91 123 4567');
  const [avatarUri, setAvatarUri] = useState<string | null>(user?.avatarUrl ?? null);
  const [shopName, setShopName] = useState(user?.shopName ?? `${(user?.name ?? 'Bazaar').split(' ')[0]}'s Shop`);
  const [shopPhone, setShopPhone] = useState(user?.shopPhone ?? user?.phone ?? '');
  const [shopRegionName, setShopRegionName] = useState(user?.shopRegion ?? 'Addis Ababa');
  const [shopCity, setShopCity] = useState(initialShopCity);
  const [shopSubcity, setShopSubcity] = useState(initialShopSubcity);
  const [shopArea, setShopArea] = useState(user?.shopArea ?? '');
  const [shopLandmark, setShopLandmark] = useState(user?.shopLandmark ?? '');
  const [shopStreet, setShopStreet] = useState(user?.shopStreet ?? '');
  const [shopPostalCode, setShopPostalCode] = useState(user?.shopPostalCode ?? '');
  const [mapSearch, setMapSearch] = useState('');
  const [mapRegion, setMapRegion] = useState<Region>({
    latitude: user?.shopLat ?? DEFAULT_REGION.latitude,
    longitude: user?.shopLng ?? DEFAULT_REGION.longitude,
    latitudeDelta: DEFAULT_REGION.latitudeDelta,
    longitudeDelta: DEFAULT_REGION.longitudeDelta,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const initials = useMemo(() => {
    const source = name.trim() || user?.name || 'Bazaar User';
    return source
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [name, user?.name]);

  const shopSummary = useMemo(
    () => [shopLandmark, shopSubcity, shopCity].filter(Boolean).join(', ') || shopCity || 'Addis Ababa',
    [shopCity, shopLandmark, shopSubcity],
  );

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow photo library access to choose a profile image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUri(result.assets[0].uri);
      setSaved(false);
    }
  };

  const syncLocationDetails = async (latitude: number, longitude: number) => {
    try {
      const details = await Location.reverseGeocodeAsync({ latitude, longitude });
      const item = details[0];
      setShopCity((prev) => item?.city || item?.region || prev || 'Addis Ababa');
      setShopRegionName((prev) => item?.region || prev || 'Addis Ababa');
      setShopSubcity(item?.district || item?.subregion || 'Bole');
      if (item?.district) setShopArea(item.district);
    } catch {
      // Keep manually entered values when reverse geocoding fails.
    }
  };

  const searchShopPlace = async () => {
    const query = mapSearch.trim();
    if (!query) return;
    try {
      const results = await Location.geocodeAsync(query);
      if (!results.length) {
        setError('Shop location not found. Try Bole, Piassa, Megenagna, or a known landmark.');
        return;
      }
      const first = results[0];
      setMapRegion({
        latitude: first.latitude,
        longitude: first.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
      await syncLocationDetails(first.latitude, first.longitude);
      setError('');
      setSaved(false);
    } catch {
      setError('Could not search that place right now.');
    }
  };

  const useCurrentLocation = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setError('Location permission is needed to save your shop pin.');
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      setMapRegion({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
      await syncLocationDetails(current.coords.latitude, current.coords.longitude);
      setError('');
      setSaved(false);
    } catch {
      setError('Could not read your current location.');
    }
  };

  const openGoogleMaps = async () => {
    const query = shopSummary || `${mapRegion.latitude},${mapRegion.longitude}`;
    await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`);
  };

  const handleSave = async () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Name, email, and phone are required.');
      return;
    }
    if (isShopOwner && (!shopName.trim() || !shopCity.trim() || !shopSubcity.trim())) {
      setError('Shop name, city, and subcity are required.');
      return;
    }

    setError('');
    setSaving(true);
    const res = await updateProfile({
      name,
      email,
      phone,
      avatarUri,
      ...(isShopOwner ? {
        shopName,
        shopPhone,
        shopRegion: shopRegionName,
        shopCity,
        shopSubcity,
        shopArea,
        shopLandmark,
        shopStreet,
        shopPostalCode,
        shopLat: mapRegion.latitude,
        shopLng: mapRegion.longitude,
      } : {}),
    });
    setSaving(false);

    if (!res.success) {
      showNotification(res.message, 'error');
      return;
    }

    setSaved(true);
    showNotification(isShopOwner ? 'Account and shop location updated successfully.' : 'Account updated successfully.', 'success');
  };

  return (
    <FormScreenLayout
      title="Account Settings"
      subtitle={<Text style={{ color: '#75858F' }}>Update your core account details, permanent shop area, and map pin used across listings and seller profile pages.</Text>}
      footer={<PrimaryButton label={saving ? 'Saving...' : saved ? 'Saved' : 'Save changes'} onPress={handleSave} disabled={saving} />}
    >
      <SectionCard title="Profile info">
        <View style={styles.avatarRow}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} contentFit="cover" />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>
          )}
          <View style={styles.avatarMeta}>
            <Text style={styles.avatarTitle}>Profile image</Text>
            <Text style={styles.avatarCopy}>Choose the photo shown on your public profile, messages, and order activity.</Text>
            <TouchableOpacity activeOpacity={0.9} style={styles.avatarButton} onPress={handlePickAvatar}>
              <Text style={styles.avatarButtonText}>{avatarUri ? 'Change image' : 'Upload image'}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <InputField label="Full name" value={name} onChangeText={(value) => { setName(value); setSaved(false); }} placeholder="Abel Tesfaye" />
        <InputField label="Email address" value={email} onChangeText={(value) => { setEmail(value); setSaved(false); }} placeholder="you@example.com" keyboardType="email-address" />
        <InputField label="Phone number" value={phone} onChangeText={(value) => { setPhone(value); setSaved(false); }} placeholder="+251 91 123 4567" keyboardType="phone-pad" helperText="This number can also be used for verification and delivery coordination." />
      </SectionCard>

      {isShopOwner ? (
        <SectionCard title="Seller shop location">
          <InputField label="Shop name" value={shopName} onChangeText={(value) => { setShopName(value); setSaved(false); }} placeholder="Abel's Tech Corner" />
          <InputField label="Shop phone (optional)" value={shopPhone} onChangeText={(value) => { setShopPhone(value); setSaved(false); }} placeholder="+251 91 222 3344" keyboardType="phone-pad" />
          <InputField label="Region" value={shopRegionName} onChangeText={(value) => { setShopRegionName(value); setSaved(false); }} placeholder="Addis Ababa" />
          <InputField label="City" value={shopCity} onChangeText={(value) => { setShopCity(value); setSaved(false); }} placeholder="Addis Ababa" />
          <InputField label="Subcity" value={shopSubcity} onChangeText={(value) => { setShopSubcity(value); setSaved(false); }} placeholder="Bole" />
          <InputField label="Area / neighborhood" value={shopArea} onChangeText={(value) => { setShopArea(value); setSaved(false); }} placeholder="Atlas" />
          <InputField label="Landmark" value={shopLandmark} onChangeText={(value) => { setShopLandmark(value); setSaved(false); }} placeholder="Near Edna Mall" helperText="Use well-known Ethiopian landmarks so buyers can find your shop or meetup area." />
          <InputField label="Street / building (optional)" value={shopStreet} onChangeText={(value) => { setShopStreet(value); setSaved(false); }} placeholder="Building 14, 2nd floor" />
          <InputField label="Postal code (optional)" value={shopPostalCode} onChangeText={(value) => { setShopPostalCode(value); setSaved(false); }} placeholder="1000" />

          <View style={styles.searchWrap}>
            <TextInput
              value={mapSearch}
              onChangeText={setMapSearch}
              placeholder="Search Bole, Piassa, Megenagna..."
              placeholderTextColor="#92A0AA"
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => void searchShopPlace()}
            />
            <TouchableOpacity style={styles.searchButton} activeOpacity={0.9} onPress={() => void searchShopPlace()}>
              <Ionicons name="search-outline" size={18} color="#10202B" />
            </TouchableOpacity>
          </View>

          <View style={styles.mapWrap}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={StyleSheet.absoluteFillObject}
              region={mapRegion}
              onPress={(event) => {
                const { latitude, longitude } = event.nativeEvent.coordinate;
                setMapRegion((prev) => ({ ...prev, latitude, longitude }));
                void syncLocationDetails(latitude, longitude);
                setSaved(false);
              }}
              showsUserLocation
              showsCompass
              loadingEnabled
            >
              <Marker
                coordinate={{ latitude: mapRegion.latitude, longitude: mapRegion.longitude }}
                draggable
                onDragEnd={(event) => {
                  const { latitude, longitude } = event.nativeEvent.coordinate;
                  setMapRegion((prev) => ({ ...prev, latitude, longitude }));
                  void syncLocationDetails(latitude, longitude);
                  setSaved(false);
                }}
              />
            </MapView>
            <TouchableOpacity style={styles.locateButton} onPress={() => void useCurrentLocation()} activeOpacity={0.9}>
              <Ionicons name="locate" size={22} color="#0E8E84" />
            </TouchableOpacity>
          </View>

          <Text style={styles.mapLabel}>Public shop area: {shopSummary}</Text>
          <View style={styles.mapActions}>
            <TouchableOpacity style={styles.secondaryAction} activeOpacity={0.9} onPress={() => void openGoogleMaps()}>
              <Text style={styles.secondaryActionText}>Check in Google Maps</Text>
            </TouchableOpacity>
          </View>
          <FormHelperText text="This permanent shop pin helps buyers find your shop area and lets you reuse the same base location across listings." tone="muted" />
          {error ? <FormHelperText text={error} tone="error" /> : null}
          {saved ? <FormHelperText text="Your account and seller location were updated successfully." tone="success" /> : null}
        </SectionCard>
      ) : (
        <SectionCard title="Seller shop location">
          <View style={styles.personalNotice}>
            <Text style={styles.personalNoticeTitle}>Personal account</Text>
            <Text style={styles.personalNoticeCopy}>
              Shop location settings are hidden for normal personal users. Switch to shop owner if you want a dedicated shop name, public shop area, and permanent shop pin.
            </Text>
            <TouchableOpacity activeOpacity={0.92} style={styles.personalNoticeButton} onPress={() => router.push('/(profile)/settings-account-type')}>
              <Text style={styles.personalNoticeButtonText}>Switch account type</Text>
            </TouchableOpacity>
          </View>
        </SectionCard>
      )}
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
  },
  avatarImage: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#EAF1F4',
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DFF5F1',
  },
  avatarInitials: {
    fontSize: 24,
    lineHeight: 28,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  avatarMeta: {
    flex: 1,
  },
  personalNotice: {
    gap: 10,
  },
  personalNoticeTitle: {
    fontSize: 16,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  personalNoticeCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: '#667782',
    fontFamily: Fonts.regular,
  },
  personalNoticeButton: {
    alignSelf: 'flex-start',
    marginTop: 4,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0E8E84',
  },
  personalNoticeButtonText: {
    fontSize: 13,
    lineHeight: 16,
    color: '#FFFFFF',
    fontFamily: Fonts.medium,
  },
  avatarTitle: {
    fontSize: 15,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  avatarCopy: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#75858F',
    fontFamily: Fonts.regular,
  },
  avatarButton: {
    alignSelf: 'flex-start',
    minHeight: 36,
    marginTop: 10,
    borderRadius: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7F4',
  },
  avatarButtonText: {
    fontSize: 13,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  searchWrap: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#F4F7F8',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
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
    marginBottom: 6,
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
});
