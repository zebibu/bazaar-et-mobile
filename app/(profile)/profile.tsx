import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../../src/context/AppContext';
import { useLang } from '../../src/context/LanguageContext';
import { Fonts } from '../../src/constants/typography';
import { MenuItemRow } from '../../src/components/account/MenuItemRow';
import { ProfileHeader } from '../../src/components/account/ProfileHeader';
import { SectionCard } from '../../src/components/account/SectionCard';
import { StatsCard } from '../../src/components/account/StatsCard';
import { activityApi, ordersApi, productsApi, type Order, type ProductListItem } from '../../src/services/api';
import { mapListingStatus } from '../../src/features/account/liveMappers';
import type { ActivityEntry } from '../../src/features/account/types';

export default function YouScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useApp();
  const { t } = useLang();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [myListings, setMyListings] = useState<ProductListItem[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [activityItems, setActivityItems] = useState<ActivityEntry[]>([]);
  const memberSince = user?.createdAt ? new Date(user.createdAt).getFullYear() : 2024;
  const accountTypeLabel = user?.accountType === 'shop_owner' ? 'Shop owner' : 'Personal account';
  const publicArea = user?.shopLandmark || user?.shopSubcity || user?.shopCity || 'Addis Ababa';
  const profileTitle = user?.accountType === 'shop_owner'
    ? (user?.shopName || user?.name || 'Bazaar shop')
    : (user?.name || 'Bazaar user');
  const subtitle = `${accountTypeLabel} · Member since ${memberSince}`;
  const profileMeta = user?.accountType === 'shop_owner'
    ? `Public shop area: ${publicArea}`
    : `Marketplace area: ${publicArea}`;
  const quickOverview = user?.accountType === 'shop_owner'
    ? 'Manage your shop identity, active listings, orders, and public seller presence from one place.'
    : 'Track saved items, orders, delivery details, and your personal marketplace activity from one place.';

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!user) return;
        const [listingsRes, ordersRes, activityRes] = await Promise.all([
          productsApi.list({ sellerId: user.id, limit: 100 }),
          ordersApi.list({ role: 'buyer', limit: '100' }),
          activityApi.list(user.id),
        ]);

        if (!active) return;
        if (listingsRes.success && Array.isArray(listingsRes.data)) setMyListings(listingsRes.data);
        if (ordersRes.success && Array.isArray(ordersRes.data)) setMyOrders(ordersRes.data);
        if (activityRes.success && Array.isArray(activityRes.data)) setActivityItems(activityRes.data);
      })();
      return () => {
        active = false;
      };
    }, [user]),
  );

  const activeListingsCount = useMemo(
    () => myListings.filter((item) => mapListingStatus(item.status) === 'active').length,
    [myListings],
  );
  const soldItemsCount = useMemo(
    () => myListings.filter((item) => mapListingStatus(item.status) === 'sold').length,
    [myListings],
  );

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace('/(auth)/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={{ height: insets.top, backgroundColor: '#FFFFFF' }} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        <View style={styles.hero}>
          <View style={styles.heroOrbLarge} />
          <View style={styles.heroOrbSmall} />
          <Text style={styles.heroLabel}>{t.yourBazaar}</Text>
          <Text style={styles.heroHeading}>{user?.accountType === 'shop_owner' ? 'Run your shop' : 'Your marketplace hub'}</Text>
          <Text style={styles.heroSubcopy}>{quickOverview}</Text>
          <TouchableOpacity style={styles.editPill} activeOpacity={0.92} onPress={() => router.push('/(profile)/profile-edit')}>
            <Ionicons name="create-outline" size={16} color="#FFFFFF" />
            <Text style={styles.editPillText}>{t.editProfile}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <ProfileHeader
            name={profileTitle}
            subtitle={subtitle}
            meta={profileMeta}
            badge={accountTypeLabel}
            rating={user?.ratingAverage}
            verified
            avatarUrl={user?.avatarUrl}
          />

          <View style={styles.overviewCard}>
            <View style={styles.overviewTop}>
              <View style={styles.overviewTextWrap}>
                <Text style={styles.overviewLabel}>Profile overview</Text>
                <Text style={styles.overviewTitle}>
                  {user?.accountType === 'shop_owner' ? 'Shop and account center' : 'Personal account center'}
                </Text>
              </View>
              <View style={styles.overviewPill}>
                <Ionicons name={user?.accountType === 'shop_owner' ? 'storefront-outline' : 'person-outline'} size={16} color="#0E8E84" />
                <Text style={styles.overviewPillText}>{accountTypeLabel}</Text>
              </View>
            </View>
            <Text style={styles.overviewCopy}>{quickOverview}</Text>
            <View style={styles.overviewMetaRow}>
              <View style={styles.overviewMetaChip}>
                <Ionicons name="location-outline" size={15} color="#5F717C" />
                <Text style={styles.overviewMetaText}>{publicArea}</Text>
              </View>
              <View style={styles.overviewMetaChip}>
                <Ionicons name="shield-checkmark-outline" size={15} color="#5F717C" />
                <Text style={styles.overviewMetaText}>{user?.isVerified ? 'Verified account' : 'Verification pending'}</Text>
              </View>
            </View>
          </View>

          <View style={styles.profileActions}>
            <TouchableOpacity activeOpacity={0.92} style={styles.previewButton} onPress={() => router.push('/(profile)/profile-preview')}>
              <Ionicons name="person-circle-outline" size={18} color="#0E8E84" />
              <Text style={styles.previewButtonText}>{t.publicProfilePreview}</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.92} style={styles.previewButton} onPress={() => router.push('/(profile)/reviews-ratings')}>
              <Ionicons name="star-outline" size={18} color="#0E8E84" />
              <Text style={styles.previewButtonText}>{t.reviewsAndRatings}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            <StatsCard label="Active listings" value={String(activeListingsCount)} accent="#0E8E84" />
            <StatsCard label="Sold items" value={String(soldItemsCount)} accent="#E0872D" />
            <StatsCard label="Activity" value={String(activityItems.length)} accent="#3B5CCC" />
          </View>

          <SectionCard title={t.selling} padded={false}>
            <MenuItemRow icon="albums-outline" label="My Listings" subtitle="Active items, edits, views, and shares" onPress={() => router.push('/(profile)/sales')} />
          </SectionCard>

          <SectionCard title={t.ordersAndActivity} padded={false}>
            <MenuItemRow icon="bag-handle-outline" label={t.orders} subtitle={`${myOrders.length} purchases with tracking, payment summary, and seller chat.`} onPress={() => router.push('/(profile)/purchases')} />
            <MenuItemRow icon="pulse-outline" label="Activity" subtitle="Recent listing and purchase events from your marketplace account." onPress={() => router.push('/(profile)/activity')} />
            <MenuItemRow icon="heart-outline" label={t.savedFavorites} subtitle="Saved products ready for comparison later" onPress={() => router.push('/(profile)/favorites')} />
            <MenuItemRow icon="time-outline" label={t.recentlyViewed} subtitle="Quick access to products you opened before" onPress={() => router.push('/(profile)/recently-viewed')} />
          </SectionCard>

          <SectionCard title={t.payments} padded={false}>
            <MenuItemRow icon="wallet-outline" label={t.wallet} subtitle="Available balance, pending ETB, and quick actions" onPress={() => router.push('/(profile)/wallet')} />
            <MenuItemRow icon="card-outline" label={t.paymentMethods} subtitle="Telebirr, CBE Birr, Chapa / card, and bank accounts" onPress={() => router.push('/(profile)/payment-methods')} />
          </SectionCard>

          <SectionCard title={t.deliveryAddresses} padded={false}>
            <MenuItemRow icon="location-outline" label={t.savedAddresses} subtitle="Home, work, and checkout-ready address book" onPress={() => router.push('/(profile)/saved-addresses')} />
          </SectionCard>

          <SectionCard title={t.trustVerification} padded={false}>
            <MenuItemRow icon="shield-checkmark-outline" label={t.trustCenter} subtitle="Summary of phone, identity, reviews, and safety" onPress={() => router.push('/(profile)/verification')} />
          </SectionCard>

          <SectionCard title={t.support} padded={false}>
            <MenuItemRow icon="help-buoy-outline" label={t.helpCenter} subtitle="Marketplace help categories and guided support" onPress={() => router.push('/(profile)/support')} />
          </SectionCard>

          <SectionCard title={t.settings} padded={false}>
            <MenuItemRow icon="settings-outline" label={t.allSettings} subtitle="Open the full settings hub for account, privacy, and marketplace preferences" onPress={() => router.push('/(profile)/settings')} />
          </SectionCard>

          <TouchableOpacity activeOpacity={0.9} style={styles.logoutButton} onPress={handleLogout} disabled={isLoggingOut}>
            <Ionicons name="log-out-outline" size={20} color="#C54444" />
            <Text style={styles.logoutButtonText}>{isLoggingOut ? '...' : t.logOut}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FA',
  },
  content: {
    backgroundColor: '#F5F8FA',
  },
  hero: {
    height: 176,
    backgroundColor: '#0E8E84',
    paddingHorizontal: 18,
    paddingTop: 18,
    overflow: 'hidden',
  },
  heroOrbLarge: {
    position: 'absolute',
    right: -56,
    top: 38,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroOrbSmall: {
    position: 'absolute',
    right: 34,
    top: 82,
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroLabel: {
    fontSize: 14,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.78)',
    fontFamily: Fonts.medium,
  },
  heroHeading: {
    marginTop: 10,
    fontSize: 32,
    lineHeight: 36,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    letterSpacing: -0.8,
  },
  heroSubcopy: {
    marginTop: 8,
    maxWidth: '82%',
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.82)',
    fontFamily: Fonts.regular,
  },
  editPill: {
    marginTop: 14,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  editPillText: {
    fontSize: 13,
    lineHeight: 16,
    color: '#FFFFFF',
    fontFamily: Fonts.medium,
  },
  body: {
    marginTop: -42,
    paddingHorizontal: 18,
  },
  overviewCard: {
    marginTop: 14,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 18,
    shadowColor: '#102A43',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  overviewTop: {
    gap: 10,
  },
  overviewTextWrap: {
    minWidth: 0,
  },
  overviewLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: '#7A8B95',
    fontFamily: Fonts.medium,
    textTransform: 'uppercase',
  },
  overviewTitle: {
    marginTop: 4,
    fontSize: 20,
    lineHeight: 24,
    color: '#17242E',
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
  overviewPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F7F4',
  },
  overviewPillText: {
    fontSize: 12,
    lineHeight: 15,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  overviewCopy: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: '#667782',
    fontFamily: Fonts.regular,
  },
  overviewMetaRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  overviewMetaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#F3F7F9',
  },
  overviewMetaText: {
    fontSize: 12,
    lineHeight: 15,
    color: '#5F717C',
    fontFamily: Fonts.medium,
  },
  profileActions: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  previewButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 16,
    backgroundColor: '#E8F7F4',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  previewButtonText: {
    fontSize: 13,
    lineHeight: 16,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
  },
  statsRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 12,
  },
  logoutButton: {
    marginTop: 22,
    minHeight: 54,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0D9D9',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#102A43',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  logoutButtonText: {
    fontSize: 16,
    lineHeight: 20,
    color: '#C54444',
    fontFamily: Fonts.medium,
  },
});
