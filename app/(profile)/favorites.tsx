import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { favoritesApi, type FavoriteItem } from '../../src/services/api';
import { Fonts } from '../../src/constants/typography';
import { useApp } from '../../src/context/AppContext';

type FavoriteTab = 'products' | 'searches' | 'profiles';

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { toggleFavorite, favorites } = useApp();
  const [activeTab, setActiveTab] = useState<FavoriteTab>('products');
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await favoritesApi.list();
    if (res.success && Array.isArray(res.data)) setItems(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    if (activeTab === 'products') {
      void load();
    }
  }, [activeTab, favorites, load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleRemove = async (productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
    toggleFavorite(productId);
  };

  const productCards = useMemo(
    () => items.map((item) => {
      const thumb = item.product.images.find((image) => image.isThumbnail)?.url ?? item.product.images[0]?.url;
      return {
        ...item,
        thumb,
      };
    }),
    [items],
  );

  const renderProducts = () => {
    if (!loading && productCards.length === 0) {
      return (
        <View style={[styles.emptyWrap, { paddingBottom: insets.bottom + 88 }]}>
          <View style={styles.floatHeartOne}>
            <Ionicons name="heart-outline" size={29} color="#D4DEE4" />
          </View>
          <View style={styles.floatHeartTwo}>
            <Ionicons name="heart-outline" size={23} color="#D4DEE4" />
          </View>
          <View style={styles.floatHeartThree}>
            <Ionicons name="heart-outline" size={24} color="#D4DEE4" />
          </View>
          <View style={styles.floatHeartFour}>
            <Ionicons name="heart-outline" size={22} color="#D4DEE4" />
          </View>

          <View style={styles.blobWrap}>
            <View style={styles.blobShadow} />
            <View style={styles.blobBody}>
              <Ionicons name="happy-outline" size={44} color="#0F6E67" style={styles.blobFace} />
              <View style={styles.blobArm} />
            </View>
            <View style={styles.heartBubble}>
              <Ionicons name="heart" size={26} color="#FF5D6C" />
            </View>
          </View>

          <Text style={styles.emptyTitle}>Items you like</Text>
          <Text style={styles.emptyCopy}>To save an item to your favorites, tap the heart icon (❤️).</Text>

          <TouchableOpacity style={styles.searchBtn} activeOpacity={0.9} onPress={() => router.push('/(profile)/home')}>
            <Text style={styles.searchBtnText}>Search Bazaar</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <FlatList
        data={productCards}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={[styles.gridContent, { paddingBottom: insets.bottom + 92 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#46D0BF']} tintColor="#46D0BF" />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.92}
            style={styles.productCard}
            onPress={() => router.push(`/(profile)/products/${item.product.id}`)}
          >
            <View style={styles.productImageWrap}>
              {item.thumb ? (
                <Image source={{ uri: item.thumb }} style={styles.productImage} contentFit="cover" transition={150} />
              ) : (
                <View style={[styles.productImage, styles.productFallback]}>
                  <Ionicons name="image-outline" size={22} color="#95A7B2" />
                </View>
              )}

              <TouchableOpacity activeOpacity={0.9} style={styles.removeHeart} onPress={() => handleRemove(item.product.id)}>
                <Ionicons name="heart" size={17} color="#25333D" />
              </TouchableOpacity>
            </View>

            <Text style={styles.productPrice} numberOfLines={1}>{Math.round(item.product.price).toLocaleString()} ETB</Text>
            <Text style={styles.productTitle} numberOfLines={2}>{item.product.title}</Text>
            <Text style={styles.productMeta} numberOfLines={1}>{item.product.condition} · {item.product.city ?? 'Bazaar'}</Text>
          </TouchableOpacity>
        )}
      />
    );
  };

  const renderSecondaryEmpty = () => {
    const isSearches = activeTab === 'searches';

    return (
      <View style={styles.secondaryEmpty}>
        <View style={styles.floatingHeartA}>
          <Ionicons name="heart-outline" size={26} color="#D7E1E6" />
        </View>
        <View style={styles.floatingHeartB}>
          <Ionicons name="heart-outline" size={22} color="#D7E1E6" />
        </View>
        <View style={styles.floatingHeartC}>
          <Ionicons name="heart-outline" size={24} color="#D7E1E6" />
        </View>

        {isSearches ? (
          <View style={styles.searchBlobScene}>
            <View style={styles.searchGiftBox} />
            <View style={styles.searchGiftTop} />
            <View style={styles.searchBlobBody}>
              <View style={styles.searchBlobEyeLeft} />
              <View style={styles.searchBlobEyeRight} />
              <View style={styles.searchBlobMouth} />
            </View>
            <View style={styles.searchMagnifierRing} />
            <View style={styles.searchMagnifierHandle} />
          </View>
        ) : (
          <View style={styles.profileBlobScene}>
            <View style={styles.profileCloud} />
            <View style={styles.profileCloudSmall} />
            <View style={styles.profileBlobBody}>
              <View style={styles.profileBlobEyeLeft} />
              <View style={styles.profileBlobEyeRight} />
              <View style={styles.profileBlobSmile} />
            </View>
            <View style={styles.profileWingLeft} />
            <View style={styles.profileWingRight} />
            <View style={styles.profileBow} />
            <View style={styles.profileArrowStem} />
            <View style={styles.profileArrowHead} />
          </View>
        )}

        <Text style={styles.secondaryHeroTitle}>
          {isSearches ? 'Items you want to find' : 'People you want to follow'}
        </Text>
        <Text style={styles.secondaryHeroCopy}>
          {isSearches
            ? "To save a search, tap the heart icon when defining it. We'll notify you when there are items that match your criteria."
            : 'To save a user profile, just tap the favorite profile icon.'}
        </Text>

        {isSearches ? (
          <TouchableOpacity
            style={styles.searchBtn}
            activeOpacity={0.9}
            onPress={() => router.push('/(profile)/home')}
          >
            <Text style={styles.searchBtnText}>Search Bazaar</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 10 }]}>
      <Text style={styles.heading}>Your favorites</Text>

      <View style={styles.tabsWrap}>
        {[
          { id: 'products', label: 'Products' },
          { id: 'searches', label: 'Searches' },
          { id: 'profiles', label: 'Profiles' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            activeOpacity={0.9}
            style={[styles.tabPill, activeTab === tab.id && styles.tabPillActive]}
            onPress={() => setActiveTab(tab.id as FavoriteTab)}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'products' ? renderProducts() : renderSecondaryEmpty()}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 14,
  },
  heading: {
    fontSize: 27,
    lineHeight: 33,
    color: '#24313C',
    fontFamily: Fonts.bold,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tabsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 18,
    backgroundColor: '#EFF4F6',
    borderRadius: 24,
    padding: 4,
    marginBottom: 14,
  },
  tabPill: {
    flex: 1,
    height: 46,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: '#22313F',
  },
  tabText: {
    fontSize: 14,
    color: '#22313F',
    fontFamily: Fonts.bold,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 72,
  },
  floatHeartOne: { position: 'absolute', top: 96, left: 104 },
  floatHeartTwo: { position: 'absolute', top: 132, left: 184 },
  floatHeartThree: { position: 'absolute', top: 96, right: 118 },
  floatHeartFour: { position: 'absolute', top: 208, left: 74 },
  blobWrap: {
    marginTop: 74,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 34,
  },
  blobShadow: {
    position: 'absolute',
    bottom: -10,
    width: 150,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#CFD7DA',
  },
  blobBody: {
    width: 136,
    height: 132,
    borderTopLeftRadius: 64,
    borderTopRightRadius: 64,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 18,
    backgroundColor: '#1FC7B4',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-2deg' }],
  },
  blobFace: {
    transform: [{ translateY: -6 }],
  },
  blobArm: {
    position: 'absolute',
    width: 52,
    height: 18,
    borderRadius: 14,
    backgroundColor: '#1FC7B4',
    right: -8,
    top: 68,
    transform: [{ rotate: '-26deg' }],
  },
  heartBubble: {
    position: 'absolute',
    right: -22,
    top: 12,
    transform: [{ rotate: '-14deg' }],
  },
  emptyTitle: {
    fontSize: 20,
    lineHeight: 25,
    color: '#22313F',
    fontFamily: Fonts.bold,
    marginBottom: 12,
  },
  emptyCopy: {
    width: 276,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 24,
    color: '#24313C',
    fontFamily: Fonts.regular,
    marginBottom: 28,
  },
  searchBtn: {
    minWidth: 206,
    height: 54,
    paddingHorizontal: 24,
    borderRadius: 27,
    backgroundColor: '#46D0BF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: {
    fontSize: 16,
    color: '#24313C',
    fontFamily: Fonts.bold,
  },
  secondaryEmpty: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 104,
    paddingBottom: 58,
  },
  floatingHeartA: {
    position: 'absolute',
    top: 140,
    left: 126,
  },
  floatingHeartB: {
    position: 'absolute',
    top: 178,
    left: 208,
  },
  floatingHeartC: {
    position: 'absolute',
    top: 198,
    right: 118,
  },
  searchBlobScene: {
    width: 250,
    height: 224,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  searchGiftBox: {
    position: 'absolute',
    left: 52,
    bottom: 44,
    width: 54,
    height: 48,
    borderWidth: 3,
    borderColor: '#CDD8DE',
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },
  searchGiftTop: {
    position: 'absolute',
    left: 50,
    bottom: 86,
    width: 58,
    height: 12,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    backgroundColor: '#FF9A9E',
  },
  searchBlobBody: {
    width: 116,
    height: 136,
    borderTopLeftRadius: 62,
    borderTopRightRadius: 48,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 30,
    backgroundColor: '#3F57EB',
    transform: [{ rotate: '-4deg' }],
  },
  searchBlobEyeLeft: {
    position: 'absolute',
    top: 46,
    left: 38,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1D2570',
  },
  searchBlobEyeRight: {
    position: 'absolute',
    top: 46,
    left: 58,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1D2570',
  },
  searchBlobMouth: {
    position: 'absolute',
    top: 64,
    left: 44,
    width: 16,
    height: 7,
    borderBottomWidth: 3,
    borderColor: '#1D2570',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  searchMagnifierRing: {
    position: 'absolute',
    top: 82,
    left: 72,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 6,
    borderColor: '#1F2373',
    backgroundColor: 'transparent',
  },
  searchMagnifierHandle: {
    position: 'absolute',
    top: 114,
    left: 102,
    width: 10,
    height: 34,
    borderRadius: 5,
    backgroundColor: '#1F2373',
    transform: [{ rotate: '44deg' }],
  },
  profileBlobScene: {
    width: 254,
    height: 236,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileCloud: {
    position: 'absolute',
    top: 18,
    right: 56,
    width: 52,
    height: 28,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#D6E0E6',
    backgroundColor: '#FFFFFF',
  },
  profileCloudSmall: {
    position: 'absolute',
    top: 28,
    right: 92,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#D6E0E6',
    backgroundColor: '#FFFFFF',
  },
  profileBlobBody: {
    width: 124,
    height: 122,
    borderTopLeftRadius: 62,
    borderTopRightRadius: 56,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 34,
    backgroundColor: '#FF666D',
    transform: [{ rotate: '-4deg' }],
  },
  profileBlobEyeLeft: {
    position: 'absolute',
    top: 42,
    left: 42,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#A91D4F',
  },
  profileBlobEyeRight: {
    position: 'absolute',
    top: 42,
    left: 62,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#A91D4F',
  },
  profileBlobSmile: {
    position: 'absolute',
    top: 62,
    left: 48,
    width: 20,
    height: 8,
    borderBottomWidth: 3,
    borderColor: '#A91D4F',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  profileWingLeft: {
    position: 'absolute',
    left: 54,
    top: 84,
    width: 42,
    height: 26,
    borderWidth: 4,
    borderColor: '#A91D4F',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#FFF7F8',
    transform: [{ rotate: '-28deg' }],
  },
  profileWingRight: {
    position: 'absolute',
    left: 72,
    top: 90,
    width: 42,
    height: 24,
    borderWidth: 4,
    borderColor: '#A91D4F',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#FFF7F8',
    transform: [{ rotate: '-10deg' }],
  },
  profileBow: {
    position: 'absolute',
    right: 56,
    top: 112,
    width: 44,
    height: 44,
    borderWidth: 4,
    borderColor: '#8A1B59',
    borderRadius: 22,
    backgroundColor: 'transparent',
  },
  profileArrowStem: {
    position: 'absolute',
    right: 82,
    top: 120,
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8A1B59',
    transform: [{ rotate: '-26deg' }],
  },
  profileArrowHead: {
    position: 'absolute',
    right: 104,
    top: 108,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 14,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#8A1B59',
    transform: [{ rotate: '-24deg' }],
  },
  secondaryHeroTitle: {
    fontSize: 20,
    lineHeight: 25,
    color: '#22313F',
    fontFamily: Fonts.bold,
    textAlign: 'center',
    marginBottom: 14,
  },
  secondaryHeroCopy: {
    width: 300,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 25,
    color: '#24313C',
    fontFamily: Fonts.regular,
    marginBottom: 28,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  productCard: {
    width: '48%',
  },
  productImageWrap: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#EEF2F4',
    marginBottom: 10,
  },
  productImage: {
    width: '100%',
    height: 174,
  },
  productFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeHeart: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productPrice: {
    fontSize: 14,
    color: '#22313F',
    fontFamily: Fonts.bold,
    marginBottom: 2,
  },
  productTitle: {
    fontSize: 13,
    lineHeight: 17,
    color: '#2B3943',
    fontFamily: Fonts.regular,
    marginBottom: 3,
  },
  productMeta: {
    fontSize: 11,
    color: '#8EA0AA',
    fontFamily: Fonts.regular,
  },
});
