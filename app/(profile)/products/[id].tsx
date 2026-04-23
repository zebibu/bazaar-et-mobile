import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ReportBlockSheet } from '../../../src/features/chat/components/ReportBlockSheet';
import { Colors } from '../../../src/constants/colors';
import { Fonts } from '../../../src/constants/typography';
import { ProductCard } from '../../../src/components/shared/ProductCard';
import { productsApi, sellerLocationApi, type ProductDetail, type ProductListItem, type SellerLocationProfile } from '../../../src/services/api';
import { useApp } from '../../../src/context/AppContext';
import { formatETB } from '../../../src/utils/formatETB';
import { useSingleStepBack } from '../../../src/hooks/useSingleStepBack';

const { width } = Dimensions.get('window');
const GALLERY_WIDTH = width;
const GOOGLE_MAPS_STATIC_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

export default function ProductDetailScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    isFavorite,
    toggleFavorite,
    isLoggedIn,
    showNotification,
    addToCart,
    cart,
  } = useApp();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState<ProductListItem[]>([]);
  const [actionsVisible, setActionsVisible] = useState(false);
  const [sellerLocation, setSellerLocation] = useState<SellerLocationProfile | null>(null);

  useEffect(() => {
    if (!id) return;
    productsApi.get(id).then((res) => {
      if (res.success && res.data) setProduct(res.data);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!product?.category?.id) return;
    productsApi.list({ status: 'ACTIVE', limit: 8 }).then((res) => {
      if (!res.success || !Array.isArray(res.data)) return;
      const related = res.data
        .filter((item) => item.id !== product.id)
        .filter((item) => item.category.id === product.category.id || item.seller.id === product.seller.id)
        .slice(0, 6);
      setRelatedProducts(related);
    });
  }, [product]);

  useEffect(() => {
    if (!product?.seller.id) return;
    sellerLocationApi.getBySellerId(product.seller.id).then((res) => {
      if (res.success && res.data) setSellerLocation(res.data);
    });
  }, [product?.seller.id]);

  const images = useMemo(
    () => (product?.images?.length ? product.images : [{ url: '', isThumbnail: true }]),
    [product],
  );

  const handleBuy = () => {
    if (!product) return;
    router.push(`/(profile)/checkout?productId=${product.id}`);
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, 1);
  };

  const handleOffer = () => {
    if (!product) return;
    router.push(`/(profile)/offer/${product.id}`);
  };

  const handleChat = () => {
    if (!product) return;
    if (product.seller.id === 'system') return;
    router.push({
      pathname: '/chat/[orderId]',
      params: {
        orderId: product.id,
        productId: product.id,
      },
    });
  };

  const handleBack = () => {
    router.back();
  };

  useSingleStepBack(handleBack);

  const handleViewSeller = () => {
    if (!product) return;
    router.push({
      pathname: '/(profile)/seller/[id]',
      params: {
        id: product.seller.id,
        sellerName: product.seller.name,
        shopName: product.seller.shopName,
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.centeredState}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centeredState}>
        <Text style={styles.notFoundText}>Product not found</Text>
        <TouchableOpacity onPress={handleBack} style={{ marginTop: 12 }}>
          <Text style={styles.backText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const favorite = isFavorite(product.id);
  const isInCart = cart.some((item) => item.productId === product.id);
  const shippingPrice = Math.max(5.09, Math.round(product.price * 0.06 * 100) / 100);
  const viewCount = 12 + product.reviewCount * 3;
  const updatedCopy = 'Edited 1 hours ago';
  const locationCopy = product.pickupSubcity
    ? `${product.pickupSubcity}, ${product.city ?? 'Addis Ababa'}`
    : product.pickupAddress ?? `${product.city ?? 'Addis Ababa'}, Ethiopia`;
  const shopLocationCopy = [sellerLocation?.landmark, sellerLocation?.subcity, sellerLocation?.city].filter(Boolean).join(', ')
    || sellerLocation?.formattedAddress
    || sellerLocation?.city
    || product.city
    || 'Addis Ababa';
  const meetingArea = product.pickupAddress
    ? `${product.pickupAddress}, ${product.city ?? 'Addis Ababa'}, Ethiopia`
    : `${product.pickupSubcity ? `${product.pickupSubcity}, ` : ''}${product.city ?? 'Addis Ababa'}, Ethiopia`;
  const staticMapUrl = GOOGLE_MAPS_STATIC_API_KEY
    ? `https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(meetingArea)}&zoom=12&size=1200x720&scale=2&maptype=roadmap&markers=color:0x1EB9A6%7C${encodeURIComponent(meetingArea)}&key=${GOOGLE_MAPS_STATIC_API_KEY}`
    : null;
  const specEntries = Object.entries(product.specs ?? {});
  const tags = [
    product.category.name,
    `${product.category.name.toLowerCase()} and more`,
    product.category.name === 'Phones & Tablets' ? 'Smartphones' : product.condition,
    ...(product.tags ?? []).slice(0, 1),
  ];
  const openApproximateMeetingArea = async () => {
    try {
      await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(meetingArea)}`);
    } catch {
      showNotification('Unable to open Google Maps right now.', 'error');
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity style={styles.iconBtnPlain} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#22313F" />
        </TouchableOpacity>
        <View style={styles.topBarActions}>
          <TouchableOpacity style={styles.iconBtnPlain}>
            <Ionicons name="share-social-outline" size={22} color="#22313F" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtnPlain} onPress={() => setActionsVisible(true)}>
            <Ionicons name="ellipsis-horizontal" size={22} color="#22313F" />
          </TouchableOpacity>
          {isLoggedIn ? (
            <TouchableOpacity style={styles.iconBtnPlain} onPress={() => toggleFavorite(product.id)}>
              <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? Colors.danger : '#22313F'} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 146 }}>
        <View style={styles.pagePadding}>
          <View style={styles.galleryShell}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                setImgIdx(Math.round(event.nativeEvent.contentOffset.x / GALLERY_WIDTH));
              }}
            >
              {images.map((img, index) => (
                img.url ? (
                  <Image
                    key={`${img.url}-${index}`}
                    source={{ uri: img.url }}
                    style={styles.heroImage}
                    contentFit="cover"
                    transition={180}
                  />
                ) : (
                  <View key={`empty-${index}`} style={styles.heroFallback}>
                    <Ionicons name="image-outline" size={34} color={Colors.gray400} />
                  </View>
                )
              ))}
            </ScrollView>

            <View style={styles.imageCountPill}>
              <Text style={styles.imageCountText}>{imgIdx + 1}/{images.length}</Text>
            </View>

            <TouchableOpacity
              style={styles.galleryFavorite}
              onPress={() => {
                if (isLoggedIn) toggleFavorite(product.id);
              }}
            >
              <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={favorite ? Colors.danger : Colors.gray900} />
            </TouchableOpacity>
          </View>

          <View style={styles.thumbRow}>
            {images.slice(0, 4).map((img, index) => (
              <TouchableOpacity
                key={`thumb-${index}`}
                style={[styles.thumb, index === imgIdx && styles.thumbActive]}
                onPress={() => setImgIdx(index)}
              >
                {img.url ? (
                  <Image source={{ uri: img.url }} style={styles.thumbImage} contentFit="cover" />
                ) : (
                  <View style={styles.thumbFallback}>
                    <Ionicons name="image-outline" size={16} color={Colors.gray400} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.purchaseCard}>
            <Text style={styles.productTitle}>{product.title}</Text>
            <Text style={styles.metaLine}>
              {[
                product.condition,
                product.seller.shopName ?? product.seller.name,
                product.title,
                specEntries.find(([key]) => /storage|capacity|memory/i.test(key))?.[1],
                specEntries.find(([key]) => /color/i.test(key))?.[1],
              ].filter(Boolean).join(' · ')}
            </Text>

            <View style={styles.priceBlock}>
              <Text style={styles.priceText}>{formatETB(product.price)}</Text>
              {product.originalPrice && product.originalPrice > product.price ? (
                <Text style={styles.previousPrice}>{formatETB(product.originalPrice)}</Text>
              ) : null}
            </View>

            <View style={styles.klarnaRow}>
              <View style={styles.klarnaBadge}>
                <Text style={styles.klarnaBadgeText}>Split</Text>
              </View>
              <Text style={styles.klarnaCopy}>Flexible payments available for eligible orders</Text>
            </View>

          </View>

          <View style={styles.sellerCard}>
            <TouchableOpacity style={styles.sellerAvatar} activeOpacity={0.9} onPress={handleViewSeller}>
              <Text style={styles.sellerInitial}>{(product.seller.shopName ?? product.seller.name).charAt(0).toUpperCase()}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.9} onPress={handleViewSeller}>
              <Text style={styles.sellerTitle}>{product.seller.shopName ?? product.seller.name}</Text>
              <View style={styles.sellerMetaRow}>
                <Ionicons name="shield-checkmark" size={14} color={Colors.primary} />
                <Ionicons name="star" size={13} color="#F4C542" />
                <Text style={styles.sellerMetaText}>{product.seller.ratingAverage.toFixed(1)} ({product.reviewCount})</Text>
              </View>
              <Text style={styles.sellerViewProfile}>View profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.chatBtn} onPress={handleChat}>
              <Text style={styles.chatBtnText}>Chat</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sellerActionsRow}>
            <TouchableOpacity style={styles.secondaryActionBtn} activeOpacity={0.9} onPress={handleViewSeller}>
              <Ionicons name="person-outline" size={16} color="#22313F" />
              <Text style={styles.secondaryActionText}>Seller profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryActionBtn} activeOpacity={0.9} onPress={() => setActionsVisible(true)}>
              <Ionicons name="flag-outline" size={16} color="#22313F" />
              <Text style={styles.secondaryActionText}>Report</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.shippingCard}>
            <View style={styles.segmentRow}>
              <View style={[styles.segmentPill, styles.segmentPillActive]}>
                <Text style={[styles.segmentPillText, styles.segmentPillTextActive]}>With shipping</Text>
              </View>
              <View style={styles.segmentPill}>
                <Text style={styles.segmentPillText}>In-person sale</Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <Ionicons name="cube-outline" size={18} color={Colors.gray700} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>Delivery in 4 - 8 days</Text>
                <Text style={styles.featureSubtitle}>At the collection point or directly to your address</Text>
              </View>
              <Text style={styles.featurePrice}>from €{shippingPrice.toFixed(2)}</Text>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <Ionicons name="shield-checkmark-outline" size={18} color={Colors.gray700} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>Bazaar Protection</Text>
                <Text style={styles.featureSubtitle}>Protected shipping, simple refunds, and support if you need it.</Text>
              </View>
            </View>
          </View>

          <View style={styles.featuresCard}>
            <View style={styles.featuresHeader}>
              <Text style={styles.featuresTitle}>Features</Text>
              <Ionicons name="chevron-up-outline" size={18} color="#22313F" />
            </View>
            {(specEntries.length > 0 ? specEntries : [
              ['Category', product.category.name],
              ['Brand', product.seller.shopName ?? product.seller.name],
              ['Condition', product.condition],
            ]).slice(0, 4).map(([key, value], index) => (
              <View key={`${key}-${index}`} style={[styles.featureSpecRow, index === 3 && styles.featureSpecRowLast]}>
                <Text style={styles.featureSpecKey}>{key}</Text>
                <Text style={styles.featureSpecValue}>{value}</Text>
              </View>
            ))}
            <View style={styles.featureDivider} />
            <TouchableOpacity style={styles.linkRow}>
              <Text style={styles.linkRowLabel}>Category</Text>
              <View style={styles.linkRowRight}>
                <Text style={styles.linkRowValue}>{product.category.name}</Text>
                <Ionicons name="chevron-forward-outline" size={18} color="#22313F" />
              </View>
            </TouchableOpacity>
            <View style={styles.featureDivider} />
            <TouchableOpacity style={styles.linkRow}>
              <Text style={styles.linkRowLabel}>Brand</Text>
              <View style={styles.linkRowRight}>
                <Text style={styles.linkRowValue}>{product.seller.shopName ?? product.seller.name}</Text>
                <Ionicons name="chevron-forward-outline" size={18} color="#22313F" />
              </View>
            </TouchableOpacity>
            <View style={styles.featureDivider} />
            <View style={styles.linkRow}>
              <Text style={styles.linkRowLabel}>Condition</Text>
              <Text style={styles.linkRowValue}>{product.condition}</Text>
            </View>
          </View>

          <View style={styles.bundleCard}>
            <Text style={styles.bundleCopy}>Buy more from this seller and pay one delivery fee</Text>
            <TouchableOpacity style={styles.bundleButton}>
              <Text style={styles.bundleButtonText}>Create bundle</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.descriptionCard}>
            <View style={styles.featuresHeader}>
              <Text style={styles.featuresTitle}>Description</Text>
              <Ionicons name="chevron-up-outline" size={18} color="#22313F" />
            </View>
            <Text style={styles.descriptionCardText}>{product.description}</Text>
          </View>

          <View style={styles.metaInfoRow}>
            <Text style={styles.metaInfoText}>{updatedCopy}</Text>
            <View style={styles.viewsWrap}>
              <Ionicons name="eye-outline" size={18} color="#22313F" />
              <Text style={styles.metaInfoText}>{viewCount}</Text>
            </View>
          </View>

          <View style={styles.locationCard}>
            <View style={styles.locationLabelRow}>
              <Ionicons name="location-outline" size={22} color="#22313F" />
              <Text style={styles.locationText}>{locationCopy}</Text>
            </View>
            <View style={styles.locationMetaStack}>
              <View style={styles.locationMetaRow}>
                <Ionicons name="storefront-outline" size={15} color="#0E8E84" />
                <Text style={styles.locationMetaCopy}>Shop: {shopLocationCopy}</Text>
              </View>
              <View style={styles.locationMetaRow}>
                <Ionicons name="pin-outline" size={15} color="#0E8E84" />
                <Text style={styles.locationMetaCopy}>Pickup: {locationCopy}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.mapCard} activeOpacity={0.92} onPress={openApproximateMeetingArea}>
              {staticMapUrl ? (
                <Image source={{ uri: staticMapUrl }} style={styles.mapImage} contentFit="cover" transition={150} />
              ) : (
                <View style={styles.mapPlaceholder}>
                  <View style={styles.mapGrid}>
                    <View style={[styles.mapRoad, styles.mapRoadPrimary]} />
                    <View style={[styles.mapRoad, styles.mapRoadSecondary]} />
                    <View style={[styles.mapRoadVertical, styles.mapRoadVerticalLeft]} />
                    <View style={[styles.mapRoadVertical, styles.mapRoadVerticalRight]} />
                    <View style={[styles.mapBlock, styles.mapBlockTop]} />
                    <View style={[styles.mapBlock, styles.mapBlockRight]} />
                    <View style={[styles.mapPark, styles.mapParkBottom]} />
                    <View style={styles.mapMarkerShadow} />
                    <View style={styles.mapMarker}>
                      <Ionicons name="location" size={18} color="#FFFFFF" />
                    </View>
                    <View style={styles.mapCityBadge}>
                      <Text style={styles.mapCityBadgeText}>{product.city ?? 'Addis Ababa'}</Text>
                    </View>
                  </View>
                </View>
              )}
              <View style={styles.mapOverlay}>
                <View>
                  <Text style={styles.mapOverlayTitle}>Location</Text>
                  <Text style={styles.mapOverlayText}>Open in Google Maps</Text>
                </View>
                <View style={styles.mapOpenPill}>
                  <Ionicons name="navigate-outline" size={16} color="#22313F" />
                  <Text style={styles.mapOpenPillText}>Maps</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {product.reviews.length > 0 ? (
            <View style={styles.reviewsSection}>
              <Text style={styles.sellerReviewHeading}>5 · {(product.seller.shopName ?? product.seller.name)}'s reviews</Text>
              {product.reviews.slice(0, 3).map((review) => (
                <View key={review.id} style={styles.reviewListItem}>
                  <View style={styles.reviewListTop}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewAvatarText}>{review.reviewer.name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewListName}>{review.reviewer.name}</Text>
                      <Text style={styles.reviewListDate}>{new Date(review.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                    </View>
                  </View>
                  <View style={styles.reviewStarsLarge}>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Ionicons
                        key={`${review.id}-star-${index}`}
                        name={index < review.rating ? 'star' : 'star-outline'}
                        size={18}
                        color="#22313F"
                      />
                    ))}
                  </View>
                  {review.comment ? <Text style={styles.reviewListBody}>{review.comment}</Text> : null}
                  <TouchableOpacity>
                    <Text style={styles.translateText}>Translate</Text>
                  </TouchableOpacity>
                  <View style={styles.reviewDivider} />
                </View>
              ))}
              <TouchableOpacity style={styles.showAllReviewsBtn}>
                <Text style={styles.showAllReviewsTxt}>Show all reviews</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.tagsSection}>
            <Text style={styles.keepExploringTitle}>Keep exploring</Text>
            <View style={styles.tagsRow}>
            {tags.map((tag, index) => (
              <View key={`${tag}-${index}`} style={styles.tagChip}>
                <Text style={styles.tagChipText}>{tag}</Text>
              </View>
            ))}
          </View>
          </View>

          {relatedProducts.length > 0 ? (
            <View style={styles.moreLikeSection}>
              <Text style={styles.keepExploringTitle}>More like this</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedRow}>
                {relatedProducts.map((item) => (
                  <ProductCard key={`related-${item.id}`} product={item} style={styles.relatedCard} />
                ))}
              </ScrollView>
            </View>
          ) : null}

          <TouchableOpacity style={styles.reportWrap} onPress={() => setActionsVisible(true)}>
            <Text style={styles.reportText}>Report item</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={[styles.bottomDock, { paddingBottom: insets.bottom + -30 }]}>
        <TouchableOpacity style={styles.bottomOfferBtn} onPress={handleOffer} activeOpacity={0.9}>
          <Text style={styles.bottomOfferText}>Make offer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.bottomBuyBtn, isInCart && styles.bottomCartReadyBtn]}
          onPress={isInCart ? () => router.push('/(profile)/cart') : handleAddToCart}
          activeOpacity={0.9}
        >
          <Text style={[styles.bottomBuyText, isInCart && styles.bottomBuyTextActive]}>{isInCart ? 'View cart' : 'Add to cart'}</Text>
        </TouchableOpacity>
      </View>

      <ReportBlockSheet
        visible={actionsVisible}
        onClose={() => setActionsVisible(false)}
        title="Listing actions"
        reportLabel="Report this listing"
        blockLabel={`Block ${product.seller.shopName ?? product.seller.name}`}
        archiveLabel="Hide this seller"
        onReport={() => {
          setActionsVisible(false);
          showNotification('Report flow can connect to support next.', 'info');
        }}
        onBlock={() => {
          setActionsVisible(false);
          showNotification('This seller would be blocked in the next trust step.', 'info');
        }}
        onArchive={() => {
          setActionsVisible(false);
          showNotification('This seller would be hidden from your feed.', 'info');
        }}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  centeredState: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  notFoundText: { color: Colors.gray500, fontSize: 15, fontFamily: Fonts.regular },
  backText: { color: '#12A891', fontWeight: '700', fontSize: 14, fontFamily: Fonts.bold },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 6,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0F2',
  },
  topBarActions: { flexDirection: 'row', gap: 10 },
  iconBtnPlain: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagePadding: { paddingHorizontal: 16, paddingTop: 0 },
  galleryShell: {
    width: GALLERY_WIDTH,
    height: 452,
    borderRadius: 0,
    overflow: 'hidden',
    backgroundColor: '#F3F5F7',
    alignSelf: 'center',
    position: 'relative',
    marginHorizontal: -16,
  },
  heroImage: { width: GALLERY_WIDTH, height: 452 },
  heroFallback: {
    width: GALLERY_WIDTH,
    height: 452,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F5F7',
  },
  imageCountPill: {
    position: 'absolute',
    left: 16,
    bottom: 18,
    backgroundColor: 'rgba(42, 52, 65, 0.86)',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  imageCountText: { color: Colors.white, fontSize: 13, fontWeight: '700', fontFamily: Fonts.bold },
  galleryFavorite: {
    position: 'absolute',
    right: 16,
    bottom: 18,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DDE5EA',
  },
  thumbRow: { display: 'none' },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#EEF1F4',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  thumbActive: { borderColor: Colors.primary },
  thumbImage: { width: '100%', height: '100%' },
  thumbFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  purchaseCard: {
    backgroundColor: Colors.white,
    borderRadius: 30,
    borderWidth: 0,
    paddingTop: 26,
    paddingHorizontal: 22,
    paddingBottom: 10,
    marginBottom: 6,
    marginTop: 12,
  },
  productTitle: { fontSize: 24, lineHeight: 30, fontWeight: '800', color: '#1E2933', marginBottom: 6, fontFamily: Fonts.bold, letterSpacing: -0.3 },
  metaLine: { fontSize: 13, lineHeight: 20, color: '#667684', marginBottom: 12, fontFamily: Fonts.regular, letterSpacing: -0.08 },
  priceBlock: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 16 },
  priceText: { fontSize: 28, fontWeight: '900', color: '#1E2933', fontFamily: Fonts.bold, letterSpacing: -0.45 },
  previousPrice: { fontSize: 13, color: '#92A1AF', textDecorationLine: 'line-through', fontFamily: Fonts.regular },
  klarnaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  klarnaBadge: {
    backgroundColor: '#F3E2F0',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  klarnaBadgeText: { fontSize: 10, fontWeight: '800', color: '#7D3064', fontFamily: Fonts.bold },
  klarnaCopy: { flex: 1, fontSize: 12, lineHeight: 17, color: '#647380', fontFamily: Fonts.regular },
  sellerCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE4E8',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  sellerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1775D1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerInitial: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', fontFamily: Fonts.bold },
  sellerTitle: { fontSize: 15, fontWeight: '700', color: '#1E2933', marginBottom: 4, fontFamily: Fonts.bold },
  sellerMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sellerMetaText: { fontSize: 12, color: '#526272', fontFamily: Fonts.regular },
  sellerViewProfile: { marginTop: 6, fontSize: 13, color: '#0E8E84', fontFamily: Fonts.bold },
  chatBtn: {
    minWidth: 94,
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#23313D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBtnText: { fontSize: 13, fontWeight: '700', color: '#23313D', fontFamily: Fonts.bold },
  sellerActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  secondaryActionBtn: {
    flexGrow: 1,
    flexBasis: '48%',
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2EAEE',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  secondaryActionText: {
    fontSize: 13,
    color: '#22313F',
    fontFamily: Fonts.bold,
  },
  shippingCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE4E8',
    padding: 14,
    marginBottom: 16,
  },
  segmentRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  segmentPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#EEF1F4',
  },
  segmentPillActive: {
    backgroundColor: '#1E2E71',
  },
  segmentPillText: { fontSize: 12, fontWeight: '700', color: '#5D6D7C', fontFamily: Fonts.bold },
  segmentPillTextActive: { color: Colors.white },
  featureRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  featureIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#F0F3F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  featureTitle: { fontSize: 14, fontWeight: '700', color: '#1E2933', marginBottom: 2, fontFamily: Fonts.bold },
  featureSubtitle: { fontSize: 12, lineHeight: 17, color: '#687887', fontFamily: Fonts.regular },
  featurePrice: { fontSize: 13, fontWeight: '700', color: '#445566', fontFamily: Fonts.medium },
  featuresCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#DCE4E8',
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 16,
  },
  featuresHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  featuresTitle: { fontSize: 16, fontWeight: '800', color: '#1E2933', fontFamily: Fonts.bold },
  featureSpecRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  featureSpecRowLast: { paddingBottom: 14 },
  featureSpecKey: { fontSize: 13, color: '#73828F', flex: 1, fontFamily: Fonts.regular },
  featureSpecValue: { fontSize: 13, color: '#1E2933', flex: 1, textAlign: 'right', fontFamily: Fonts.medium },
  featureDivider: { height: 1, backgroundColor: '#E3EAEE', marginVertical: 6 },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, gap: 12 },
  linkRowLabel: { fontSize: 13, fontWeight: '700', color: '#1E2933', fontFamily: Fonts.bold },
  linkRowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  linkRowValue: { fontSize: 13, color: '#1E2933', fontFamily: Fonts.regular },
  bundleCard: {
    borderRadius: 24,
    backgroundColor: '#F2F5F7',
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  bundleCopy: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '700', color: '#1E2933', fontFamily: Fonts.bold },
  bundleButton: { backgroundColor: '#22313F', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 14 },
  bundleButtonText: { color: Colors.white, fontSize: 13, fontWeight: '800', fontFamily: Fonts.bold },
  descriptionCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#DCE4E8',
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 16,
  },
  descriptionCardText: { fontSize: 14, lineHeight: 22, color: '#1E2933', fontFamily: Fonts.regular },
  metaInfoRow: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E6ECEF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6ECEF',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaInfoText: { fontSize: 13, color: '#6C7A87', fontFamily: Fonts.regular },
  viewsWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationCard: { marginBottom: 20 },
  locationLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  locationText: { fontSize: 14, color: '#1E2933', fontWeight: '600', fontFamily: Fonts.medium },
  locationMetaStack: { gap: 6, marginBottom: 12 },
  locationMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  locationMetaCopy: { flex: 1, fontSize: 13, lineHeight: 18, color: '#5E707B', fontFamily: Fonts.medium },
  mapCard: {
    height: 220,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D7E3ED',
    backgroundColor: '#E5EDF4',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#E8EEF3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapGrid: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E9EFF4',
  },
  mapRoad: {
    position: 'absolute',
    left: -20,
    right: -20,
    height: 22,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    opacity: 0.96,
  },
  mapRoadPrimary: {
    top: 74,
    transform: [{ rotate: '-8deg' }],
  },
  mapRoadSecondary: {
    bottom: 56,
    transform: [{ rotate: '6deg' }],
  },
  mapRoadVertical: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    width: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    opacity: 0.96,
  },
  mapRoadVerticalLeft: {
    left: 72,
    transform: [{ rotate: '10deg' }],
  },
  mapRoadVerticalRight: {
    right: 86,
    transform: [{ rotate: '-12deg' }],
  },
  mapBlock: {
    position: 'absolute',
    backgroundColor: '#D6E1EA',
    borderRadius: 18,
  },
  mapBlockTop: {
    top: 18,
    left: 24,
    width: 118,
    height: 56,
  },
  mapBlockRight: {
    right: 22,
    top: 42,
    width: 96,
    height: 70,
  },
  mapPark: {
    position: 'absolute',
    backgroundColor: '#CFE9DD',
    borderRadius: 24,
  },
  mapParkBottom: {
    left: 32,
    bottom: 26,
    width: 126,
    height: 62,
  },
  mapMarkerShadow: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -18,
    marginTop: 10,
    width: 36,
    height: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(34,49,63,0.12)',
  },
  mapMarker: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -22,
    marginTop: -30,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.92)',
  },
  mapCityBadge: {
    position: 'absolute',
    left: 16,
    top: 16,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  mapCityBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E2933',
    fontFamily: Fonts.bold,
  },
  mapOverlay: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  mapOverlayTitle: { fontSize: 13, fontWeight: '800', color: '#1E2933', marginBottom: 2, fontFamily: Fonts.bold },
  mapOverlayText: { fontSize: 11, color: '#5E6F7E', fontFamily: Fonts.regular },
  mapOpenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#EEF2F5',
  },
  mapOpenPillText: { fontSize: 11, fontWeight: '800', color: '#1E2933', fontFamily: Fonts.bold },
  reviewsSection: { marginBottom: 20 },
  sellerReviewHeading: { fontSize: 16, fontWeight: '800', color: '#1E2933', marginBottom: 14, fontFamily: Fonts.bold },
  reviewListItem: { marginBottom: 4 },
  reviewListTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  reviewAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E6EDF2', alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText: { fontSize: 18, fontWeight: '800', color: '#1E2933', fontFamily: Fonts.bold },
  reviewListName: { fontSize: 13, fontWeight: '700', color: '#1E2933', fontFamily: Fonts.bold },
  reviewListDate: { fontSize: 11, color: '#70808E', marginTop: 2, fontFamily: Fonts.regular },
  reviewStarsLarge: { flexDirection: 'row', gap: 3, marginBottom: 10 },
  reviewListBody: { fontSize: 14, lineHeight: 22, color: '#1E2933', marginBottom: 10, fontFamily: Fonts.regular },
  translateText: { fontSize: 13, fontWeight: '800', color: '#0E9E87', textDecorationLine: 'underline', marginBottom: 14, fontFamily: Fonts.bold },
  reviewDivider: { height: 1, backgroundColor: '#E8EEF2' },
  showAllReviewsBtn: {
    marginTop: 18,
    alignSelf: 'center',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#47D2C1',
    paddingHorizontal: 28,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  showAllReviewsTxt: { fontSize: 13, fontWeight: '800', color: '#1E2933', fontFamily: Fonts.bold },
  tagsSection: { marginBottom: 20 },
  keepExploringTitle: { fontSize: 16, fontWeight: '900', color: '#1E2933', marginBottom: 12, fontFamily: Fonts.bold },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tagChip: {
    backgroundColor: '#F2F5F7',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  tagChipText: { fontSize: 12, color: '#425464', fontWeight: '600', fontFamily: Fonts.medium },
  moreLikeSection: { marginBottom: 22 },
  relatedRow: { gap: 14, paddingRight: 10 },
  relatedCard: { width: 192 },
  reportWrap: { paddingTop: 8, paddingBottom: 18, alignItems: 'center' },
  reportText: { fontSize: 13, fontWeight: '800', color: '#0E9E87', fontFamily: Fonts.bold },
  bottomDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: '#E6ECEF',
    backgroundColor: 'rgba(255,255,255,0.98)',
    paddingTop: 6,
    paddingHorizontal: 16,
    paddingBottom: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bottomOfferBtn: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#47D2C1',
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  bottomOfferText: { fontSize: 13, fontWeight: '800', color: '#1E2933', fontFamily: Fonts.bold },
  bottomBuyBtn: {
    flex: 1,
    backgroundColor: '#47D2C1',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bottomCartReadyBtn: {
    backgroundColor: '#0E8E84',
  },
  bottomBuyText: { fontSize: 13, fontWeight: '800', color: '#163232', fontFamily: Fonts.bold },
  bottomBuyTextActive: { color: '#FFFFFF' },
});
