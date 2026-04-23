import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Location from 'expo-location';
import { deliveryApi } from '../services/deliveryApi';
import { ProductMapItem } from '../types';

type UseNearbyProductsResult = {
  products: ProductMapItem[];
  loading: boolean;
  error: string | null;
  userLocation: { lat: number; lng: number } | null;
  refresh: () => Promise<void>;
};

export function useNearbyProducts(autoLoad = true): UseNearbyProductsResult {
  const [products, setProducts] = useState<ProductMapItem[]>([]);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error('Location permission is required to show nearby items.');
      }
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nextLocation = {
        lat: current.coords.latitude,
        lng: current.coords.longitude,
      };
      setUserLocation(nextLocation);
      const nearby = await deliveryApi.getNearbyProducts(nextLocation.lat, nextLocation.lng);
      setProducts(nearby);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load nearby products.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!autoLoad) return;
    refresh();
  }, [autoLoad, refresh]);

  return useMemo(
    () => ({
      products,
      loading,
      error,
      userLocation,
      refresh,
    }),
    [products, loading, error, userLocation, refresh]
  );
}
