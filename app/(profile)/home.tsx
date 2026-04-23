import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../src/constants/colors';
import { Images } from '../../src/constants/images';
import { ProductCard } from '../../src/components/shared/ProductCard';
import { useApp } from '../../src/context/AppContext';
import { useLang } from '../../src/context/LanguageContext';
import { useNearbyProducts } from '../../src/features/delivery/hooks/useNearbyProducts';
import { formatETB } from '../../src/utils/formatETB';
import { preferenceStore } from '../../src/utils/storage';
import { categoriesApi, productsApi, type CategoryItem, type ProductListItem } from '../../src/services/api';

const TRENDING_SEARCHES = [
  'iPhone 14 Pro',
  'Sofa',
  'PS5',
  'MacBook',
  'Office chair',
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const { t } = useLang();

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { products: nearbyProducts, error: nearbyError, userLocation, refresh: refreshNearby } = useNearbyProducts();

  const load = useCallback(async () => {
    const response = await productsApi.list({ limit: 24, status: 'ACTIVE' });
    if (response.success && Array.isArray(response.data)) {
      setProducts(response.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    categoriesApi.list().then((response) => {
      if (response.success && Array.isArray(response.data)) {
        setCategories(response.data.slice(0, 8));
      }
    });
    preferenceStore.getRecentSearches().then(setRecentSearches);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void load();
      void refreshNearby();
    }, [load, refreshNearby]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([load(), refreshNearby()]);
    setRefreshing(false);
  }, [load, refreshNearby]);

  const greetingName = useMemo(() => {
    if (!user?.name) return 'Bazaar';
    return user.name.split(' ')[0];
  }, [user?.name]);

  const sortedProducts = useMemo(() => {
    if (!nearbyProducts.length) return products;
    const distanceById = new Map(nearbyProducts.map((item) => [item.id, item.distanceKm ?? Number.MAX_SAFE_INTEGER]));
    return [...products].sort((a, b) => {
      const aDistance = distanceById.get(a.id) ?? Number.MAX_SAFE_INTEGER;
      const bDistance = distanceById.get(b.id) ?? Number.MAX_SAFE_INTEGER;
      return aDistance - bDistance;
    });
  }, [nearbyProducts, products]);

  const nearbyIds = useMemo(() => new Set(nearbyProducts.map((item) => item.id)), [nearbyProducts]);
  const nearbyMetaById = useMemo(
    () => new Map(nearbyProducts.map((item) => [item.id, item])),
    [nearbyProducts],
  );
  const selectedCategoryName = useMemo(
    () => categories.find((item) => item.id === selectedCategoryId)?.name,
    [categories, selectedCategoryId],
  );

  const categoryFilteredProducts = useMemo(() => {
    if (selectedCategoryId === 'all') return sortedProducts;
    return sortedProducts.filter((item) => item.category.id === selectedCategoryId);
  }, [selectedCategoryId, sortedProducts]);

  const searchFilteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return categoryFilteredProducts;
    return categoryFilteredProducts.filter((item) => {
      const haystack = [
        item.title,
        item.city,
        item.pickupSubcity,
        item.pickupAddress,
        item.category.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [categoryFilteredProducts, query]);

  const nearbyItems = useMemo(
    () => searchFilteredProducts.filter((item) => nearbyIds.has(item.id)).slice(0, 4),
    [searchFilteredProducts, nearbyIds],
  );
  const featuredItems = searchFilteredProducts.slice(0, 6);
  const recommendedItems = searchFilteredProducts.slice(6, 12);
  const recentlyPosted = [...searchFilteredProducts]
    .sort((a, b) => +new Date(b.createdAt ?? 0) - +new Date(a.createdAt ?? 0))
    .slice(0, 4);

  const saveRecentSearch = useCallback(async (nextQuery: string) => {
    const normalized = nextQuery.trim();
    if (!normalized) return;
    const nextEntries = [normalized, ...recentSearches.filter((item) => item.toLowerCase() !== normalized.toLowerCase())].slice(0, 6);
    setRecentSearches(nextEntries);
    await preferenceStore.saveRecentSearches(nextEntries);
  }, [recentSearches]);

  const applySearch = useCallback(async (nextQuery?: string) => {
    const finalQuery = (nextQuery ?? query).trim();
    if (finalQuery) {
      await saveRecentSearch(finalQuery);
    }
    setQuery(finalQuery);
  }, [query, saveRecentSearch]);

  const locationLabel = userLocation ? 'Around Addis Ababa' : 'Addis Ababa picks';

  const openAllResults = useCallback(() => {
    if (selectedCategoryId !== 'all' && selectedCategoryName) {
      router.push({
        pathname: '/(profile)/products/index',
        params: { category: selectedCategoryId, categoryName: selectedCategoryName },
      });
      return;
    }
    router.push('/(profile)/products/index');
  }, [router, selectedCategoryId, selectedCategoryName]);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={{ height: insets.top, backgroundColor: '#FFFFFF' }} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Bazaar.ET</Text>
            <Text style={styles.locationCopy}>{locationLabel}</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.iconButton}
            onPress={() => router.push({ pathname: '/(profile)/search', params: { tab: 'notifications' } })}
          >
            <Ionicons name="notifications-outline" size={20} color="#13202A" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchSection}>
          <Text style={styles.heroTitle}>{t.hello}, {greetingName}</Text>
          <Text style={styles.heroText}>
            {userLocation
              ? `Search nearby listings around you${nearbyError ? ` · ${nearbyError}` : ''}`
              : 'Search, browse, and discover trusted second-hand deals across Ethiopia.'}
          </Text>

          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color="#7E91A0" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search phones, furniture, cars..."
              placeholderTextColor="#9AACB6"
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => void applySearch()}
            />
          </View>

          {recentSearches.length > 0 ? (
            <View style={styles.chipBlock}>
              <Text style={styles.chipLabel}>Recent searches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {recentSearches.map((entry) => (
                  <TouchableOpacity key={entry} style={styles.searchChip} activeOpacity={0.9} onPress={() => void applySearch(entry)}>
                    <Ionicons name="time-outline" size={14} color="#51626F" />
                    <Text style={styles.searchChipText}>{entry}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.chipBlock}>
            <Text style={styles.chipLabel}>Trending in Addis</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {TRENDING_SEARCHES.map((entry) => (
                <TouchableOpacity key={entry} style={styles.trendChip} activeOpacity={0.9} onPress={() => void applySearch(entry)}>
                  <Ionicons name="trending-up-outline" size={14} color="#0E8E84" />
                  <Text style={styles.trendChipText}>{entry}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            {selectedCategoryId !== 'all' ? (
              <TouchableOpacity activeOpacity={0.9} onPress={() => setSelectedCategoryId('all')}>
                <Text style={styles.sectionLink}>Clear</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity activeOpacity={0.9} onPress={openAllResults}>
                <Text style={styles.sectionLink}>{t.seeAll}</Text>
              </TouchableOpacity>
            )}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            <TouchableOpacity
              activeOpacity={0.9}
              style={[styles.categoryChip, selectedCategoryId === 'all' && styles.categoryChipActive]}
              onPress={() => setSelectedCategoryId('all')}
            >
              <Ionicons name="apps-outline" size={16} color={selectedCategoryId === 'all' ? '#FFFFFF' : '#0E8E84'} />
              <Text style={[styles.categoryChipText, selectedCategoryId === 'all' && styles.categoryChipTextActive]}>All</Text>
            </TouchableOpacity>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                activeOpacity={0.9}
                style={[styles.categoryChip, selectedCategoryId === category.id && styles.categoryChipActive]}
                onPress={() => setSelectedCategoryId(category.id)}
              >
                <Ionicons name="grid-outline" size={16} color={selectedCategoryId === category.id ? '#FFFFFF' : '#0E8E84'} />
                <Text style={[styles.categoryChipText, selectedCategoryId === category.id && styles.categoryChipTextActive]}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {query.trim()
                ? `Results for "${query.trim()}"`
                : selectedCategoryName ? `${selectedCategoryName} picks` : 'Featured items'}
            </Text>
            <TouchableOpacity activeOpacity={0.9} onPress={openAllResults}>
              <Text style={styles.sectionLink}>See more</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.feedGrid}>
            {featuredItems.map((product) => <ProductCard key={product.id} product={product} />)}
            {!loading && featuredItems.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>{query.trim() ? 'No matching products found' : 'No products in this category yet'}</Text>
                <Text style={styles.emptyText}>
                  {query.trim() ? 'Try another product name, city, or pickup area.' : 'Try another category or reset to All.'}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby items</Text>
            <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/(profile)/nearby-map')}>
              <Text style={styles.sectionLink}>Map view</Text>
            </TouchableOpacity>
          </View>
          {nearbyItems.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.nearbyRow}>
                {nearbyItems.map((product) => {
                  const nearbyMeta = nearbyMetaById.get(product.id);
                  const primaryLocation = product.pickupSubcity
                    ? `${product.pickupSubcity}, ${product.city ?? 'Addis Ababa'}`
                    : product.pickupAddress ?? (product.city ?? 'Addis Ababa');
                  const addressLine = nearbyMeta?.address ?? product.pickupAddress ?? 'Seller pickup area';
                  const distanceLine = nearbyMeta?.distanceKm != null ? `${nearbyMeta.distanceKm.toFixed(1)} km away` : null;
                  const nearbyImageUrl =
                    product.images?.find((item) => item.isThumbnail)?.url
                    ?? product.images?.[0]?.url
                    ?? product.imageUrl
                    ?? Images.categories.default;

                  return (
                    <TouchableOpacity
                      key={product.id}
                      activeOpacity={0.92}
                      style={styles.nearbyCard}
                      onPress={() => router.push(`/(profile)/products/${product.id}` as any)}
                    >
                      <Image
                        source={{ uri: nearbyImageUrl }}
                        style={styles.nearbyImage}
                        contentFit="cover"
                      />
                      <View style={styles.nearbyMeta}>
                        <Text style={styles.nearbyPrice}>{formatETB(product.price)}</Text>
                        <Text style={styles.nearbyTitle} numberOfLines={1}>{product.title}</Text>
                        <View style={styles.nearbyLocationRow}>
                          <Ionicons name="location-outline" size={13} color="#4F6674" />
                          <Text style={styles.nearbyLocation} numberOfLines={1}>{primaryLocation}</Text>
                        </View>
                        <Text style={styles.nearbyAddress} numberOfLines={1}>{addressLine}</Text>
                        {distanceLine ? <Text style={styles.nearbyDistance}>{distanceLine}</Text> : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Nearby picks will appear here</Text>
              <Text style={styles.emptyText}>Turn on location and browse more active listings.</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recently posted</Text>
            <TouchableOpacity activeOpacity={0.9} onPress={openAllResults}>
              <Text style={styles.sectionLink}>Newest</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.feedGrid}>
            {recentlyPosted.map((product) => <ProductCard key={product.id} product={product} />)}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended for you</Text>
          </View>
          <View style={styles.feedGrid}>
            {recommendedItems.map((product) => <ProductCard key={product.id} product={product} />)}
            {!loading && recommendedItems.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>{t.noProductsYet}</Text>
                <Text style={styles.emptyText}>{t.newListingsWillAppear}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 10,
  },
  header: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    fontSize: 24,
    fontWeight: '900',
    color: '#10202B',
  },
  locationCopy: {
    marginTop: 3,
    fontSize: 13,
    color: '#6D7F8A',
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F8FA',
  },
  searchSection: {
    marginHorizontal: 16,
    paddingBottom: 4,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#10202B',
  },
  heroText: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#6D7F8A',
  },
  searchBar: {
    marginTop: 14,
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: '#F6F8FA',
    borderWidth: 1,
    borderColor: '#E3EAEE',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#22313F',
  },
  filterButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5EBEF',
  },
  chipBlock: {
    marginTop: 14,
  },
  chipLabel: {
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '700',
    color: '#5E7382',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chipRow: {
    gap: 10,
    paddingRight: 4,
  },
  searchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: '#F6F8FA',
    borderWidth: 1,
    borderColor: '#E4EBEF',
  },
  searchChipText: {
    fontSize: 13,
    color: '#425561',
    fontWeight: '600',
  },
  trendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: '#F0FBF8',
    borderWidth: 1,
    borderColor: '#CBEAE3',
  },
  trendChipText: {
    fontSize: 13,
    color: '#0E8E84',
    fontWeight: '700',
  },
  section: {
    paddingTop: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#16222D',
    fontWeight: '900',
  },
  sectionLink: {
    fontSize: 13,
    color: '#0E8E84',
    fontWeight: '700',
  },
  categoryRow: {
    gap: 10,
    paddingHorizontal: 18,
    paddingRight: 24,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAEE',
  },
  categoryChipActive: {
    backgroundColor: '#10202B',
    borderColor: '#10202B',
  },
  categoryChipText: {
    fontSize: 13,
    color: '#16303D',
    fontWeight: '700',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  feedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  nearbyRow: {
    gap: 12,
    paddingHorizontal: 18,
    paddingRight: 24,
  },
  nearbyCard: {
    width: 214,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8EEF2',
  },
  nearbyImage: {
    width: '100%',
    height: 138,
    backgroundColor: '#EEF3F5',
  },
  nearbyMeta: {
    padding: 12,
  },
  nearbyPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#10202B',
  },
  nearbyTitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#22313F',
    fontWeight: '700',
  },
  nearbyLocation: {
    fontSize: 12,
    color: '#4F6674',
    fontWeight: '700',
    flex: 1,
  },
  nearbyLocationRow: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  nearbyAddress: {
    marginTop: 4,
    fontSize: 12,
    color: '#7C8B95',
  },
  nearbyDistance: {
    marginTop: 4,
    fontSize: 11,
    color: '#0E8E84',
    fontWeight: '700',
  },
  emptyCard: {
    marginHorizontal: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EEF2',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#13202A',
  },
  emptyText: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: '#6D7F8A',
  },
});
