import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NearbyProductMap } from '../../src/components/delivery/NearbyProductMap';
import { SubpageHeader } from '../../src/components/shared/SubpageHeader';
import { useNearbyProducts } from '../../src/features/delivery/hooks/useNearbyProducts';
import { ProductMapItem } from '../../src/features/delivery/types';
import { Fonts } from '../../src/constants/typography';
import { formatETB } from '../../src/utils/formatETB';
import { useSingleStepBack } from '../../src/hooks/useSingleStepBack';

export default function NearbyMapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products, loading, error, refresh, userLocation } = useNearbyProducts();
  const [mode, setMode] = useState<'map' | 'list'>('map');

  useSingleStepBack(() => router.back());

  useFocusEffect(
    React.useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const region = useMemo(() => {
    if (!userLocation) return undefined;
    return {
      latitude: userLocation.lat,
      longitude: userLocation.lng,
      latitudeDelta: 0.18,
      longitudeDelta: 0.12,
    };
  }, [userLocation]);

  const openProduct = (product: ProductMapItem) => {
    router.push(`/(profile)/products/${product.id}`);
  };

  return (
    <View style={styles.screen}>
      <SubpageHeader title="Nearby products" subtitle="Live product pins based on each seller's saved pickup location." />
      <View style={styles.toggleWrap}>
        <TouchableOpacity style={[styles.toggle, mode === 'map' && styles.toggleActive]} onPress={() => setMode('map')}>
          <Text style={[styles.toggleText, mode === 'map' && styles.toggleTextActive]}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggle, mode === 'list' && styles.toggleActive]} onPress={() => setMode('list')}>
          <Text style={[styles.toggleText, mode === 'list' && styles.toggleTextActive]}>List</Text>
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.content}>
        {mode === 'map' ? (
          <NearbyProductMap products={products} loading={loading} region={region} onSelectProduct={openProduct} />
        ) : (
          <FlatList
            data={products}
            keyExtractor={(item) => item.id}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} colors={['#46D0BF']} tintColor="#46D0BF" />}
            contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => openProduct(item)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {item.subcity ? `${item.subcity}, ` : ''}{item.city ?? 'Addis Ababa'}{item.distanceKm != null ? ` · ${item.distanceKm.toFixed(1)} km away` : ''}
                  </Text>
                  {item.address ? (
                    <View style={styles.addressRow}>
                      <Ionicons name="location-outline" size={13} color="#5E7382" style={styles.addressPin} />
                      <Text style={styles.address} numberOfLines={2}>{item.address}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.price}>{formatETB(item.price)}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={!loading ? <Text style={styles.empty}>No nearby products available yet.</Text> : null}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F9FB' },
  toggleWrap: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 12,
    backgroundColor: '#EAF1F4',
    borderRadius: 999,
    padding: 4,
    flexDirection: 'row',
  },
  toggle: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  toggleActive: { backgroundColor: '#111C25' },
  toggleText: { fontSize: 15, color: '#4F6674', fontFamily: Fonts.bold },
  toggleTextActive: { color: '#FFFFFF' },
  error: {
    marginHorizontal: 20,
    marginBottom: 10,
    color: '#A43333',
    fontSize: 13,
    fontFamily: Fonts.medium,
  },
  content: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 26,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#FFFFFF'
  }
});
