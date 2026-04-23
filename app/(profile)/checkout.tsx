import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '../../src/constants/colors';
import { Fonts } from '../../src/constants/typography';
import { useApp } from '../../src/context/AppContext';
import { deliveryApi } from '../../src/features/delivery/services/deliveryApi';
import type { SavedAddress } from '../../src/features/account/types';
import type { EthiopiaDeliveryMethod, ShippingQuote } from '../../src/features/delivery/types';
import { activityApi, addressApi, chatApi, ordersApi, paymentsApi, productsApi, type ProductDetail, type ProductListItem } from '../../src/services/api';
import { makeActivityEntry } from '../../src/features/account/liveMappers';
import { useSingleStepBack } from '../../src/hooks/useSingleStepBack';
import { formatETB } from '../../src/utils/formatETB';

type DeliveryMethod = 'bus_delivery' | 'local_courier';
type PaymentMethod = 'telebirr' | 'cbe_birr' | 'amole' | 'chapa_card' | 'bank_transfer';
type ScreenMode = 'checkout' | 'address' | 'pickup' | 'payment' | 'success';
type PickupProvider = 'all' | 'ethiopost' | 'selam_bus' | 'go_express' | 'dhl_ethiopia' | 'eshi_express';
type EthiopiaPlace = {
  name: string;
  lat: number;
  lng: number;
  city: string;
};

const DELIVERY_OPTIONS: Array<{
  id: DeliveryMethod;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  description?: string;
}> = [
  { id: 'bus_delivery', title: 'Ship to pick-up point', icon: 'business-outline', description: 'Collect from a staffed office or station when the parcel arrives.' },
  { id: 'local_courier', title: 'Ship to home', icon: 'home-outline', description: 'Deliver to your address with a local rider or delivery office.' },
];

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  badge?: string;
  tint?: string;
}> = [
  { id: 'telebirr', title: 'telebirr', subtitle: 'Pay instantly with your Ethio telecom mobile wallet', badge: 'telebirr', tint: '#15B8A6' },
  { id: 'cbe_birr', title: 'CBE Birr', subtitle: 'Pay with Commercial Bank of Ethiopia mobile money', badge: 'CBE', tint: '#1F7AE0' },
  { id: 'amole', title: 'Amole', subtitle: 'Use Amole wallet and bank-linked payment services', badge: 'Amole', tint: '#F2B318' },
  { id: 'chapa_card', title: 'Card / Chapa', subtitle: 'Use bank cards through an Ethiopian-friendly gateway', icon: 'card-outline', tint: '#28323C' },
  { id: 'bank_transfer', title: 'Bank transfer', subtitle: 'Transfer to a verified settlement account', icon: 'swap-horizontal-outline', tint: '#4D5F6B' },
];

const PICKUP_PROVIDER_OPTIONS: Array<{ id: PickupProvider; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'ethiopost', label: 'Ethiopost' },
  { id: 'selam_bus', label: 'Selam Bus' },
  { id: 'dhl_ethiopia', label: 'DHL' },
];

const PICKUP_POINTS = [
  { id: 'pick-1', label: 'Ethiopost Piassa Branch', provider: 'ethiopost' as const, price: 120, x: '24%', y: '26%', lat: 9.0351, lng: 38.7469, city: 'Addis Ababa', subcity: 'Arada' },
  { id: 'pick-2', label: 'Ethiopost Bole Branch', provider: 'ethiopost' as const, price: 80, x: '51%', y: '34%', lat: 8.9895, lng: 38.7870, city: 'Addis Ababa', subcity: 'Bole' },
  { id: 'pick-3', label: 'Selam Bus Megenagna', provider: 'selam_bus' as const, price: 120, x: '63%', y: '58%', lat: 9.0108, lng: 38.8155, city: 'Addis Ababa', subcity: 'Yeka' },
  { id: 'pick-4', label: 'Go Express Delivery Mexico Hub', provider: 'go_express' as const, price: 120, x: '35%', y: '69%', lat: 9.0102, lng: 38.7377, city: 'Addis Ababa', subcity: 'Kirkos' },
  { id: 'pick-5', label: 'Ethiopost Saris Hub', provider: 'ethiopost' as const, price: 180, x: '42%', y: '84%', lat: 8.9567, lng: 38.7635, city: 'Addis Ababa', subcity: 'Nifas Silk-Lafto' },
  { id: 'pick-6', label: 'Selam Bus Merkato Terminal', provider: 'selam_bus' as const, price: 120, x: '18%', y: '44%', lat: 9.0256, lng: 38.7417, city: 'Addis Ababa', subcity: 'Addis Ketema' },
  { id: 'pick-6b', label: 'DHL Ethiopia Bole Office', provider: 'dhl_ethiopia' as const, price: 180, x: '56%', y: '31%', lat: 8.9924, lng: 38.7897, city: 'Addis Ababa', subcity: 'Bole' },
  { id: 'pick-6c', label: 'Eshi Express Kazanchis Office', provider: 'eshi_express' as const, price: 120, x: '31%', y: '48%', lat: 9.0223, lng: 38.7619, city: 'Addis Ababa', subcity: 'Kirkos' },
  { id: 'pick-7', label: 'Dire Dawa Branch Post Office', provider: 'ethiopost' as const, price: 180, x: '18%', y: '32%', lat: 9.6009, lng: 41.8501, city: 'Dire Dawa', subcity: 'Central Dire Dawa' },
  { id: 'pick-8', label: 'Dire Dawa University Post Office', provider: 'ethiopost' as const, price: 180, x: '25%', y: '38%', lat: 9.6037, lng: 41.8661, city: 'Dire Dawa', subcity: 'University Area' },
  { id: 'pick-9', label: 'Harar Kombolcha Post Office', provider: 'ethiopost' as const, price: 180, x: '76%', y: '24%', lat: 9.3149, lng: 42.1167, city: 'Harar', subcity: 'Kombolcha' },
  { id: 'pick-10', label: 'Selam Bus Harar Office', provider: 'selam_bus' as const, price: 180, x: '79%', y: '29%', lat: 9.3111, lng: 42.1278, city: 'Harar', subcity: 'Harar Center' },
  { id: 'pick-11', label: 'Adama Branch Post Office', provider: 'ethiopost' as const, price: 180, x: '61%', y: '72%', lat: 8.5414, lng: 39.2680, city: 'Adama', subcity: 'Adama Center' },
  { id: 'pick-12', label: 'Go Express Delivery Adama Station', provider: 'go_express' as const, price: 180, x: '66%', y: '77%', lat: 8.5480, lng: 39.2762, city: 'Adama', subcity: 'Bus Terminal' },
  { id: 'pick-13', label: 'Hawassa Zone Branch Post Office', provider: 'ethiopost' as const, price: 180, x: '42%', y: '90%', lat: 7.0621, lng: 38.4763, city: 'Hawassa', subcity: 'Hawassa Center' },
  { id: 'pick-14', label: 'Hawassa University Post Office', provider: 'ethiopost' as const, price: 180, x: '46%', y: '94%', lat: 7.0554, lng: 38.4957, city: 'Hawassa', subcity: 'University Area' },
  { id: 'pick-15', label: 'Bahir Dar Branch Post Office', provider: 'ethiopost' as const, price: 180, x: '8%', y: '10%', lat: 11.5742, lng: 37.3614, city: 'Bahir Dar', subcity: 'Bahir Dar Center' },
  { id: 'pick-16', label: 'Bahir Dar University Post Office', provider: 'ethiopost' as const, price: 180, x: '12%', y: '14%', lat: 11.5971, lng: 37.3908, city: 'Bahir Dar', subcity: 'University Area' },
  { id: 'pick-17', label: 'Selam Bus Dire Dawa Office', provider: 'selam_bus' as const, price: 180, x: '22%', y: '28%', lat: 9.6026, lng: 41.8577, city: 'Dire Dawa', subcity: 'Bus Terminal' },
  { id: 'pick-18', label: 'Ethiopost Mekelle Branch', provider: 'ethiopost' as const, price: 180, x: '38%', y: '8%', lat: 13.4967, lng: 39.4753, city: 'Mekelle', subcity: 'Mekelle Center' },
  { id: 'pick-19', label: 'Ethiopost Jimma Branch', provider: 'ethiopost' as const, price: 180, x: '2%', y: '72%', lat: 7.6731, lng: 36.8344, city: 'Jimma', subcity: 'Jimma Center' },
  { id: 'pick-20', label: 'DHL Ethiopia Hawassa Office', provider: 'dhl_ethiopia' as const, price: 180, x: '49%', y: '88%', lat: 7.0504, lng: 38.4930, city: 'Hawassa', subcity: 'Hawassa Center' },
  { id: 'pick-21', label: 'Eshi Express Bahir Dar Office', provider: 'eshi_express' as const, price: 180, x: '14%', y: '18%', lat: 11.5931, lng: 37.3882, city: 'Bahir Dar', subcity: 'Bahir Dar Center' },
  { id: 'pick-22', label: 'Ethiopost Semera Branch', provider: 'ethiopost' as const, price: 180, x: '55%', y: '18%', lat: 11.7881, lng: 41.0058, city: 'Semera', subcity: 'Semera Center' },
  { id: 'pick-23', label: 'Selam Bus Jijiga Station', provider: 'selam_bus' as const, price: 180, x: '91%', y: '32%', lat: 9.3501, lng: 42.8008, city: 'Jijiga', subcity: 'Jijiga Center' },
  { id: 'pick-24', label: 'Ethiopost Assosa Branch', provider: 'ethiopost' as const, price: 180, x: '3%', y: '40%', lat: 10.0667, lng: 34.5333, city: 'Assosa', subcity: 'Assosa Center' },
  { id: 'pick-25', label: 'Ethiopost Gambella Branch', provider: 'ethiopost' as const, price: 180, x: '1%', y: '86%', lat: 8.2472, lng: 34.5892, city: 'Gambella', subcity: 'Gambella Center' },
  { id: 'pick-26', label: 'Ethiopost Arba Minch Branch', provider: 'ethiopost' as const, price: 180, x: '27%', y: '97%', lat: 6.0370, lng: 37.5495, city: 'Arba Minch', subcity: 'Arba Minch Center' },
  { id: 'pick-27', label: 'Ethiopost Hosaena Branch', provider: 'ethiopost' as const, price: 180, x: '29%', y: '84%', lat: 7.5500, lng: 37.8500, city: 'Hosaena', subcity: 'Hosaena Center' },
  { id: 'pick-28', label: 'Ethiopost Bonga Branch', provider: 'ethiopost' as const, price: 180, x: '10%', y: '80%', lat: 7.2700, lng: 36.2400, city: 'Bonga', subcity: 'Bonga Center' },
  { id: 'pick-29', label: 'DHL Ethiopia Adama Office', provider: 'dhl_ethiopia' as const, price: 180, x: '68%', y: '74%', lat: 8.5557, lng: 39.2704, city: 'Adama', subcity: 'Adama Center' },
  { id: 'pick-30', label: 'Eshi Express Dire Dawa Office', provider: 'eshi_express' as const, price: 180, x: '20%', y: '35%', lat: 9.6048, lng: 41.8600, city: 'Dire Dawa', subcity: 'Sabian' },
];

const ESCROW_RATE = 0.05;
const ADDIS_CENTER = { lat: 8.9806, lng: 38.7578, city: 'Addis Ababa', subcity: 'Bole' };
const ETHIOPIA_CENTER = { lat: 9.145, lng: 40.4897 };
const ETHIOPIA_PLACES: EthiopiaPlace[] = [
  { name: 'Addis Ababa', city: 'Addis Ababa', lat: 8.9806, lng: 38.7578 },
  { name: 'Bole', city: 'Addis Ababa', lat: 8.9981, lng: 38.7869 },
  { name: 'Megenagna', city: 'Addis Ababa', lat: 9.0108, lng: 38.8155 },
  { name: 'Piassa', city: 'Addis Ababa', lat: 9.0351, lng: 38.7469 },
  { name: 'Merkato', city: 'Addis Ababa', lat: 9.0256, lng: 38.7417 },
  { name: 'Mexico', city: 'Addis Ababa', lat: 9.0102, lng: 38.7377 },
  { name: 'Saris', city: 'Addis Ababa', lat: 8.9567, lng: 38.7635 },
  { name: 'Dire Dawa', city: 'Dire Dawa', lat: 9.6009, lng: 41.8501 },
  { name: 'Harar', city: 'Harar', lat: 9.3149, lng: 42.1167 },
  { name: 'Adama', city: 'Adama', lat: 8.5414, lng: 39.2680 },
  { name: 'Hawassa', city: 'Hawassa', lat: 7.0621, lng: 38.4763 },
  { name: 'Bahir Dar', city: 'Bahir Dar', lat: 11.5742, lng: 37.3614 },
  { name: 'Mekelle', city: 'Mekelle', lat: 13.4967, lng: 39.4753 },
  { name: 'Jimma', city: 'Jimma', lat: 7.6731, lng: 36.8344 },
  { name: 'Semera', city: 'Semera', lat: 11.7881, lng: 41.0058 },
  { name: 'Jijiga', city: 'Jijiga', lat: 9.3501, lng: 42.8008 },
  { name: 'Assosa', city: 'Assosa', lat: 10.0667, lng: 34.5333 },
  { name: 'Gambella', city: 'Gambella', lat: 8.2472, lng: 34.5892 },
  { name: 'Arba Minch', city: 'Arba Minch', lat: 6.0370, lng: 37.5495 },
  { name: 'Hosaena', city: 'Hosaena', lat: 7.5500, lng: 37.8500 },
  { name: 'Bonga', city: 'Bonga', lat: 7.2700, lng: 36.2400 },
];

function getPickupProviderLabel(provider: PickupProvider | typeof PICKUP_POINTS[number]['provider']) {
  switch (provider) {
    case 'ethiopost':
      return 'Ethiopost';
    case 'selam_bus':
      return 'Selam Bus';
    case 'go_express':
      return 'Go Express Delivery';
    case 'dhl_ethiopia':
      return 'DHL Ethiopia';
    case 'eshi_express':
      return 'Eshi Express';
    default:
      return 'Pickup office';
  }
}

function getPickupProviderPhone(provider: typeof PICKUP_POINTS[number]['provider']) {
  switch (provider) {
    case 'ethiopost':
      return '+251 11 551 2020';
    case 'selam_bus':
      return '+251 11 156 3030';
    case 'go_express':
      return '+251 11 668 7070';
    case 'dhl_ethiopia':
      return '+251 11 518 1717';
    case 'eshi_express':
      return '+251 11 557 4545';
    default:
      return '+251 11 000 0000';
  }
}

function getPickupProviderHours(provider: typeof PICKUP_POINTS[number]['provider']) {
  switch (provider) {
    case 'ethiopost':
      return 'Mon-Sat, 8:00 AM - 6:00 PM';
    case 'selam_bus':
      return 'Daily, 6:00 AM - 8:00 PM';
    case 'go_express':
      return 'Mon-Sat, 8:30 AM - 7:00 PM';
    case 'dhl_ethiopia':
      return 'Mon-Fri, 8:00 AM - 5:30 PM';
    case 'eshi_express':
      return 'Mon-Sat, 8:00 AM - 6:30 PM';
    default:
      return 'Mon-Sat, 8:00 AM - 6:00 PM';
  }
}

function mapDeliveryMethod(method: DeliveryMethod): EthiopiaDeliveryMethod {
  switch (method) {
    case 'local_courier':
      return 'admin_rider_delivery';
    case 'bus_delivery':
    default:
      return 'third_party_courier';
  }
}

export default function CheckoutScreen() {
  const { productId, offerAmount, threadId } = useLocalSearchParams<{ productId?: string; offerAmount?: string; threadId?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, clearCart, showNotification, user } = useApp();

  const pickupMapRef = useRef<MapView | null>(null);
  const [screenMode, setScreenMode] = useState<ScreenMode>('checkout');
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [buyNowProduct, setBuyNowProduct] = useState<ProductDetail | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('bus_delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('telebirr');
  const [selectedPickupPointId, setSelectedPickupPointId] = useState(PICKUP_POINTS[0].id);
  const [pickupInfoVisible, setPickupInfoVisible] = useState(false);
  const [shippingQuote, setShippingQuote] = useState<ShippingQuote | null>(null);
  const [pickupSearch, setPickupSearch] = useState('');
  const [pickupProviderFilter, setPickupProviderFilter] = useState<PickupProvider>('all');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null);
  const [saveAsDefaultAddress, setSaveAsDefaultAddress] = useState(false);

  const [country, setCountry] = useState('Ethiopia');
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [streetAddress, setStreetAddress] = useState('');
  const [floorDoor, setFloorDoor] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState(user?.shopCity ?? 'Addis Ababa');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [telebirrNumber, setTelebirrNumber] = useState(user?.phone ?? '');
  const [cbeBirrNumber, setCbeBirrNumber] = useState(user?.phone ?? '');
  const [amoleNumber, setAmoleNumber] = useState(user?.phone ?? '');
  const [cardHolderName, setCardHolderName] = useState(user?.name ?? '');
  const [paymentEmail, setPaymentEmail] = useState(user?.email ?? '');
  const [bankName, setBankName] = useState('Commercial Bank of Ethiopia');
  const [transferReference, setTransferReference] = useState('');

  const applySavedAddress = (address: SavedAddress, options?: { closeScreen?: boolean }) => {
    setSelectedSavedAddressId(address.id);
    setSaveAsDefaultAddress(!!address.isDefault);
    setCountry(address.country || 'Ethiopia');
    setFullName(address.fullName ?? '');
    setPhone(address.phone ?? '');
    setCity(address.city ?? '');
    setStreetAddress([address.area, address.landmark].filter(Boolean).join(', ') || address.formattedAddress || address.street || '');
    setFloorDoor(address.street || '');
    setPostalCode(address.postalCode || '');
    setUserLocation({ lat: address.latitude, lng: address.longitude });
    if (options?.closeScreen) {
      setScreenMode('checkout');
    }
  };

  const loadSavedAddresses = React.useCallback(async () => {
    const res = await addressApi.list();
    if (!res.success || !res.data) return;
    setSavedAddresses(res.data);
    const defaultAddress = res.data.find((item) => item.isDefault) ?? res.data[0];
    if (!defaultAddress) return;
    setSelectedSavedAddressId((prev) => prev ?? defaultAddress.id);
    setSaveAsDefaultAddress(!!defaultAddress.isDefault);
    setFullName((prev) => prev || defaultAddress.fullName);
    setPhone((prev) => prev || defaultAddress.phone);
    setCountry((prev) => prev || defaultAddress.country || 'Ethiopia');
    setCity((prev) => prev || defaultAddress.city);
    setStreetAddress((prev) => prev || [defaultAddress.area, defaultAddress.landmark].filter(Boolean).join(', ') || defaultAddress.formattedAddress || '');
    setFloorDoor((prev) => prev || defaultAddress.street || '');
    setPostalCode((prev) => prev || defaultAddress.postalCode || '');
    setUserLocation((prev) => prev ?? { lat: defaultAddress.latitude, lng: defaultAddress.longitude });
  }, []);

  useEffect(() => {
    void loadSavedAddresses();
  }, [loadSavedAddresses]);

  useEffect(() => {
    let mounted = true;
    if (!productId) return;
    setLoadingProduct(true);
    productsApi.get(productId).then((res) => {
      if (!mounted) return;
      if (res.success && res.data) setBuyNowProduct(res.data);
      else showNotification('Could not load the product for checkout.', 'error');
      setLoadingProduct(false);
    });
    return () => {
      mounted = false;
    };
  }, [productId, showNotification]);

  const checkoutItems = useMemo(() => {
    if (buyNowProduct) {
      return [
        {
          productId: buyNowProduct.id,
          quantity: 1,
          product: buyNowProduct as unknown as ProductListItem,
        },
      ];
    }
    return cart;
  }, [buyNowProduct, cart]);

  const checkoutProduct = checkoutItems[0]?.product;
  const checkoutThumb = checkoutProduct?.images?.find?.((img: any) => img.isThumbnail)?.url ?? checkoutProduct?.images?.[0]?.url;
  const negotiatedAmount = offerAmount ? Number(offerAmount) : NaN;
  const subtotal = Number.isFinite(negotiatedAmount) && negotiatedAmount > 0
    ? negotiatedAmount
    : checkoutItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const protectionFee = Math.round(subtotal * ESCROW_RATE);
  const selectedPickupPoint = PICKUP_POINTS.find((point) => point.id === selectedPickupPointId) ?? PICKUP_POINTS[0];
  const filteredPickupPoints = useMemo(() => {
    const query = pickupSearch.trim().toLowerCase();
    const items = PICKUP_POINTS.filter((point) => {
      if (pickupProviderFilter !== 'all' && point.provider !== pickupProviderFilter) return false;
      if (!query) return true;
      return (
        point.label.toLowerCase().includes(query)
        || point.subcity.toLowerCase().includes(query)
        || point.city.toLowerCase().includes(query)
      );
    });
    return items.length ? items : PICKUP_POINTS;
  }, [pickupProviderFilter, pickupSearch]);
  const shippingFee = Number(shippingQuote?.deliveryFee ?? (deliveryMethod === 'bus_delivery' ? selectedPickupPoint.price : 180));
  const total = subtotal + protectionFee + shippingFee;
  const selectedPickupEta = shippingQuote?.eta ?? 'Delivery expected in 2-5 days';
  const pickupMapRegion = useMemo(() => {
    if (!pickupSearch.trim()) {
      return {
        latitude: ETHIOPIA_CENTER.lat,
        longitude: ETHIOPIA_CENTER.lng,
        latitudeDelta: 8.2,
        longitudeDelta: 8.2,
      };
    }
    const focusPoint = filteredPickupPoints.find((point) => point.id === selectedPickupPointId) ?? filteredPickupPoints[0];
    return {
      latitude: focusPoint?.lat ?? ETHIOPIA_CENTER.lat,
      longitude: focusPoint?.lng ?? ETHIOPIA_CENTER.lng,
      latitudeDelta: 0.06,
      longitudeDelta: 0.06,
    };
  }, [filteredPickupPoints, selectedPickupPointId]);

  useEffect(() => {
    if (screenMode !== 'pickup') return;
    setPickupInfoVisible(false);
    pickupMapRef.current?.animateToRegion(pickupMapRegion, 300);
  }, [pickupSearch, selectedPickupPointId, pickupMapRegion, screenMode]);

  const paymentProvider = useMemo(() => {
    switch (paymentMethod) {
      case 'telebirr': return 'telebirr';
      case 'cbe_birr': return 'cbe_birr';
      case 'amole': return 'amole';
      case 'chapa_card': return 'card';
      case 'bank_transfer': return 'bank_transfer';
      default: return 'card';
    }
  }, [paymentMethod]);

  useEffect(() => {
    let active = true;
    if (!checkoutProduct?.id) return;

    const buyerLocation =
      deliveryMethod === 'bus_delivery'
        ? { lat: selectedPickupPoint.lat, lng: selectedPickupPoint.lng, city: selectedPickupPoint.city, subcity: selectedPickupPoint.subcity }
        : { lat: userLocation?.lat ?? ADDIS_CENTER.lat, lng: userLocation?.lng ?? ADDIS_CENTER.lng, city: city || ADDIS_CENTER.city, subcity: ADDIS_CENTER.subcity };

    deliveryApi
      .quote({
        productId: checkoutProduct.id,
        buyerLat: buyerLocation.lat,
        buyerLng: buyerLocation.lng,
        buyerCity: buyerLocation.city,
        buyerSubcity: buyerLocation.subcity,
        sellerLat: checkoutProduct.pickupLat ?? ADDIS_CENTER.lat,
        sellerLng: checkoutProduct.pickupLng ?? ADDIS_CENTER.lng,
        sellerCity: checkoutProduct.city ?? ADDIS_CENTER.city,
        sellerSubcity: checkoutProduct.pickupSubcity ?? ADDIS_CENTER.subcity,
        weightKg: checkoutProduct.weightKg ?? 1,
        fragile: checkoutProduct.fragile ?? false,
        deliveryMethod: mapDeliveryMethod(deliveryMethod),
      })
      .then((quote) => {
        if (active) setShippingQuote(quote);
      })
      .catch(() => {
        if (active) setShippingQuote(null);
      });

    return () => {
      active = false;
    };
  }, [
    checkoutProduct?.id,
    checkoutProduct?.pickupLat,
    checkoutProduct?.pickupLng,
    checkoutProduct?.pickupSubcity,
    checkoutProduct?.city,
    checkoutProduct?.weightKg,
    checkoutProduct?.fragile,
    city,
    deliveryMethod,
    userLocation?.lat,
    userLocation?.lng,
    selectedPickupPoint.city,
    selectedPickupPoint.id,
    selectedPickupPoint.lat,
    selectedPickupPoint.lng,
    selectedPickupPoint.subcity,
  ]);

  const selectedSavedAddress = savedAddresses.find((item) => item.id === selectedSavedAddressId) ?? null;
  const manualAddressSummary = [streetAddress, floorDoor, city].filter(Boolean).join(', ');
  const addressSummary = selectedSavedAddress?.formattedAddress || manualAddressSummary;
  const closeOrBack = () => {
    if (screenMode === 'address' || screenMode === 'pickup' || screenMode === 'payment') {
      setScreenMode('checkout');
      return;
    }
    if (screenMode === 'success') {
      router.replace('/(profile)/purchases');
      return;
    }
    router.back();
  };

  useSingleStepBack(closeOrBack);

  const openAddressEditor = () => setScreenMode('address');
  const openPickupSelector = () => {
    setPickupInfoVisible(false);
    setScreenMode('pickup');
  };
  const openPaymentSelector = () => setScreenMode('payment');

  const destinationSummary = deliveryMethod === 'bus_delivery'
    ? `${selectedPickupPoint.label}, ${selectedPickupPoint.subcity}, ${selectedPickupPoint.city}`
    : (addressSummary || 'Choose where the rider should bring your order.');

  const destinationHint = deliveryMethod === 'bus_delivery'
    ? 'Pickup point selected for collection'
    : 'Delivery address for rider handoff';

  const deliveryEtaCopy = (method: DeliveryMethod) => {
    if (method === 'bus_delivery') return shippingQuote?.eta ?? 'Ready for pickup in 2-4 days';
    return shippingQuote?.eta ?? 'Arrives in 1-3 days';
  };

  const deliveryFeeCopy = (method: DeliveryMethod) => {
    if (method === 'bus_delivery') return formatETB(shippingQuote?.deliveryFee ?? selectedPickupPoint.price);
    return formatETB(shippingQuote?.deliveryFee ?? 180);
  };

  const deliveryTrustCopy = (method: DeliveryMethod) => {
    if (method === 'bus_delivery') return 'Use a staffed collection point with tracking and pickup confirmation.';
    return 'Best when you want a rider to bring the parcel directly to your home address.';
  };

  const searchPickupPlace = async () => {
    const query = pickupSearch.trim();
    if (!query) return;

    const localMatch = ETHIOPIA_PLACES.find((place) => {
      const q = query.toLowerCase();
      return place.name.toLowerCase() === q || place.city.toLowerCase() === q;
    }) ?? ETHIOPIA_PLACES.find((place) => place.name.toLowerCase().includes(query.toLowerCase()));

    if (localMatch) {
      pickupMapRef.current?.animateToRegion(
        {
          latitude: localMatch.lat,
          longitude: localMatch.lng,
          latitudeDelta: 0.12,
          longitudeDelta: 0.12,
        },
        350
      );
      const nearbyPoint = PICKUP_POINTS.find((point) => point.city === localMatch.city)
        ?? PICKUP_POINTS.find((point) => point.subcity.toLowerCase().includes(query.toLowerCase()));
      if (nearbyPoint) setSelectedPickupPointId(nearbyPoint.id);
      if (!nearbyPoint && localMatch.city !== 'Addis Ababa') {
        showNotification(`Map moved to ${localMatch.name}. Pickup offices are currently mapped mainly for Addis Ababa.`, 'info');
      }
      return;
    }

    try {
      setSearchingPlace(true);
      const results = await Location.geocodeAsync(query);
      const first = results[0];
      if (!first) {
        showNotification('Place not found. Try a city like Harar, Dire Dawa, or Bole.', 'info');
        return;
      }
      pickupMapRef.current?.animateToRegion(
        {
          latitude: first.latitude,
          longitude: first.longitude,
          latitudeDelta: 0.12,
          longitudeDelta: 0.12,
        },
        350
      );
    } catch {
      showNotification('Could not search that place right now.', 'error');
    } finally {
      setSearchingPlace(false);
    }
  };

  const locateCurrentPosition = async () => {
    try {
      setLocatingUser(true);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        showNotification('Location permission is needed to find nearby pickup points.', 'info');
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const nextRegion: Region = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        latitudeDelta: 0.06,
        longitudeDelta: 0.06,
      };

      setUserLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });
      pickupMapRef.current?.animateToRegion(nextRegion, 350);
    } catch {
      showNotification('Could not get your current location right now.', 'error');
    } finally {
      setLocatingUser(false);
    }
  };

  const validateAddress = () => {
    if (!fullName.trim()) return 'Enter your name and surname.';
    if (!streetAddress.trim()) return 'Enter your street name and number.';
    if (!postalCode.trim()) return 'Enter your postal code.';
    if (!city.trim()) return 'Enter your city.';
    if (!phone.trim()) return 'Enter your mobile phone number.';
    return null;
  };

  const onAddressFieldChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (value: string) => {
      if (selectedSavedAddressId) setSelectedSavedAddressId(null);
      setter(value);
    };

  const saveCheckoutAddress = async () => {
    const validationError = validateAddress();
    if (validationError) {
      showNotification(validationError, 'error');
      return;
    }

    const payload: SavedAddress = {
      id: selectedSavedAddressId ?? `addr-${Date.now()}`,
      label: selectedSavedAddress?.label ?? 'Home',
      fullName: fullName.trim(),
      phone: phone.trim(),
      country,
      city: city.trim(),
      subcity: selectedSavedAddress?.subcity ?? city.trim(),
      area: streetAddress.trim(),
      landmark: selectedSavedAddress?.landmark ?? streetAddress.trim(),
      street: floorDoor.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      formattedAddress: [streetAddress.trim(), floorDoor.trim(), city.trim()].filter(Boolean).join(', '),
      latitude: userLocation?.lat ?? ADDIS_CENTER.lat,
      longitude: userLocation?.lng ?? ADDIS_CENTER.lng,
      isDefault: saveAsDefaultAddress,
    };

    const res = await addressApi.save(payload);
    if (!res.success || !res.data) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not save this address.', 'error');
      return;
    }

    await loadSavedAddresses();
    applySavedAddress(res.data, { closeScreen: true });
    showNotification('Delivery address saved.', 'success');
  };

  const validatePayment = () => {
    if (deliveryMethod === 'bus_delivery') {
      if (!selectedPickupPointId) {
        return 'Choose a pickup point to continue.';
      }
    }
    if (deliveryMethod === 'local_courier') {
      const validationError = validateAddress();
      if (validationError) {
        return validationError;
      }
    }
    if (paymentMethod === 'telebirr' && telebirrNumber.trim().length < 9) {
      return 'Enter the telebirr mobile number to continue.';
    }
    if (paymentMethod === 'cbe_birr' && cbeBirrNumber.trim().length < 9) {
      return 'Enter the CBE Birr mobile number to continue.';
    }
    if (paymentMethod === 'amole' && amoleNumber.trim().length < 9) {
      return 'Enter the Amole mobile number to continue.';
    }
    if (paymentMethod === 'chapa_card' && (!cardHolderName.trim() || !paymentEmail.trim())) {
      return 'Enter the card holder name and email to continue.';
    }
    if (paymentMethod === 'bank_transfer' && (!bankName.trim() || !transferReference.trim())) {
      return 'Enter the bank name and transfer reference to continue.';
    }
    return null;
  };

  const placeOrder = async () => {
    if (!checkoutItems.length) {
      showNotification('There is nothing to purchase.', 'error');
      return;
    }

    const validationError = validatePayment();
    if (validationError) {
      showNotification(validationError, 'error');
      return;
    }

    setPlacingOrder(true);
    const orderRes = await ordersApi.create({
      items: checkoutItems.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      subtotal,
      totalAmount: total,
      deliveryMethod: mapDeliveryMethod(deliveryMethod),
      deliveryAddress:
        deliveryMethod === 'bus_delivery'
          ? `${selectedPickupPoint.label}, ${selectedPickupPoint.subcity}, ${selectedPickupPoint.city}`
          : addressSummary,
      deliveryCity: deliveryMethod === 'bus_delivery' ? selectedPickupPoint.city : city,
      buyerLat: deliveryMethod === 'bus_delivery' ? selectedPickupPoint.lat : (userLocation?.lat ?? ADDIS_CENTER.lat),
      buyerLng: deliveryMethod === 'bus_delivery' ? selectedPickupPoint.lng : (userLocation?.lng ?? ADDIS_CENTER.lng),
      zoneType: shippingQuote?.zoneType,
      deliveryEta: shippingQuote?.eta,
      deliveryBreakdown: shippingQuote?.breakdown,
      deliveryFee: shippingFee,
      weightFee: shippingQuote?.breakdown.weightFee ?? 0,
      fragileFee: shippingQuote?.breakdown.fragileFee ?? 0,
      trackingCode: `BZ-${Date.now().toString().slice(-8)}`,
      paymentMethod: paymentProvider,
      shippingFee,
      platformFee: protectionFee,
      phone,
    });

    if (!orderRes.success || !orderRes.data) {
      setPlacingOrder(false);
      showNotification(typeof orderRes.error === 'string' ? orderRes.error : 'Could not complete the purchase.', 'error');
      return;
    }

    const order = orderRes.data as any;
    if (paymentProvider === 'card') {
      const payRes = await paymentsApi.createIntent(order.id);
      if (!payRes.success) {
        setPlacingOrder(false);
        showNotification('Payment setup failed. Try again.', 'error');
        return;
      }
    }

    if (threadId && typeof threadId === 'string') {
      await chatApi.sendMessage(threadId, `Purchase completed for ${formatETB(total)}.`);
    }

    if (user) {
      const firstItem = order.items?.[0];
      await activityApi.add(makeActivityEntry({
        userId: user.id,
        type: 'purchase_created',
        title: `You bought ${firstItem?.product.title ?? 'a product'}`,
        subtitle: 'The order was created and now appears in My Orders.',
        relatedProductId: firstItem?.productId,
        relatedOrderId: order.id,
      }));
    }

    if (!buyNowProduct) clearCart();
    setCreatedOrderId(order.id);
    setPlacingOrder(false);
    setScreenMode('success');
    showNotification('Purchase completed successfully.', 'success');
  };

  if (loadingProduct) {
    return (
      <View style={styles.centeredState}>
        <ActivityIndicator size="large" color="#46D0BF" />
      </View>
    );
  }

  if (!checkoutItems.length) {
    return (
      <View style={styles.centeredState}>
        <Text style={styles.emptyTitle}>Nothing to check out</Text>
        <TouchableOpacity onPress={() => router.replace('/(profile)/home')}>
          <Text style={styles.helpLink}>Continue shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (screenMode === 'address') {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <StatusBar style="dark" backgroundColor="#FFFFFF" />
        <View style={[styles.simpleHeader, { paddingTop: insets.top + 4 }]}>
          <TouchableOpacity style={styles.headerIconBtn} onPress={closeOrBack}>
            <Ionicons name="arrow-back-outline" size={30} color="#1F2C36" />
          </TouchableOpacity>
          <Text style={styles.simpleHeaderTitle}>Delivery destination</Text>
        </View>
        <ScrollView contentContainerStyle={styles.addressScroll}>
          <View style={styles.addressHeroCard}>
            <Text style={styles.addressHeroTitle}>Choose where your rider should bring the order</Text>
            <Text style={styles.addressHeroCopy}>Saved addresses are fastest. You can still enter a new one below if this delivery needs a different landmark or area.</Text>
          </View>
          <View style={styles.addressSelectedCard}>
            <View style={styles.addressSelectedTop}>
              <View style={styles.deliverySummaryIcon}>
                <Ionicons name="home-outline" size={18} color="#1C2D36" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.deliverySummaryLabel}>Current delivery destination</Text>
                <Text style={styles.deliverySummaryValue}>
                  {selectedSavedAddress?.formattedAddress || addressSummary || 'Choose or add an address for home delivery.'}
                </Text>
              </View>
            </View>
            <Text style={styles.addressSelectedMeta}>
              {selectedSavedAddress?.fullName || fullName || 'Add receiver name'} · {selectedSavedAddress?.phone || phone || 'Add rider contact number'}
            </Text>
            {selectedSavedAddress ? (
              <Text style={styles.addressSelectedMeta}>
                {selectedSavedAddress.label}{selectedSavedAddress.isDefault ? ' · Default saved address' : ' · Saved address'}
              </Text>
            ) : null}
          </View>
          {savedAddresses.length ? (
            <>
              <Text style={styles.addressSectionTitle}>Saved addresses</Text>
              {savedAddresses.map((address) => {
                const isSelected = selectedSavedAddressId === address.id;
                return (
                  <TouchableOpacity
                    key={address.id}
                    activeOpacity={0.92}
                    style={[styles.savedAddressCard, isSelected && styles.savedAddressCardActive]}
                    onPress={() => applySavedAddress(address)}
                  >
                    <View style={styles.savedAddressTop}>
                      <View style={styles.savedAddressLabelWrap}>
                        <Text style={styles.savedAddressLabel}>{address.label}</Text>
                        {address.isDefault ? <Text style={styles.savedAddressDefault}>Default</Text> : null}
                      </View>
                      <View style={[styles.radioOutline, isSelected && styles.radioOutlineActive, styles.savedAddressRadio]}>
                        {isSelected ? <View style={styles.radioFill} /> : null}
                      </View>
                    </View>
                    <Text style={styles.savedAddressName}>{address.fullName}</Text>
                    <Text style={styles.savedAddressValue}>
                      {address.formattedAddress || [address.landmark, address.subcity, address.city].filter(Boolean).join(', ')}
                    </Text>
                    <Text style={styles.savedAddressMeta}>{address.phone}</Text>
                  </TouchableOpacity>
                );
              })}
              {selectedSavedAddress ? (
                <TouchableOpacity
                  style={styles.savedAddressUseButton}
                  onPress={() => applySavedAddress(selectedSavedAddress, { closeScreen: true })}
                  activeOpacity={0.92}
                >
                  <Text style={styles.savedAddressUseButtonText}>Use selected address</Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : null}
          <Text style={styles.addressSectionTitle}>Add or update address</Text>
          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Country</Text>
            <View style={styles.countryRow}>
              <Text style={styles.countryValue}>{country}</Text>
              <Ionicons name="chevron-down-outline" size={24} color="#2A3640" />
            </View>
          </View>
          <View style={styles.addressFieldGap} />
          <FormField value={fullName} onChangeText={onAddressFieldChange(setFullName)} placeholder="Name and surname" counter={`${fullName.length}/30`} />
          <FormField value={streetAddress} onChangeText={onAddressFieldChange(setStreetAddress)} placeholder="Area, landmark, or street name" counter={`${streetAddress.length}/40`} />
          <FormField value={floorDoor} onChangeText={onAddressFieldChange(setFloorDoor)} placeholder="Building, floor, or apartment" counter={`${floorDoor.length}/20`} />
          <FormField value={postalCode} onChangeText={onAddressFieldChange(setPostalCode)} placeholder="Postal code" keyboardType="number-pad" counter={`${postalCode.length}/5`} />
          <FormField value={city} onChangeText={onAddressFieldChange(setCity)} placeholder="City / region" counter={`${city.length}/30`} />
          <View style={styles.addressFieldGap} />
          <FormField value={phone} onChangeText={onAddressFieldChange(setPhone)} placeholder="Mobile phone number" keyboardType="phone-pad" />
          <TouchableOpacity
            activeOpacity={0.92}
            style={[styles.defaultAddressRow, saveAsDefaultAddress && styles.defaultAddressRowActive]}
            onPress={() => {
              setSelectedSavedAddressId(null);
              setSaveAsDefaultAddress((value) => !value);
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.defaultAddressTitle}>Save as default destination</Text>
              <Text style={styles.defaultAddressHint}>Use this address automatically next time you choose rider delivery.</Text>
            </View>
            <Switch
              value={saveAsDefaultAddress}
              onValueChange={setSaveAsDefaultAddress}
              trackColor={{ false: '#D7E2E8', true: '#9CE7DD' }}
              thumbColor={saveAsDefaultAddress ? '#18B8A7' : '#FFFFFF'}
              ios_backgroundColor="#D7E2E8"
            />
          </TouchableOpacity>
          <Text style={styles.addressConsent}>
            We will share your information with the shipping company to manage your shipments. To learn more, please check the
            <Text style={styles.inlineLink}> Terms of use</Text> and <Text style={styles.inlineLink}>Privacy policies</Text>.
          </Text>
        </ScrollView>
        <View style={[styles.footerBar, { paddingBottom: 5 }]}>
          <TouchableOpacity
            style={styles.primaryFooterButton}
            onPress={
              selectedSavedAddressId && selectedSavedAddress
                ? () => applySavedAddress(selectedSavedAddress, { closeScreen: true })
                : saveCheckoutAddress
            }
            activeOpacity={0.92}
          >
            <Text style={styles.primaryFooterButtonText}>{selectedSavedAddressId ? 'Use selected address' : 'Save and use this address'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  if (screenMode === 'pickup') {
    return (
      <View style={styles.screen}>
        <StatusBar style="dark" backgroundColor="#FFFFFF" />
        <View style={[styles.pickupHeader, { paddingTop: insets.top + 4 }]}>
          <TouchableOpacity style={styles.headerIconBtn} onPress={closeOrBack}>
            <Ionicons name="arrow-back-outline" size={30} color="#1F2C36" />
          </TouchableOpacity>
          <Text style={styles.pickupHeaderTitle}>Choose a pick-up point</Text>
          <View style={styles.pickupHeaderSpacer} />
        </View>
        <View style={styles.pickupMapWrap}>
          <View style={styles.pickupMapBackground}>
            <MapView
              ref={pickupMapRef}
              provider={PROVIDER_GOOGLE}
              style={styles.pickupMap}
              initialRegion={pickupMapRegion}
              mapType="standard"
              showsUserLocation={!!userLocation}
              showsMyLocationButton={false}
              showsCompass
              showsBuildings
              showsIndoorLevelPicker
              loadingEnabled
              toolbarEnabled
              scrollEnabled
              zoomEnabled
              rotateEnabled
              pitchEnabled
            >
              {filteredPickupPoints.map((point) => (
                <Marker
                  key={point.id}
                  coordinate={{ latitude: point.lat, longitude: point.lng }}
                  onPress={() => {
                    setSelectedPickupPointId(point.id);
                    setPickupInfoVisible(true);
                  }}
                  zIndex={point.id === selectedPickupPointId ? 10 : 1}
                  pinColor={point.id === selectedPickupPointId ? '#0F766E' : '#1D4851'}
                  title={point.label}
                />
              ))}
            </MapView>
            <View pointerEvents="box-none" style={styles.pickupLocateOverlay}>
              <TouchableOpacity
                style={styles.pickupLocateBtn}
                activeOpacity={0.92}
                onPress={locateCurrentPosition}
              >
                <Ionicons name={locatingUser ? 'radio-button-on' : 'locate'} size={28} color="#3858F2" />
              </TouchableOpacity>
            </View>
            <View style={styles.pickupInfoSheetWrap}>
              <View style={styles.pickupInfoSheet}>
                <View style={styles.pickupInfoTop}>
                  <View style={styles.pickupInfoProviderBadge}>
                    <Ionicons name="business-outline" size={16} color="#1D4851" />
                    <Text style={styles.pickupInfoProviderText}>{getPickupProviderLabel(selectedPickupPoint.provider)}</Text>
                  </View>
                  <Text style={styles.pickupInfoPrice}>{formatETB(selectedPickupPoint.price)}</Text>
                </View>
                <View style={styles.pickupInfoRow}>
                  <Ionicons name="storefront-outline" size={22} color="#23313D" />
                  <Text style={styles.pickupInfoTitle}>{selectedPickupPoint.label}</Text>
                </View>
                <View style={styles.pickupInfoRow}>
                  <Ionicons name="cube-outline" size={20} color="#6D7C87" />
                  <Text style={styles.pickupInfoRowText}>{selectedPickupEta}</Text>
                </View>
                <Text style={styles.pickupInfoAddress}>
                  {selectedPickupPoint.subcity}, {selectedPickupPoint.city}
                </Text>
                <Text style={styles.pickupInfoMeta}>{getPickupProviderHours(selectedPickupPoint.provider)}</Text>
                <TouchableOpacity
                  style={styles.pickupInfoSelectButton}
                  onPress={() => {
                    setScreenMode('checkout');
                  }}
                  activeOpacity={0.92}
                >
                  <Text style={styles.pickupInfoSelectButtonText}>Select</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pickupListRow}
        >
          {filteredPickupPoints.map((point) => {
            const isSelected = point.id === selectedPickupPointId;
            return (
              <TouchableOpacity
                key={`pickup-card-${point.id}`}
                activeOpacity={0.92}
                style={[styles.pickupListCard, isSelected && styles.pickupListCardActive]}
                onPress={() => {
                  setSelectedPickupPointId(point.id);
                  setPickupInfoVisible(true);
                  pickupMapRef.current?.animateToRegion({
                    latitude: point.lat,
                    longitude: point.lng,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                  }, 280);
                }}
              >
                <View style={styles.pickupListTop}>
                  <Text style={styles.pickupListProvider}>{getPickupProviderLabel(point.provider)}</Text>
                  <Text style={styles.pickupListPrice}>{formatETB(point.price)}</Text>
                </View>
                <Text style={styles.pickupListTitle} numberOfLines={2}>{point.label}</Text>
                <Text style={styles.pickupListMeta}>{point.subcity}, {point.city}</Text>
                <Text style={styles.pickupListEta}>{selectedPickupEta}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={[styles.footerBar, { paddingBottom: 5 }]}>
          <TouchableOpacity
            style={styles.primaryFooterButton}
            onPress={() => setScreenMode('checkout')}
            activeOpacity={0.92}
          >
            <Text style={styles.primaryFooterButtonText}>Use this pick-up point</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (screenMode === 'payment') {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <StatusBar style="dark" backgroundColor="#FFFFFF" />
        <View style={[styles.simpleHeader, { paddingTop: insets.top + 4 }]}>
          <TouchableOpacity style={styles.headerIconBtn} onPress={closeOrBack}>
            <Ionicons name="arrow-back-outline" size={30} color="#1F2C36" />
          </TouchableOpacity>
          <Text style={styles.simpleHeaderTitle}>Payment method</Text>
        </View>
        <ScrollView contentContainerStyle={styles.addressScroll}>
          <View style={styles.addressHeroCard}>
            <Text style={styles.addressHeroTitle}>Choose how you want to pay</Text>
            <Text style={styles.addressHeroCopy}>The selected payment method will be used when you press Pay on the checkout page.</Text>
          </View>
          {PAYMENT_OPTIONS.map((option) => {
            const isSelected = paymentMethod === option.id;
            return (
              <View key={option.id} style={[styles.paymentOptionGroup, isSelected && styles.paymentOptionGroupSelected]}>
                <TouchableOpacity
                  style={[
                    styles.paymentOptionCard,
                    option.subtitle && styles.paymentOptionCardTall,
                    isSelected && styles.paymentOptionCardSelected,
                  ]}
                  onPress={() => setPaymentMethod(option.id)}
                  activeOpacity={0.92}
                >
                  <View style={styles.paymentOptionLeft}>
                    {option.badge ? (
                      <View style={[styles.paymentBadge, { backgroundColor: option.tint ?? '#E7EEF2' }]}>
                        <Text style={styles.paymentBadgeText}>{option.badge}</Text>
                      </View>
                    ) : null}
                    {!option.badge && option.icon ? <Ionicons name={option.icon} size={28} color={option.tint ?? '#23313D'} /> : null}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.paymentOptionTitle}>{option.title}</Text>
                      {option.subtitle ? <Text style={styles.paymentOptionSubtitle}>{option.subtitle}</Text> : null}
                    </View>
                  </View>
                  <View style={[styles.radioOutline, isSelected && styles.radioOutlineActive]}>
                    {isSelected ? <View style={styles.radioFill} /> : null}
                  </View>
                </TouchableOpacity>
                {isSelected ? (
                  <View style={styles.paymentDetailBox}>
                    {option.id === 'telebirr' ? (
                      <>
                        <Text style={styles.paymentDetailTitle}>telebirr account</Text>
                        <TextInput
                          value={telebirrNumber}
                          onChangeText={setTelebirrNumber}
                          placeholder="09XXXXXXXX"
                          placeholderTextColor="#8EA0AC"
                          keyboardType="phone-pad"
                          style={styles.paymentDetailInput}
                        />
                        <Text style={styles.paymentDetailHint}>Use the phone number linked to your telebirr wallet.</Text>
                      </>
                    ) : null}
                    {option.id === 'cbe_birr' ? (
                      <>
                        <Text style={styles.paymentDetailTitle}>CBE Birr mobile number</Text>
                        <TextInput
                          value={cbeBirrNumber}
                          onChangeText={setCbeBirrNumber}
                          placeholder="09XXXXXXXX"
                          placeholderTextColor="#8EA0AC"
                          keyboardType="phone-pad"
                          style={styles.paymentDetailInput}
                        />
                        <Text style={styles.paymentDetailHint}>Enter the number registered for CBE Birr.</Text>
                      </>
                    ) : null}
                    {option.id === 'amole' ? (
                      <>
                        <Text style={styles.paymentDetailTitle}>Amole wallet number</Text>
                        <TextInput
                          value={amoleNumber}
                          onChangeText={setAmoleNumber}
                          placeholder="09XXXXXXXX"
                          placeholderTextColor="#8EA0AC"
                          keyboardType="phone-pad"
                          style={styles.paymentDetailInput}
                        />
                        <Text style={styles.paymentDetailHint}>This will be used to start your Amole payment flow.</Text>
                      </>
                    ) : null}
                    {option.id === 'chapa_card' ? (
                      <>
                        <Text style={styles.paymentDetailTitle}>Card payer details</Text>
                        <TextInput
                          value={cardHolderName}
                          onChangeText={setCardHolderName}
                          placeholder="Card holder name"
                          placeholderTextColor="#8EA0AC"
                          style={styles.paymentDetailInput}
                        />
                        <TextInput
                          value={paymentEmail}
                          onChangeText={setPaymentEmail}
                          placeholder="Email address"
                          placeholderTextColor="#8EA0AC"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          style={styles.paymentDetailInput}
                        />
                        <Text style={styles.paymentDetailHint}>You will continue through a secure Chapa or card checkout flow.</Text>
                      </>
                    ) : null}
                    {option.id === 'bank_transfer' ? (
                      <>
                        <Text style={styles.paymentDetailTitle}>Transfer details</Text>
                        <TextInput
                          value={bankName}
                          onChangeText={setBankName}
                          placeholder="Bank name"
                          placeholderTextColor="#8EA0AC"
                          style={styles.paymentDetailInput}
                        />
                        <TextInput
                          value={transferReference}
                          onChangeText={setTransferReference}
                          placeholder="Transfer reference or receipt number"
                          placeholderTextColor="#8EA0AC"
                          style={styles.paymentDetailInput}
                        />
                        <Text style={styles.paymentDetailHint}>Use the transfer reference so the payment can be matched quickly.</Text>
                      </>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
          <Text style={styles.paymentSecureText}>Use trusted Ethiopian payment methods for faster, safer checkout.</Text>
        </ScrollView>
        <View style={[styles.footerBar, { paddingBottom: 5 }]}>
          <TouchableOpacity
            style={styles.primaryFooterButton}
            onPress={() => {
              const error = validatePayment();
              if (error) {
                showNotification(error, 'error');
                return;
              }
              setScreenMode('checkout');
            }}
            activeOpacity={0.92}
          >
            <Text style={styles.primaryFooterButtonText}>Use this payment method</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  if (screenMode === 'success') {
    return (
      <View style={styles.centeredState}>
        <Ionicons name="checkmark-circle" size={72} color="#46D0BF" />
        <Text style={styles.successTitle}>Purchase completed</Text>
        <Text style={styles.successCopy}>Your order is now in My Orders and will keep updating there as delivery progresses.</Text>
        <TouchableOpacity
          style={styles.successButton}
          onPress={() => router.replace(createdOrderId ? `/(profile)/orders/${createdOrderId}` : '/(profile)/purchases')}
          activeOpacity={0.92}
        >
          <Text style={styles.successButtonText}>View orders</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={[styles.checkoutHeader, { paddingTop: insets.top + 4 }]}>
        <TouchableOpacity style={styles.headerIconBtn} onPress={closeOrBack}>
          <Ionicons name="arrow-back-outline" size={30} color="#1F2C36" />
        </TouchableOpacity>
        <Text style={styles.checkoutHeaderTitle}>Checkout</Text>
        <TouchableOpacity>
          <Text style={styles.checkoutHelp}>Help</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        nestedScrollEnabled
      >
        <View style={styles.checkoutBody}>
          <Text style={styles.screenTitle}>Delivery options</Text>
          <Text style={styles.checkoutSectionLabel}>Choose how you want to receive this order</Text>
          {DELIVERY_OPTIONS.map((option) => {
            const isSelected = deliveryMethod === option.id;
            return (
              <View key={option.id} style={[styles.deliveryOptionCard, isSelected && styles.deliveryOptionCardActive]}>
                <TouchableOpacity
                  onPress={() => setDeliveryMethod(option.id)}
                  activeOpacity={0.92}
                  style={styles.deliveryOptionTouch}
                >
                  <View style={styles.deliveryOptionLeft}>
                    <Ionicons name={option.icon} size={30} color="#23313D" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.deliveryOptionTitle}>{option.title}</Text>
                      <Text style={styles.deliveryOptionSub}>{option.description}</Text>
                      <View style={styles.deliveryPillsRow}>
                        <View style={styles.deliveryPill}>
                          <Ionicons name="time-outline" size={14} color="#51616C" />
                          <Text style={styles.deliveryPillText}>{deliveryEtaCopy(option.id)}</Text>
                        </View>
                        <View style={styles.deliveryPill}>
                          <Ionicons name="pricetag-outline" size={14} color="#51616C" />
                          <Text style={styles.deliveryPillText}>{deliveryFeeCopy(option.id)}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <View style={[styles.radioOutline, isSelected && styles.radioOutlineActive]}>
                    {isSelected ? <View style={styles.radioFill} /> : null}
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}

          <Text style={styles.checkoutSectionHeading}>Delivery details</Text>
          <SummarySection
            icon={deliveryMethod === 'bus_delivery' ? 'business-outline' : 'home-outline'}
            title="Delivery details"
            value={destinationSummary}
            onEdit={deliveryMethod === 'bus_delivery' ? openPickupSelector : openAddressEditor}
          />

          {deliveryMethod === 'bus_delivery' ? (
            <View style={styles.deliveryProtectionCard}>
              <Ionicons name="storefront-outline" size={18} color="#0E8E84" />
              <Text style={styles.deliveryProtectionText}>
                {getPickupProviderLabel(selectedPickupPoint.provider)} · {selectedPickupEta}
                {'\n'}
                {selectedPickupPoint.subcity}, {selectedPickupPoint.city}
              </Text>
            </View>
          ) : (
            <View style={styles.contactCard}>
              <View style={styles.contactCardTop}>
                <Text style={styles.contactCardTitle}>Your contact details</Text>
                <TouchableOpacity onPress={openAddressEditor} activeOpacity={0.9}>
                  <Text style={styles.deliverySummaryChange}>Change</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.contactCardValue}>{fullName || 'Add your full name'}</Text>
              <Text style={styles.contactCardMeta}>{phone || 'Add your phone number for rider coordination'}</Text>
              <Text style={styles.contactCardMeta}>{addressSummary || 'Choose a delivery address to continue.'}</Text>
              {selectedSavedAddress ? (
                <Text style={styles.contactCardMeta}>
                  {selectedSavedAddress.label}{selectedSavedAddress.isDefault ? ' · Default saved address' : ' · Saved address'}
                </Text>
              ) : null}
            </View>
          )}

          <Text style={styles.checkoutSectionHeading}>Payment</Text>
          <SummarySection
            icon="card-outline"
            title="Payment method"
            value={PAYMENT_OPTIONS.find((option) => option.id === paymentMethod)?.title ?? 'Choose a payment method'}
            onEdit={openPaymentSelector}
          />

          <Text style={styles.checkoutSectionHeading}>Price summary</Text>
          <View style={styles.confirmCard}>
            <View style={styles.confirmProductRow}>
              {checkoutThumb ? (
                <Image source={{ uri: checkoutThumb }} style={styles.confirmThumb} contentFit="cover" />
              ) : (
                <View style={[styles.confirmThumb, styles.confirmThumbFallback]}>
                  <Ionicons name="image-outline" size={22} color="#A7B3BD" />
                </View>
              )}
              <Text style={styles.confirmProductTitle} numberOfLines={1}>{checkoutProduct?.title}</Text>
              <Text style={styles.confirmProductPrice}>{formatETB(subtotal)}</Text>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmLine}>
              <View style={styles.confirmLineLeft}>
                <Ionicons name="receipt-outline" size={22} color="#23313D" />
                <Text style={styles.confirmLineLabel}>Order</Text>
              </View>
              <Text style={styles.confirmLineValue}>{formatETB(subtotal)}</Text>
            </View>
            <View style={styles.confirmLine}>
              <View style={styles.confirmLineLeft}>
                <Ionicons name="shield-checkmark-outline" size={22} color="#23313D" />
                <Text style={styles.confirmLineLabel}>Buyer protection fee</Text>
              </View>
              <Text style={styles.confirmLineValue}>{formatETB(protectionFee)}</Text>
            </View>
            <View style={styles.confirmLine}>
              <View style={styles.confirmLineLeft}>
                <Ionicons name="cube-outline" size={22} color="#23313D" />
                <Text style={styles.confirmLineLabel}>Shipment</Text>
              </View>
              <Text style={styles.confirmLineValue}>{formatETB(shippingFee)}</Text>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmTotalRow}>
              <Text style={styles.confirmTotalLabel}>Total</Text>
              <Text style={styles.confirmTotalValue}>{formatETB(total)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.inlinePayButton}
            onPress={placeOrder}
            disabled={placingOrder}
            activeOpacity={0.92}
          >
            {placingOrder ? (
              <ActivityIndicator color="#163232" />
            ) : (
              <Text style={styles.primaryFooterButtonText}>Pay</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.confirmTermsText}>
            Buy safely, <Text style={styles.inlineLink}>we protect your transactions</Text>. By making this purchase you accept the
            <Text style={styles.inlineLink}> Terms of use</Text> and <Text style={styles.inlineLink}>Privacy policies</Text>.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormField({
  value,
  onChangeText,
  placeholder,
  counter,
  keyboardType,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  counter?: string;
  keyboardType?: 'default' | 'number-pad' | 'phone-pad';
}) {
  return (
    <View style={styles.formFieldWrap}>
      <View style={styles.fieldCard}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8DA0AE"
          style={styles.fieldInput}
          keyboardType={keyboardType ?? 'default'}
        />
      </View>
      {counter ? <Text style={styles.fieldCounter}>{counter}</Text> : null}
    </View>
  );
}

function SummarySection({
  icon,
  title,
  value,
  onEdit,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
  onEdit?: () => void;
}) {
  return (
    <View style={styles.summarySection}>
      <View style={styles.summarySectionLeft}>
        <Ionicons name={icon} size={32} color="#23313D" />
        <View style={{ flex: 1 }}>
          <Text style={styles.summarySectionTitle}>{title}</Text>
          <Text style={styles.summarySectionValue}>{value}</Text>
        </View>
      </View>
      {onEdit ? (
        <TouchableOpacity onPress={onEdit}>
          <Text style={styles.summarySectionEdit}>Edit</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  centeredState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#FFFFFF' },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#1F2C36', fontFamily: Fonts.bold, marginBottom: 10 },
  helpLink: { fontSize: 15, color: '#09A68F', fontFamily: Fonts.bold },
  simpleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F4',
    backgroundColor: '#FFFFFF',
  },
  simpleHeaderTitle: {
    fontSize: 24,
    color: '#111C25',
    fontFamily: Fonts.regular,
    letterSpacing: -0.4,
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 4,
    backgroundColor: '#FFFFFF',
  },
  pickupHeaderTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    color: '#1F2C36',
    fontFamily: Fonts.bold,
    letterSpacing: -0.25,
    marginRight: 34,
  },
  pickupHeaderSpacer: {
    width: 34,
    height: 34,
  },
  pickupSearchWrap: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  pickupIntroWrap: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 2,
    backgroundColor: '#FFFFFF',
  },
  pickupSelectionCard: {
    marginTop: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#DCE7EC',
    backgroundColor: '#F9FCFD',
    padding: 16,
  },
  pickupSelectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  pickupSelectionPrice: {
    fontSize: 18,
    lineHeight: 22,
    color: '#15222D',
    fontFamily: Fonts.bold,
  },
  pickupSelectionTitle: {
    fontSize: 16,
    lineHeight: 21,
    color: '#15222D',
    fontFamily: Fonts.bold,
  },
  pickupSelectionMeta: {
    marginTop: 5,
    fontSize: 13.5,
    lineHeight: 19,
    color: '#60717C',
    fontFamily: Fonts.regular,
  },
  pickupSelectionHint: {
    marginTop: 8,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#7A8A95',
    fontFamily: Fonts.medium,
  },
  pickupProviderChipsRow: {
    paddingHorizontal: 18,
    paddingBottom: 8,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  pickupProviderChip: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C8D6DE',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupProviderChipActive: {
    borderColor: '#25333D',
    borderWidth: 2.5,
  },
  pickupProviderChipText: {
    fontSize: 14,
    color: '#5E717E',
    fontFamily: Fonts.regular,
  },
  pickupProviderChipTextActive: {
    color: '#25333D',
    fontFamily: Fonts.bold,
  },
  addressScroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 140,
  },
  addressHeroCard: {
    borderRadius: 22,
    backgroundColor: '#F6FAFB',
    borderWidth: 1,
    borderColor: '#DCE7EC',
    padding: 16,
    marginBottom: 16,
  },
  addressHeroTitle: {
    fontSize: 17,
    lineHeight: 22,
    color: '#13232D',
    fontFamily: Fonts.bold,
  },
  addressHeroCopy: {
    marginTop: 6,
    fontSize: 13.5,
    lineHeight: 20,
    color: '#687983',
    fontFamily: Fonts.regular,
  },
  addressSectionTitle: {
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 20,
    color: '#13232D',
    fontFamily: Fonts.bold,
  },
  addressSelectedCard: {
    marginBottom: 16,
    borderRadius: 22,
    backgroundColor: '#F9FCFD',
    borderWidth: 1,
    borderColor: '#DCE7EC',
    padding: 16,
  },
  addressSelectedTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  addressSelectedMeta: {
    marginTop: 10,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#73838D',
    fontFamily: Fonts.medium,
  },
  savedAddressCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#D8E4EA',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 10,
  },
  savedAddressCardActive: {
    borderColor: '#25333D',
    borderWidth: 2.5,
    backgroundColor: '#F9FCFD',
  },
  savedAddressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  savedAddressLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savedAddressLabel: {
    fontSize: 12.5,
    lineHeight: 16,
    color: '#6A7A85',
    fontFamily: Fonts.bold,
  },
  savedAddressDefault: {
    fontSize: 12,
    lineHeight: 15,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
    backgroundColor: '#E9FBF8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  savedAddressRadio: {
    position: 'relative',
    right: 0,
    top: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  savedAddressName: {
    fontSize: 15,
    lineHeight: 20,
    color: '#15222D',
    fontFamily: Fonts.bold,
  },
  savedAddressValue: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#4F606B',
    fontFamily: Fonts.regular,
  },
  savedAddressMeta: {
    marginTop: 6,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#7A8A95',
    fontFamily: Fonts.medium,
  },
  savedAddressUseButton: {
    minHeight: 52,
    borderRadius: 18,
    backgroundColor: '#13232D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  savedAddressUseButtonText: {
    fontSize: 15,
    lineHeight: 18,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  addressFieldGap: { height: 30 },
  formFieldWrap: { marginBottom: 10 },
  fieldCard: {
    borderWidth: 2,
    borderColor: '#7C96A3',
    borderRadius: 18,
    minHeight: 68,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  selectFieldCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fieldLabel: { fontSize: 14, color: '#7A8A97', fontFamily: Fonts.regular, marginBottom: 4 },
  fieldInput: {
    fontSize: 15,
    color: '#22313F',
    fontFamily: Fonts.regular,
    paddingVertical: 0,
  },
  placeholderInput: { fontSize: 15, color: '#AAB5BE', fontFamily: Fonts.regular },
  countryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countryValue: { fontSize: 15, color: '#22313F', fontFamily: Fonts.regular },
  fieldCounter: {
    textAlign: 'right',
    color: '#7C8A95',
    fontSize: 12,
    fontFamily: Fonts.regular,
    marginTop: 4,
    marginRight: 8,
  },
  addressConsent: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    color: '#4F5E69',
    fontFamily: Fonts.regular,
  },
  defaultAddressRow: {
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D8E4EA',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  defaultAddressRowActive: {
    borderColor: '#BCEAE2',
    backgroundColor: '#F4FBF8',
  },
  defaultAddressTitle: {
    fontSize: 14,
    lineHeight: 18,
    color: '#1A2A34',
    fontFamily: Fonts.bold,
  },
  defaultAddressHint: {
    marginTop: 4,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#6E7E89',
    fontFamily: Fonts.regular,
  },
  inlineLink: {
    color: '#09A68F',
    textDecorationLine: 'underline',
  },
  footerBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  primaryFooterButton: {
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: '#46D0BF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryFooterButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#173233',
    fontFamily: Fonts.bold,
  },
  pickupSearchBar: {
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#8DA3AF',
    backgroundColor: '#F2F7FA',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  pickupSearchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#22313F',
    fontFamily: Fonts.regular,
  },
  pickupMapWrap: { flex: 1, minHeight: 560, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  pickupMapBackground: { flex: 1, backgroundColor: '#EEF5F8', position: 'relative' },
  pickupMap: {
    ...StyleSheet.absoluteFillObject,
  },
  pickupLocateOverlay: {
    position: 'absolute',
    bottom: 62,
    right: 18,
  },
  pickRoad: {
    position: 'absolute',
    backgroundColor: '#D6E1E7',
    borderRadius: 999,
    opacity: 0.95,
  },
  pickRoadOne: { left: -40, right: 40, top: '28%', height: 18, transform: [{ rotate: '-6deg' }] },
  pickRoadTwo: { left: 50, right: -50, top: '56%', height: 16, transform: [{ rotate: '8deg' }] },
  pickRoadThree: { left: '48%', width: 20, top: -10, bottom: -10 },
  pickPark: { position: 'absolute', backgroundColor: '#D5EDDC', borderRadius: 24 },
  pickParkOne: { left: '68%', top: '18%', width: 118, height: 94 },
  pickParkTwo: { left: '6%', top: '60%', width: 96, height: 76 },
  pickStreamOne: {
    position: 'absolute',
    width: 250,
    height: 4,
    right: '6%',
    top: '38%',
    backgroundColor: '#8ED9F2',
    borderRadius: 999,
    transform: [{ rotate: '-58deg' }],
  },
  pickStreamTwo: {
    position: 'absolute',
    width: 210,
    height: 4,
    left: '44%',
    top: '60%',
    backgroundColor: '#8ED9F2',
    borderRadius: 999,
    transform: [{ rotate: '18deg' }],
  },
  pickLandmarkOne: {
    position: 'absolute',
    left: '45%',
    top: '33%',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F79822',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickLandmarkTwo: {
    position: 'absolute',
    right: '12%',
    bottom: '21%',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#9DAAB4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupMarkerWrap: {
    alignItems: 'center',
  },
  pickupMarkerBubbleWrap: {
    alignItems: 'center',
    marginBottom: 6,
  },
  pickupMarkerBubble: {
    maxWidth: 220,
    minWidth: 180,
    backgroundColor: '#173233',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#46D0BF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#0E1A24',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  pickupMarkerProviderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 7,
  },
  pickupMarkerProviderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEF7F8',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  pickupMarkerProvider: {
    color: '#1D4851',
    fontSize: 12,
    fontFamily: Fonts.bold,
  },
  pickupMarkerOffice: {
    color: '#FFFFFF',
    fontSize: 13.5,
    lineHeight: 18,
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  pickupMarkerSubtext: {
    color: '#C8D7DE',
    fontSize: 12,
    fontFamily: Fonts.regular,
  },
  pickupMarkerTail: {
    width: 16,
    height: 16,
    marginTop: -8,
    backgroundColor: '#173233',
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#46D0BF',
    transform: [{ rotate: '45deg' }],
  },
  pickupPricePin: {
    width: 42,
    height: 42,
    backgroundColor: '#46D0BF',
    borderRadius: 21,
    borderWidth: 3,
    borderColor: '#1D4851',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0E1A24',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  pickupPricePinActive: {
    backgroundColor: '#1D4851',
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.12 }],
  },
  pickupUserDotOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#2E64FF',
    shadowColor: '#2E64FF',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  pickupUserDotInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2E64FF',
  },
  pickupLocateBtn: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#14202A',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E3EAEE',
  },
  pickupInfoSheetWrap: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 12,
  },
  pickupInfoSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D8E4EA',
    paddingHorizontal: 18,
    paddingVertical: 16,
    shadowColor: '#0E1A24',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  pickupInfoTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  pickupInfoProviderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECF8F6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pickupInfoProviderText: {
    color: '#1D4851',
    fontSize: 12.5,
    fontFamily: Fonts.bold,
  },
  pickupInfoPrice: {
    color: '#18333B',
    fontSize: 20,
    fontFamily: Fonts.bold,
  },
  pickupInfoTitle: {
    color: '#111C25',
    fontSize: 18,
    lineHeight: 24,
    fontFamily: Fonts.bold,
    marginBottom: 5,
  },
  pickupInfoAddress: {
    color: '#25333D',
    fontSize: 17,
    lineHeight: 24,
    fontFamily: Fonts.bold,
    marginTop: 10,
    marginBottom: 8,
  },
  pickupInfoMeta: {
    color: '#6D7C87',
    fontSize: 13.5,
    fontFamily: Fonts.regular,
  },
  pickupInfoDetails: {
    marginTop: 12,
    gap: 9,
  },
  pickupInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pickupInfoRowText: {
    flex: 1,
    color: '#42535F',
    fontSize: 13,
    fontFamily: Fonts.regular,
  },
  pickupInfoSelectButton: {
    marginTop: 14,
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: '#46D0BF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  pickupInfoSelectButtonText: {
    color: '#173233',
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  pickupListRow: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  pickupListCard: {
    width: 230,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#D8E4EA',
    backgroundColor: '#FFFFFF',
    padding: 15,
    gap: 7,
  },
  pickupListCardActive: {
    borderColor: '#1E2D37',
    borderWidth: 2.5,
    backgroundColor: '#F9FCFD',
  },
  pickupListTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pickupListProvider: {
    fontSize: 12,
    lineHeight: 16,
    color: '#6A7A85',
    fontFamily: Fonts.bold,
  },
  pickupListPrice: {
    fontSize: 13,
    lineHeight: 16,
    color: '#15222D',
    fontFamily: Fonts.bold,
  },
  pickupListTitle: {
    fontSize: 15,
    lineHeight: 20,
    color: '#15222D',
    fontFamily: Fonts.bold,
  },
  pickupListMeta: {
    fontSize: 13,
    lineHeight: 18,
    color: '#61727D',
    fontFamily: Fonts.medium,
  },
  pickupListEta: {
    fontSize: 12,
    lineHeight: 16,
    color: '#7A8A95',
    fontFamily: Fonts.regular,
  },
  successTitle: { marginTop: 18, fontSize: 22, color: '#1F2C36', fontFamily: Fonts.bold },
  successCopy: { marginTop: 10, fontSize: 14, lineHeight: 22, color: '#60707B', fontFamily: Fonts.regular, textAlign: 'center', maxWidth: 320 },
  successButton: {
    marginTop: 24,
    minHeight: 52,
    minWidth: 220,
    borderRadius: 999,
    backgroundColor: '#46D0BF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  successButtonText: { fontSize: 15, color: '#173233', fontFamily: Fonts.bold },
  checkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  checkoutHeaderTitle: { fontSize: 20, color: '#1F2C36', fontFamily: Fonts.bold, letterSpacing: -0.3 },
  checkoutHelp: { fontSize: 15, color: '#09A68F', fontFamily: Fonts.bold },
  stepIndicatorRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 0,
    marginBottom: 28,
  },
  stepIndicatorBar: {
    flex: 1,
    height: 5,
    backgroundColor: '#D9E4EA',
  },
  stepIndicatorBarActive: { backgroundColor: '#25333D' },
  checkoutBody: { paddingHorizontal: 20 },
  screenTitle: {
    fontSize: 22,
    lineHeight: 28,
    color: '#1F2C36',
    fontFamily: Fonts.bold,
    letterSpacing: -0.35,
    marginBottom: 6,
  },
  checkoutSectionLabel: {
    marginBottom: 18,
    fontSize: 13.5,
    lineHeight: 20,
    color: '#71818C',
    fontFamily: Fonts.regular,
  },
  checkoutSectionHeading: {
    marginTop: 20,
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 20,
    color: '#13232D',
    fontFamily: Fonts.bold,
  },
  deliverySummaryCard: {
    marginBottom: 16,
    borderRadius: 22,
    backgroundColor: '#F6FAFB',
    borderWidth: 1,
    borderColor: '#DCE7EC',
    padding: 16,
  },
  deliverySummaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  deliverySummaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliverySummaryLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: '#6B7D87',
    fontFamily: Fonts.medium,
  },
  deliverySummaryValue: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#1F2C36',
    fontFamily: Fonts.bold,
  },
  deliverySummaryChange: {
    fontSize: 14,
    lineHeight: 18,
    color: '#09A68F',
    fontFamily: Fonts.bold,
  },
  deliveryOptionCard: {
    borderWidth: 2,
    borderColor: '#B8C8D0',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  deliveryOptionCardActive: {
    borderColor: '#25333D',
    borderWidth: 3,
  },
  deliveryOptionTouch: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  deliveryOptionLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, flex: 1, paddingRight: 58 },
  deliveryOptionTitle: { fontSize: 16, color: '#1F2C36', fontFamily: Fonts.bold, lineHeight: 21 },
  deliveryOptionSub: { marginTop: 7, fontSize: 13.5, lineHeight: 19, color: '#7B8E99', fontFamily: Fonts.regular },
  deliveryPillsRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  deliveryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    backgroundColor: '#F3F7F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  deliveryPillText: {
    fontSize: 12,
    lineHeight: 15,
    color: '#51616C',
    fontFamily: Fonts.medium,
  },
  deliveryExpandedBody: {
    paddingLeft: 48,
    paddingTop: 8,
    paddingBottom: 4,
  },
  deliveryExpandedCaption: {
    fontSize: 12,
    lineHeight: 16,
    color: '#778792',
    fontFamily: Fonts.medium,
    marginBottom: 4,
  },
  deliveryExpandedText: {
    fontSize: 15,
    lineHeight: 21,
    color: '#1E2B35',
    fontFamily: Fonts.bold,
  },
  deliveryExpandedStrong: {
    color: '#51636F',
    fontFamily: Fonts.bold,
  },
  deliveryExpandedAddress: {
    fontSize: 14.5,
    lineHeight: 21,
    color: '#5F717D',
    fontFamily: Fonts.regular,
    marginTop: 4,
  },
  deliveryExpandedMeta: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#7A8A95',
    fontFamily: Fonts.medium,
    marginTop: 6,
  },
  deliveryChangeLink: {
    fontSize: 15,
    color: '#09A68F',
    fontFamily: Fonts.bold,
    textDecorationLine: 'underline',
    marginTop: 6,
  },
  radioOutline: {
    position: 'absolute',
    right: 18,
    top: 18,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#7A97A8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioOutlineActive: {
    borderColor: '#25333D',
    backgroundColor: '#25333D',
  },
  radioFill: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
  },
  deliveryProtectionCard: {
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: '#F4FBF8',
    borderWidth: 1,
    borderColor: '#D8EEE9',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  deliveryProtectionText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#394852',
    fontFamily: Fonts.regular,
    flex: 1,
  },
  contactCard: {
    marginTop: 16,
    marginBottom: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#DCE7EC',
    backgroundColor: '#F9FCFD',
    padding: 16,
  },
  contactCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  contactCardTitle: {
    fontSize: 15,
    lineHeight: 20,
    color: '#13232D',
    fontFamily: Fonts.bold,
  },
  contactCardValue: {
    fontSize: 14.5,
    lineHeight: 20,
    color: '#1F2C36',
    fontFamily: Fonts.bold,
  },
  contactCardMeta: {
    marginTop: 6,
    fontSize: 13.5,
    lineHeight: 19,
    color: '#62737E',
    fontFamily: Fonts.regular,
  },
  paymentOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: '#B8C8D0',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 10,
  },
  paymentOptionGroup: {
    marginBottom: 10,
  },
  paymentOptionGroupSelected: {
    marginBottom: 14,
  },
  paymentOptionCardTall: {
    alignItems: 'flex-start',
    paddingTop: 15,
    paddingBottom: 15,
  },
  paymentOptionCardSelected: {
    borderColor: '#46D0BF',
  },
  paymentOptionCardDisabled: {
    opacity: 0.55,
  },
  paymentOptionLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, flex: 1, paddingRight: 50 },
  paymentBadge: {
    minWidth: 54,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  paymentBadgeText: {
    fontSize: 11.5,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  paymentOptionTitle: { fontSize: 14, color: '#1F2C36', fontFamily: Fonts.bold, lineHeight: 18 },
  paymentOptionSubtitle: { marginTop: 3, fontSize: 12, lineHeight: 17, color: '#6A7A85', fontFamily: Fonts.regular },
  paymentOptionDisabledText: { color: '#92A1AD' },
  radioOutlineDisabled: {
    borderColor: '#CCD7DD',
    backgroundColor: '#EEF4F6',
  },
  paymentDetailBox: {
    marginTop: -2,
    borderWidth: 1,
    borderColor: '#D7E5EB',
    borderRadius: 18,
    backgroundColor: '#F8FBFC',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  paymentDetailTitle: {
    color: '#1B2A35',
    fontSize: 13.5,
    fontFamily: Fonts.bold,
  },
  paymentDetailInput: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#C9D8E0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    color: '#15222D',
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
  paymentDetailHint: {
    color: '#657681',
    fontSize: 12,
    lineHeight: 17,
    fontFamily: Fonts.regular,
  },
  paymentDetailAction: {
    marginTop: 4,
    minHeight: 44,
    borderRadius: 999,
    backgroundColor: '#46D0BF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  paymentDetailActionText: {
    color: '#173233',
    fontSize: 13.5,
    fontFamily: Fonts.bold,
  },
  paymentToggleRow: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: '#C9D8E0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  paymentToggleRowActive: {
    borderColor: '#46D0BF',
    backgroundColor: '#EEFBF8',
  },
  paymentToggleTextWrap: {
    flex: 1,
    gap: 3,
  },
  paymentToggleTitle: {
    color: '#16242F',
    fontSize: 13.5,
    fontFamily: Fonts.bold,
  },
  paymentToggleHint: {
    color: '#687A86',
    fontSize: 12,
    lineHeight: 17,
    fontFamily: Fonts.regular,
  },
  paymentToggleSwitch: {
    transform: [{ scaleX: 0.96 }, { scaleY: 0.96 }],
  },
  moreInfoText: { marginTop: 4, fontSize: 13, color: '#09A68F', textDecorationLine: 'underline', fontFamily: Fonts.bold },
  gpayLogo: { fontSize: 14, color: '#1F2C36', fontFamily: Fonts.bold, marginTop: 1 },
  klarnaLogo: { fontSize: 11, color: '#111', backgroundColor: '#F6B0DC', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, overflow: 'hidden', fontFamily: Fonts.bold },
  paypalLogo: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#0A68FF', color: '#FFFFFF', textAlign: 'center', textAlignVertical: 'center', fontSize: 14, fontFamily: Fonts.bold },
  paymentSecureText: { marginTop: 14, fontSize: 13, color: '#41515C', fontFamily: Fonts.regular },
  confirmCard: {
    borderWidth: 1,
    borderColor: '#DDE7EC',
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0E1A24',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    overflow: 'hidden',
    marginBottom: 22,
  },
  confirmProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  confirmThumb: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#EEF2F5' },
  confirmThumbFallback: { alignItems: 'center', justifyContent: 'center' },
  confirmProductTitle: { flex: 1, fontSize: 15, color: '#1F2C36', fontFamily: Fonts.bold },
  confirmProductPrice: { fontSize: 15, color: '#1F2C36', fontFamily: Fonts.bold },
  confirmDivider: { height: 1, backgroundColor: '#E4EAEE', marginHorizontal: 16 },
  confirmLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  confirmLineLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  confirmLineLabel: { fontSize: 13.5, color: '#51616C', fontFamily: Fonts.medium },
  confirmLineValue: { fontSize: 13.5, color: '#25333D', fontFamily: Fonts.bold },
  confirmTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  confirmTotalLabel: { fontSize: 16, color: '#5B6B77', fontFamily: Fonts.bold },
  confirmTotalValue: { fontSize: 24, color: '#1F2C36', fontFamily: Fonts.bold, letterSpacing: -0.45 },
  summarySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E4EAEE',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  summarySectionLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, flex: 1, paddingRight: 12 },
  summarySectionTitle: { fontSize: 13, color: '#7B8A95', fontFamily: Fonts.regular, marginBottom: 4 },
  summarySectionValue: { fontSize: 14, color: '#25333D', fontFamily: Fonts.medium, lineHeight: 20 },
  summarySectionEdit: { fontSize: 14, color: '#09A68F', fontFamily: Fonts.bold },
  inlinePayButton: {
    minHeight: 56,
    borderRadius: 999,
    backgroundColor: '#46D0BF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  confirmTermsText: { fontSize: 13, lineHeight: 21, color: '#4E5D68', fontFamily: Fonts.regular, marginTop: 2, marginBottom: 10 },
});
