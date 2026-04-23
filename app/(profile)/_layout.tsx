import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Text, StyleSheet, BackHandler, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../../src/context/AppContext';
import { useLang } from '../../src/context/LanguageContext';
import { Fonts } from '../../src/constants/typography';

export default function ProfileLayout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const navigation = useNavigation();
  const { user, isAuthLoading, cartCount } = useApp();
  const { t } = useLang();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.replace('/onboarding');
    }
  }, [isAuthLoading, user, router]);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (navigation.canGoBack()) {
        navigation.goBack();
        return true;
      }
      return false;
    });

    return () => {
      subscription.remove();
    };
  }, [navigation]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#111C25',
        tabBarInactiveTintColor: '#7F96A6',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E8EEF1',
          height: 76 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingHorizontal: 4,
        },
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: Fonts.regular,
          lineHeight: 12,
          marginTop: 0,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
      }}
    >
        <Tabs.Screen
          name="home"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'storefront' : 'storefront-outline'} size={26} color={color} />,
            tabBarLabel: ({ focused, color }) => (
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive, { color }]}>{t.home}</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Chat',
            tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'} size={24} color={color} />,
            tabBarLabel: ({ focused, color }) => (
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive, { color }]}>{t.chat}</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="sell"
          options={{
            title: 'Sell',
            tabBarIcon: ({ color }) => <Ionicons name="add-outline" size={28} color={color} />,
            tabBarLabel: ({ focused, color }) => (
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive, { color }]}>{t.sell}</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            title: 'Cart',
            tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'cart' : 'cart-outline'} size={24} color={color} />,
            tabBarBadge: cartCount > 0 ? (cartCount > 99 ? '99+' : cartCount) : undefined,
            tabBarBadgeStyle: {
              backgroundColor: '#0E8E84',
              color: '#FFFFFF',
              fontSize: 10,
              fontFamily: Fonts.bold,
            },
            tabBarLabel: ({ focused, color }) => (
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive, { color }]}>Cart</Text>
            ),
          }}
        />
        <Tabs.Screen name="orders/index" options={{ href: null }} />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'You',
            tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={26} color={color} />,
            tabBarLabel: ({ focused, color }) => (
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive, { color }]}>{t.you}</Text>
            ),
          }}
        />
        {/* Hidden screens (not tabs) */}
        <Tabs.Screen name="products/[id]"  options={{ href: null }} />
        <Tabs.Screen name="products/index" options={{ href: null }} />
        <Tabs.Screen name="favorites"      options={{ href: null }} />
        <Tabs.Screen name="chart"          options={{ href: null }} />
        <Tabs.Screen name="offer/[id]"     options={{ href: null }} />
        <Tabs.Screen name="orders/[id]"    options={{ href: null }} />
        <Tabs.Screen name="checkout"       options={{ href: null }} />
        <Tabs.Screen name="disputes"       options={{ href: null }} />
        <Tabs.Screen name="purchases"      options={{ href: null }} />
        <Tabs.Screen name="activity"       options={{ href: null }} />
        <Tabs.Screen name="sales"          options={{ href: null }} />
        <Tabs.Screen name="listings/[id]"  options={{ href: null }} />
        <Tabs.Screen name="listing-edit/[id]" options={{ href: null }} />
        <Tabs.Screen name="listing-edit/price/[id]" options={{ href: null }} />
        <Tabs.Screen name="listing-edit/photos/[id]" options={{ href: null }} />
        <Tabs.Screen name="listing-edit/location/[id]" options={{ href: null }} />
        <Tabs.Screen name="sold-items"     options={{ href: null }} />
        <Tabs.Screen name="sold-items/[id]" options={{ href: null }} />
        <Tabs.Screen name="draft-listings" options={{ href: null }} />
        <Tabs.Screen name="draft-listings/[id]" options={{ href: null }} />
        <Tabs.Screen name="listing-performance" options={{ href: null }} />
        <Tabs.Screen name="recently-viewed" options={{ href: null }} />
        <Tabs.Screen name="wallet"         options={{ href: null }} />
        <Tabs.Screen name="wallet-details" options={{ href: null }} />
        <Tabs.Screen name="payment-methods" options={{ href: null }} />
        <Tabs.Screen name="add-payment-method" options={{ href: null }} />
        <Tabs.Screen name="add-telebirr-method" options={{ href: null }} />
        <Tabs.Screen name="add-cbebirr-method" options={{ href: null }} />
        <Tabs.Screen name="add-card-method" options={{ href: null }} />
        <Tabs.Screen name="add-bank-account-method" options={{ href: null }} />
        <Tabs.Screen name="edit-telebirr-method" options={{ href: null }} />
        <Tabs.Screen name="edit-cbebirr-method" options={{ href: null }} />
        <Tabs.Screen name="edit-card-method" options={{ href: null }} />
        <Tabs.Screen name="edit-bank-account-method" options={{ href: null }} />
        <Tabs.Screen name="transactions" options={{ href: null }} />
        <Tabs.Screen name="transactions/[id]" options={{ href: null }} />
        <Tabs.Screen name="refunds" options={{ href: null }} />
        <Tabs.Screen name="refunds/[id]" options={{ href: null }} />
        <Tabs.Screen name="payouts" options={{ href: null }} />
        <Tabs.Screen name="payouts/[id]" options={{ href: null }} />
        <Tabs.Screen name="saved-addresses" options={{ href: null }} />
        <Tabs.Screen name="add-address" options={{ href: null }} />
        <Tabs.Screen name="edit-address/[id]" options={{ href: null }} />
        <Tabs.Screen name="address/[id]" options={{ href: null }} />
        <Tabs.Screen name="delivery-preferences" options={{ href: null }} />
        <Tabs.Screen name="pickup-locations" options={{ href: null }} />
        <Tabs.Screen name="verification"   options={{ href: null }} />
        <Tabs.Screen name="phone-verification" options={{ href: null }} />
        <Tabs.Screen name="otp-verification" options={{ href: null }} />
        <Tabs.Screen name="phone-verification-success" options={{ href: null }} />
        <Tabs.Screen name="identity-verification" options={{ href: null }} />
        <Tabs.Screen name="reviews-ratings" options={{ href: null }} />
        <Tabs.Screen name="safety-center" options={{ href: null }} />
        <Tabs.Screen name="blocked-users" options={{ href: null }} />
        <Tabs.Screen name="report-history" options={{ href: null }} />
        <Tabs.Screen name="impact"         options={{ href: null }} />
        <Tabs.Screen name="club"           options={{ href: null }} />
        <Tabs.Screen name="settings"       options={{ href: null }} />
        <Tabs.Screen name="account-settings" options={{ href: null }} />
        <Tabs.Screen name="notification-settings" options={{ href: null }} />
        <Tabs.Screen name="language-settings" options={{ href: null }} />
        <Tabs.Screen name="privacy-settings" options={{ href: null }} />
        <Tabs.Screen name="security-settings" options={{ href: null }} />
        <Tabs.Screen name="settings-profile" options={{ href: null }} />
        <Tabs.Screen name="settings-account-type" options={{ href: null }} />
        <Tabs.Screen name="settings-suggestions" options={{ href: null }} />
        <Tabs.Screen name="settings-security" options={{ href: null }} />
        <Tabs.Screen name="settings-addresses" options={{ href: null }} />
        <Tabs.Screen name="settings-notifications" options={{ href: null }} />
        <Tabs.Screen name="settings-legal" options={{ href: null }} />
        <Tabs.Screen name="support"        options={{ href: null }} />
        <Tabs.Screen name="help"           options={{ href: null }} />
        <Tabs.Screen name="faq"            options={{ href: null }} />
        <Tabs.Screen name="contact-support" options={{ href: null }} />
        <Tabs.Screen name="report-problem" options={{ href: null }} />
        <Tabs.Screen name="ticket/[id]"    options={{ href: null }} />
        <Tabs.Screen name="profile-edit"   options={{ href: null }} />
        <Tabs.Screen name="profile-preview" options={{ href: null }} />
        <Tabs.Screen name="seller/[id]" options={{ href: null }} />
        <Tabs.Screen name="nearby-map"     options={{ href: null }} />
        <Tabs.Screen name="sell-location-picker" options={{ href: null }} />
        <Tabs.Screen name="delivery-admin" options={{ href: null }} />
        <Tabs.Screen name="rider-orders"   options={{ href: null }} />
        <Tabs.Screen name="orders/tracking" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 11,
    color: '#7F96A6',
    fontFamily: Fonts.regular,
  },
  tabLabelActive: {
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
});
