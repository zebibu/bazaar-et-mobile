import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import { ProductMapItem } from '../../features/delivery/types';
import { formatETB } from '../../utils/formatETB';

type Props = {
  products: ProductMapItem[];
  loading?: boolean;
  region?: Region;
  onSelectProduct?: (product: ProductMapItem) => void;
};

export function NearbyProductMap({ products, loading, region, onSelectProduct }: Props) {
  const mapRef = useRef<MapView | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const visibleCoordinates = useMemo(
    () => products
      .filter((item) => item.pickupLat != null && item.pickupLng != null)
      .map((item) => ({ latitude: item.pickupLat as number, longitude: item.pickupLng as number })),
    [products],
  );
  const mappedProducts = useMemo(
    () => products.filter((item) => item.pickupLat != null && item.pickupLng != null),
    [products],
  );
  const selectedProduct = useMemo(
    () => mappedProducts.find((item) => item.id === selectedProductId) ?? mappedProducts[0] ?? null,
    [mappedProducts, selectedProductId],
  );

  useEffect(() => {
    if (!mapRef.current || !visibleCoordinates.length) return;
    const coordinates = region
      ? [...visibleCoordinates, { latitude: region.latitude, longitude: region.longitude }]
      : visibleCoordinates;
    mapRef.current.fitToCoordinates(coordinates, {
      edgePadding: { top: 80, right: 50, bottom: 90, left: 50 },
      animated: true,
    });
  }, [region, visibleCoordinates]);

  if (loading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color="#46D0BF" />
      </View>
    );
  }

  if (!region) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.emptyText}>Enable location to see nearby products on the map.</Text>
      </View>
    );
  }

  return (
    <View style={styles.mapSurface}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={region}
        loadingEnabled
        showsCompass
        showsUserLocation
        showsMyLocationButton
        toolbarEnabled={false}
      >
        {mappedProducts.map((item) => {
          const selected = item.id === selectedProduct?.id;
          return (
            <Marker
              key={item.id}
              coordinate={{ latitude: item.pickupLat as number, longitude: item.pickupLng as number }}
              onPress={() => setSelectedProductId(item.id)}
            >
              <View style={[styles.pinMarker, selected && styles.pinMarkerActive]}>
                <Ionicons name="location" size={18} color={selected ? '#FFFFFF' : '#0E8E84'} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {selectedProduct ? (
        <View style={styles.previewWrap}>
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle} numberOfLines={1}>{selectedProduct.title}</Text>
            <Text style={styles.previewMeta} numberOfLines={1}>
              {selectedProduct.subcity ? `${selectedProduct.subcity}, ` : ''}{selectedProduct.city ?? 'Addis Ababa'}
            </Text>
            <Text style={styles.previewAddress} numberOfLines={2}>
              {selectedProduct.address ?? 'Seller pickup area'}
            </Text>
            <View style={styles.previewFooter}>
              <Text style={styles.previewPrice}>{formatETB(selectedProduct.price)}</Text>
              <TouchableOpacity style={styles.previewButton} activeOpacity={0.9} onPress={() => onSelectProduct?.(selectedProduct)}>
                <Text style={styles.previewButtonText}>Open product</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: '100%',
  },
  mapSurface: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7F9',
    borderRadius: 24,
  },
  emptyText: {
    maxWidth: 220,
    fontSize: 14,
    lineHeight: 20,
    color: '#5F7483',
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  pinMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 2,
    borderColor: '#D7E5EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#102A43',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  pinMarkerActive: {
    backgroundColor: '#0E8E84',
    borderColor: '#FFFFFF',
  },
  previewWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#102A43',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  previewTitle: {
    fontSize: 15,
    lineHeight: 20,
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
  previewMeta: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 16,
    color: '#4F6674',
    fontFamily: Fonts.bold,
  },
  previewAddress: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: '#6E8797',
    fontFamily: Fonts.regular,
  },
  previewFooter: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  previewPrice: {
    fontSize: 14,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  previewButton: {
    minHeight: 38,
    borderRadius: 999,
    paddingHorizontal: 16,
    backgroundColor: '#111C25',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewButtonText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
});
