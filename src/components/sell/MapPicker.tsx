import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import type { SellLocation } from '../../features/sell/types';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

type GooglePlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle?: string;
};

function readAddressComponent(
  components: Array<{ long_name: string; short_name: string; types: string[] }>,
  type: string,
) {
  return components.find((component) => component.types.includes(type))?.long_name;
}

export function MapPicker({
  region,
  location,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onRegionChangeComplete,
  onUseCurrentLocation,
  onMapPress,
  onPlaceSelect,
  productTitle,
  productDescription,
  productPriceEtb,
}: {
  region: Region;
  location: SellLocation | null;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onRegionChangeComplete: (region: Region) => void;
  onUseCurrentLocation: () => void;
  onMapPress: (region: Region) => void;
  onPlaceSelect: (location: SellLocation, region: Region) => void;
  productTitle?: string;
  productDescription?: string;
  productPriceEtb?: string;
}) {
  const [suggestions, setSuggestions] = useState<GooglePlaceSuggestion[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const markerCoordinate = useMemo(
    () => ({
      latitude: location?.latitude ?? region.latitude,
      longitude: location?.longitude ?? region.longitude,
    }),
    [location, region.latitude, region.longitude],
  );

  const previewTitle = productTitle?.trim() || 'Your listing preview';
  const previewDescription = productDescription?.trim() || 'Add a short description so buyers understand what they will collect from this pickup point.';
  const previewPrice = productPriceEtb?.trim() ? `ETB ${Number(productPriceEtb || 0).toLocaleString()}` : 'Set your ETB price';
  const previewArea = location ? `${location.subcity}, ${location.city}` : 'Choose a point on the map';

  useEffect(() => {
    const query = searchValue.trim();
    if (!GOOGLE_MAPS_API_KEY || query.length < 2) {
      setSuggestions([]);
      setSearchingPlaces(false);
      return;
    }

    let active = true;
    setSearchingPlaces(true);

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&components=country:et&language=en&key=${GOOGLE_MAPS_API_KEY}`,
        );
        const payload = await response.json();
        if (!active) return;
        const nextSuggestions: GooglePlaceSuggestion[] = Array.isArray(payload?.predictions)
          ? payload.predictions.slice(0, 5).map((prediction: any) => ({
            placeId: prediction.place_id,
            title: prediction.structured_formatting?.main_text ?? prediction.description,
            subtitle: prediction.structured_formatting?.secondary_text ?? undefined,
          }))
          : [];
        setSuggestions(nextSuggestions);
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setSearchingPlaces(false);
      }
    }, 260);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchValue]);

  const handleSuggestionPress = async (suggestion: GooglePlaceSuggestion) => {
    if (!GOOGLE_MAPS_API_KEY) return;
    setSearchingPlaces(true);
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(suggestion.placeId)}&fields=geometry,name,formatted_address,address_component&language=en&key=${GOOGLE_MAPS_API_KEY}`,
      );
      const payload = await response.json();
      const result = payload?.result;
      const coords = result?.geometry?.location;
      if (!coords) return;

      const components = Array.isArray(result.address_components) ? result.address_components : [];
      const city = readAddressComponent(components, 'locality')
        ?? readAddressComponent(components, 'administrative_area_level_1')
        ?? 'Addis Ababa';
      const subcity = readAddressComponent(components, 'sublocality')
        ?? readAddressComponent(components, 'sublocality_level_1')
        ?? readAddressComponent(components, 'neighborhood')
        ?? city;

      const nextLocation: SellLocation = {
        latitude: Number(coords.lat),
        longitude: Number(coords.lng),
        address: result.formatted_address ?? suggestion.title,
        city,
        subcity,
      };
      const nextRegion: Region = {
        latitude: nextLocation.latitude,
        longitude: nextLocation.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };
      onSearchChange(result.formatted_address ?? suggestion.title);
      setSuggestions([]);
      onPlaceSelect(nextLocation, nextRegion);
    } finally {
      setSearchingPlaces(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={20} color="#7F96A4" />
        <TextInput
          value={searchValue}
          onChangeText={onSearchChange}
          placeholder="Search Bole, Piassa, Megenagna..."
          placeholderTextColor="#A5B4BD"
          style={styles.searchInput}
          returnKeyType="search"
          onSubmitEditing={onSearchSubmit}
        />
        <TouchableOpacity onPress={onSearchSubmit} style={styles.arrowButton} activeOpacity={0.88}>
          <Ionicons name="arrow-forward" size={22} color="#6F838E" />
        </TouchableOpacity>
      </View>

      {suggestions.length > 0 ? (
        <View style={styles.suggestionsCard}>
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled style={styles.suggestionsScroll}>
            {suggestions.map((suggestion) => (
              <TouchableOpacity key={suggestion.placeId} style={styles.suggestionRow} activeOpacity={0.88} onPress={() => void handleSuggestionPress(suggestion)}>
                <Ionicons name="location-outline" size={18} color="#0E8E84" />
                <View style={styles.suggestionCopy}>
                  <Text style={styles.suggestionTitle} numberOfLines={1}>{suggestion.title}</Text>
                  {suggestion.subtitle ? <Text style={styles.suggestionSubtitle} numberOfLines={1}>{suggestion.subtitle}</Text> : null}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {searchingPlaces ? (
        <Text style={styles.searchingText}>Searching Google places...</Text>
      ) : null}

      <View style={styles.mapWrap}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFillObject}
          region={region}
          onRegionChangeComplete={onRegionChangeComplete}
          onPress={(event) => {
            const { latitude, longitude } = event.nativeEvent.coordinate;
            onMapPress({
              latitude,
              longitude,
              latitudeDelta: region.latitudeDelta,
              longitudeDelta: region.longitudeDelta,
            });
          }}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass
          loadingEnabled
          toolbarEnabled={false}
        >
          <Marker
            coordinate={markerCoordinate}
            draggable
            onDragEnd={(event) => {
              const { latitude, longitude } = event.nativeEvent.coordinate;
              onMapPress({
                latitude,
                longitude,
                latitudeDelta: region.latitudeDelta,
                longitudeDelta: region.longitudeDelta,
              });
            }}
          >
            <View style={styles.productMarker}>
              <Ionicons name="pricetag-outline" size={16} color="#FFFFFF" />
            </View>
          </Marker>
        </MapView>

        <TouchableOpacity style={styles.locationButton} onPress={onUseCurrentLocation} activeOpacity={0.88}>
          <Ionicons name="locate" size={22} color="#0E8E84" />
        </TouchableOpacity>
      </View>

      <View style={styles.metaCard}>
        <View style={styles.metaTopRow}>
          <View>
            <Text style={styles.metaTitle}>Saved pickup area</Text>
            <Text style={styles.metaAddress}>{location?.address || 'Choose a point on the map'}</Text>
            <Text style={styles.metaSubcity}>
              {location ? `${location.subcity}, ${location.city}` : 'Addis Ababa, Ethiopia'}
            </Text>
          </View>
          <View style={styles.locationBadge}>
            <Ionicons name="location-outline" size={14} color="#0E8E84" />
            <Text style={styles.locationBadgeText}>Live pin</Text>
          </View>
        </View>
      </View>

      <View style={styles.previewCard}>
        <View style={styles.previewTopRow}>
          <View style={styles.previewBadge}>
            <Ionicons name="cube-outline" size={15} color="#0F3440" />
            <Text style={styles.previewBadgeText}>Listing preview</Text>
          </View>
          <Text style={styles.previewArea}>{previewArea}</Text>
        </View>
        <Text style={styles.previewTitle} numberOfLines={1}>{previewTitle}</Text>
        <Text style={styles.previewDescription} numberOfLines={2}>{previewDescription}</Text>
        <Text style={styles.previewPrice}>{previewPrice}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  searchWrap: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAEE',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#31414D',
    fontFamily: Fonts.regular,
    paddingVertical: 0,
  },
  arrowButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7F9',
  },
  suggestionsCard: {
    marginTop: -4,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAEE',
    overflow: 'hidden',
  },
  suggestionsScroll: {
    maxHeight: 220,
  },
  suggestionRow: {
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF3F6',
  },
  suggestionCopy: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 14,
    lineHeight: 18,
    color: '#1B2933',
    fontFamily: Fonts.bold,
  },
  suggestionSubtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: '#71808A',
    fontFamily: Fonts.regular,
  },
  searchingText: {
    marginTop: -4,
    fontSize: 12,
    color: '#71808A',
    fontFamily: Fonts.regular,
  },
  mapWrap: {
    height: 390,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#DCE9EF',
    borderWidth: 1,
    borderColor: '#E3EAEE',
  },
  locationButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#102A43',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  productMarker: {
    minWidth: 36,
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 10,
    backgroundColor: '#0E8E84',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#102A43',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  metaCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E9EFF3',
  },
  metaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaTitle: {
    fontSize: 12,
    color: '#60727E',
    fontFamily: Fonts.bold,
    textTransform: 'uppercase',
  },
  metaAddress: {
    marginTop: 6,
    fontSize: 15,
    color: '#1B2933',
    fontFamily: Fonts.bold,
  },
  metaSubcity: {
    marginTop: 4,
    fontSize: 13,
    color: '#70808A',
    fontFamily: Fonts.regular,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EAF8F6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  locationBadgeText: {
    fontSize: 12,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  previewCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E9EFF3',
    shadowColor: '#102A43',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8FBF7',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
  },
  previewBadgeText: {
    fontSize: 13,
    color: '#0F3440',
    fontFamily: Fonts.medium,
  },
  previewArea: {
    fontSize: 13,
    color: '#5F727E',
    fontFamily: Fonts.medium,
  },
  previewTitle: {
    marginTop: 10,
    fontSize: 16,
    color: '#1B2933',
    fontFamily: Fonts.bold,
  },
  previewDescription: {
    marginTop: 4,
    fontSize: 13,
    color: '#6D7F89',
    fontFamily: Fonts.regular,
    lineHeight: 18,
  },
  previewPrice: {
    marginTop: 10,
    fontSize: 15,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
});
