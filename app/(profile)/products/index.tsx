import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, RefreshControl, ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../src/constants/colors';
import { ProductCard } from '../../../src/components/shared/ProductCard';
import { EmptyState } from '../../../src/components/shared/EmptyState';
import { categoriesApi, productsApi, type CategoryItem, type ProductListItem } from '../../../src/services/api';
import { Fonts } from '../../../src/constants/typography';

const SORT_OPTIONS = [
  { key: 'recent', label: 'Newest' },
  { key: 'price_asc', label: 'Price ↑' },
  { key: 'price_desc', label: 'Price ↓' },
];

export default function ProductsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { query: initialQuery, category, categoryName } = useLocalSearchParams<{
    query?: string;
    category?: string;
    categoryName?: string;
  }>();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [sort, setSort] = useState<'recent' | 'price_asc' | 'price_desc'>('recent');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await productsApi.list({
      limit: 30,
      status: 'ACTIVE',
      ...(sort !== 'recent' ? { sort } : {}),
      ...(typeof initialQuery === 'string' && initialQuery.trim() ? { search: initialQuery.trim() } : {}),
    });
    if (res.success && Array.isArray(res.data)) {
      setProducts(
        category
          ? res.data.filter((item) => item.category.id === category || item.category.name === categoryName)
          : res.data,
      );
    } else {
      setProducts([]);
    }
    setLoading(false);
  }, [category, categoryName, initialQuery, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    categoriesApi.list().then((res) => {
      if (res.success && Array.isArray(res.data)) setCategories(res.data.slice(0, 8));
    });
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={styles.screen}>
      <View style={{ height: insets.top, backgroundColor: '#FFFFFF' }} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.88}>
          <Ionicons name="arrow-back" size={24} color="#13202A" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.searchShell} activeOpacity={0.92} onPress={() => router.push('/(profile)/home')}>
          <Ionicons name="search-outline" size={20} color="#7D909C" />
          <View style={{ flex: 1 }}>
            <Text style={styles.searchValue} numberOfLines={1}>
              {typeof initialQuery === 'string' && initialQuery.trim()
                ? initialQuery.trim()
                : typeof categoryName === 'string'
                  ? categoryName
                  : 'Search from Home'}
            </Text>
            <Text style={styles.searchHint}>Search and suggestions now live on Home</Text>
          </View>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 18 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        renderItem={({ item }) => <ProductCard product={item} />}
        ListHeaderComponent={
          <View style={styles.resultMeta}>
            <Text style={styles.resultTitle}>
              {typeof initialQuery === 'string' && initialQuery.trim()
                ? `Results for "${initialQuery.trim()}"`
                : typeof categoryName === 'string'
                  ? categoryName
                  : 'Marketplace results'}
            </Text>
            <Text style={styles.resultCopy}>
              Discover listings around Addis Ababa and across Ethiopia.
            </Text>

            <View style={styles.filterRow}>
              {SORT_OPTIONS.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  activeOpacity={0.88}
                  style={[styles.filterChip, sort === item.key && styles.filterChipActive]}
                  onPress={() => setSort(item.key as typeof sort)}
                >
                  <Text style={[styles.filterChipText, sort === item.key && styles.filterChipTextActive]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {categories.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.9}
                  style={[styles.categoryChip, category === item.id && styles.categoryChipActive]}
                  onPress={() => router.replace({
                    pathname: '/(profile)/products/index',
                    params: { category: item.id, categoryName: item.name },
                  })}
                >
                  <Text style={[styles.categoryChipText, category === item.id && styles.categoryChipTextActive]}>{item.name}</Text>
                </TouchableOpacity>
              ))}
              {(category || initialQuery) ? (
                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.clearChip}
                  onPress={() => router.replace('/(profile)/products/index')}
                >
                  <Text style={styles.clearChipText}>Clear</Text>
                </TouchableOpacity>
              ) : null}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="search-outline"
              title="No products found"
              description="Try another search from Home or switch category."
              actionLabel="Go to Home search"
              onAction={() => router.push('/(profile)/home')}
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchShell: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E3EAEE',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
    backgroundColor: '#F6F8FA',
  },
  searchValue: {
    fontSize: 15,
    color: '#243340',
    fontFamily: Fonts.bold,
  },
  searchHint: {
    marginTop: 2,
    fontSize: 12,
    color: '#8496A2',
    fontFamily: Fonts.regular,
  },
  resultMeta: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 14,
  },
  resultTitle: {
    fontSize: 24,
    color: '#13202A',
    fontFamily: Fonts.bold,
  },
  resultCopy: {
    marginTop: 4,
    fontSize: 14,
    color: '#73848E',
    fontFamily: Fonts.regular,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  filterChip: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F8FA',
    borderWidth: 1,
    borderColor: '#E3EAEE',
  },
  filterChipActive: {
    backgroundColor: '#0E8E84',
    borderColor: '#0E8E84',
  },
  filterChipText: {
    fontSize: 12,
    color: '#556671',
    fontFamily: Fonts.medium,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  categoryRow: {
    gap: 8,
    paddingTop: 14,
    paddingRight: 8,
  },
  categoryChip: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F8FA',
    borderWidth: 1,
    borderColor: '#E3EAEE',
  },
  categoryChipActive: {
    backgroundColor: '#ECF8F6',
    borderColor: '#CBEAE3',
  },
  categoryChipText: {
    fontSize: 12,
    color: '#556671',
    fontFamily: Fonts.medium,
  },
  categoryChipTextActive: {
    color: '#0E8E84',
  },
  clearChip: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#13202A',
  },
  clearChipText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  row: {
    justifyContent: 'space-between',
  },
});
