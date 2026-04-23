import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Colors } from '../../src/constants/colors';
import { Btn } from '../../src/components/shared/AppButton';
import { EmptyState } from '../../src/components/shared/EmptyState';
import { useApp } from '../../src/context/AppContext';
import { useLang } from '../../src/context/LanguageContext';
import { formatETB, toETB } from '../../src/utils/formatETB';

const PLATFORM_FEE = 0.05;
const FREE_SHIP_ETB = 5700;
const SHIP_ETB = 250;

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useApp();
  const { t } = useLang();

  const subtotalETB = toETB(cartTotal);
  const shipping = subtotalETB >= FREE_SHIP_ETB ? 0 : SHIP_ETB;
  const fee = Math.round(subtotalETB * PLATFORM_FEE);
  const total = subtotalETB + shipping + fee;

  if (cart.length === 0) return (
    <View style={styles.screen}>
      <View style={{ height: insets.top, backgroundColor: '#FFFFFF' }} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} activeOpacity={0.88} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#13202A" />
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>{t.cartTitle}</Text>
          <Text style={styles.headerSubtitle}>Keep browsing and buy multiple items together.</Text>
        </View>
      </View>
      <EmptyState
        icon="cart-outline"
        title={t.emptyCart}
        description={t.emptyCartDesc}
        actionLabel={t.browseProducts}
        onAction={() => router.push('/(profile)/home')}
        ctaVariant="secondary"
        ctaStyle={styles.emptyBrowseBtn}
        ctaTextStyle={styles.emptyBrowseBtnText}
      />
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={{ height: insets.top, backgroundColor: '#FFFFFF' }} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} activeOpacity={0.88} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#13202A" />
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>{t.cartTitle} ({cart.length})</Text>
          <Text style={styles.headerSubtitle}>Review your saved products before checkout.</Text>
        </View>
        <TouchableOpacity onPress={clearCart} activeOpacity={0.88}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cart}
        keyExtractor={i => i.productId}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 200 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const imageUrl = item.product.images.find((image) => image.isThumbnail)?.url ?? item.product.images[0]?.url;
          return (
            <View style={styles.card}>
              <View style={styles.imageWrap}>
                {imageUrl ? (
                  <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" transition={180} />
                ) : (
                  <View style={styles.imageFallback}>
                    <Ionicons name="image-outline" size={20} color="#9AAAB6" />
                  </View>
                )}
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.itemTitle} numberOfLines={2}>{item.product.title}</Text>
                <Text style={styles.itemPrice}>{formatETB(item.product.price)}</Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {[item.product.city, item.product.condition?.replace('_', ' ')].filter(Boolean).join(' · ') || 'Addis Ababa'}
                </Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity onPress={() => updateQuantity(item.productId, item.quantity - 1)} disabled={item.quantity <= 1}>
                    <Ionicons name="remove-circle-outline" size={24} color={item.quantity <= 1 ? Colors.gray300 : Colors.primary} />
                  </TouchableOpacity>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <TouchableOpacity onPress={() => updateQuantity(item.productId, item.quantity + 1)}>
                    <Ionicons name="add-circle-outline" size={24} color={Colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeFromCart(item.productId)} style={styles.removeBtn}>
                    <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          <View>
            <TouchableOpacity style={styles.continueShopping} activeOpacity={0.9} onPress={() => router.push('/(profile)/home')}>
              <Ionicons name="arrow-back-outline" size={16} color="#22313F" />
              <Text style={styles.continueShoppingText}>Continue shopping</Text>
            </TouchableOpacity>

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              {[
                { label: t.subtotal,     val: `ETB ${subtotalETB.toLocaleString()}` },
                { label: t.shipping,     val: shipping === 0 ? 'Free' : `ETB ${shipping}` },
                { label: t.platformFee,  val: `ETB ${fee.toLocaleString()}` },
              ].map(row => (
                <View key={row.label} style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{row.label}</Text>
                  <Text style={[styles.summaryVal, row.label === t.shipping && shipping === 0 && { color: Colors.success }]}>{row.val}</Text>
                </View>
              ))}
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>{t.total}</Text>
                <Text style={styles.totalVal}>ETB {total.toLocaleString()}</Text>
              </View>
              {shipping === 0 && (
                <View style={styles.freeBanner}>
                  <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                  <Text style={styles.freeTxt}>{t.freeShipping}</Text>
                </View>
              )}
            </View>
          </View>
        }
      />

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + -30 }]}>
        <Btn
          title={t.checkout}
          onPress={() => router.push('/(profile)/checkout')}
          size="lg"
          variant="secondary"
          style={styles.checkoutBtn}
          textStyle={styles.checkoutBtnText}
        />
      </View>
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
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#13202A',
  },
  headerSubtitle: {
    marginTop: 3,
    fontSize: 13,
    color: '#73848E',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0E8E84',
  },
  card: { flexDirection: 'row', gap: 12, backgroundColor: Colors.white, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#E8EEF2' },
  imageWrap: {
    width: 78,
    height: 78,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#EEF3F5',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1 },
  itemTitle: { fontSize: 14, fontWeight: '700', color: Colors.gray800, marginBottom: 6 },
  itemPrice: { fontSize: 16, fontWeight: '800', color: '#13202A', marginBottom: 4 },
  itemMeta: { fontSize: 12, color: '#6C7F8C', marginBottom: 10 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qty: { fontSize: 15, fontWeight: '700', color: Colors.gray900, minWidth: 20, textAlign: 'center' },
  removeBtn: { marginLeft: 'auto' },
  continueShopping: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
    paddingVertical: 10,
    marginTop: 8,
    marginBottom: 6,
  },
  continueShoppingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#22313F',
  },
  summary: { backgroundColor: Colors.white, borderRadius: 18, padding: 16, marginTop: 8, borderWidth: 1, borderColor: '#E8EEF2' },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: Colors.gray900, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: Colors.gray500 },
  summaryVal:   { fontSize: 14, color: Colors.gray800, fontWeight: '500' },
  totalRow: { borderTopWidth: 1, borderTopColor: Colors.gray100, paddingTop: 12, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: Colors.gray900 },
  totalVal:   { fontSize: 18, fontWeight: '800', color: Colors.primary },
  freeBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.successLight, borderRadius: 8, padding: 8, marginTop: 8 },
  freeTxt: { fontSize: 12, color: Colors.success, fontWeight: '600' },
  bottomBar: { backgroundColor: Colors.white, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E8EEF2' },
  emptyBrowseBtn: {
    backgroundColor: '#10202B',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 28,
  },
  emptyBrowseBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  checkoutBtn: {
    flex: 1,
    backgroundColor: '#10202B',
    borderRadius: 18,
    paddingVertical: 16,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
