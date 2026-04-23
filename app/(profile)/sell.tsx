import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

import { activityApi, categoriesApi, productsApi, type CategoryItem } from '../../src/services/api';
import { useApp } from '../../src/context/AppContext';
import { useSingleStepBack } from '../../src/hooks/useSingleStepBack';
import { makeActivityEntry } from '../../src/features/account/liveMappers';
import { ETB_RATE } from '../../src/utils/formatETB';
import { StepHeader } from '../../src/components/sell/StepHeader';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { ErrorText } from '../../src/components/sell/ErrorText';
import { PriceInput } from '../../src/components/sell/PriceInput';
import { ToggleSwitch } from '../../src/components/sell/ToggleSwitch';
import { DeliveryOptionCard } from '../../src/components/sell/DeliveryOptionCard';
import { MapPicker } from '../../src/components/sell/MapPicker';
import { SellStartScreen } from '../../src/features/sell/screens/SellStartScreen';
import { AddPhotosScreen } from '../../src/features/sell/screens/AddPhotosScreen';
import { ProductDetailsScreen } from '../../src/features/sell/screens/ProductDetailsScreen';
import { ReviewScreen } from '../../src/features/sell/screens/ReviewScreen';
import type {
  DeliveryMethod,
  SellCategory,
  SellCondition,
  SellDraft,
  SellFlowStep,
  SellLocation,
} from '../../src/features/sell/types';

const STEP_ORDER: SellFlowStep[] = [
  'photos',
  'details',
  'price',
  'delivery',
  'location',
  'review',
];

const FALLBACK_CATEGORIES: SellCategory[] = [
  { id: '28388ea4-9f54-45b8-a318-36b91bac844b', name: 'Phones & Tablets', subtitle: 'Smartphones and accessories' },
  { id: 'c06ea84a-1e3d-43c6-a755-84a7ae45d25c', name: 'Laptops & Computers', subtitle: 'Laptops and computers' },
  { id: 'a5ca0b58-9432-4f8b-a54b-b9fffad29d1e', name: 'Audio & Headphones', subtitle: 'Headphones and audio gear' },
  { id: '036651ad-64ff-4926-aa7a-2759af327a8a', name: 'Cameras', subtitle: 'Mirrorless and DSLR cameras' },
  { id: '967ef2eb-3463-4ba4-a8db-94dab610ba6f', name: 'Gaming', subtitle: 'Consoles and accessories' },
  { id: '360ea7ed-d7be-4649-ac82-7a4bdd5590a4', name: 'Wearables', subtitle: 'Smart watches and wearables' },
  { id: 'b8599284-b97b-4a60-a0af-882065499c7f', name: 'Smart Home', subtitle: 'Smart home devices' },
  { id: 'c6411ee3-3ebd-4dbd-ad0f-8c8487de472b', name: 'Tablets', subtitle: 'Tablets and iPads' },
];

const DEFAULT_LOCATION: SellLocation = {
  latitude: 8.9806,
  longitude: 38.7578,
  address: 'Bole, Addis Ababa',
  city: 'Addis Ababa',
  subcity: 'Bole',
};

const EMPTY_DRAFT: SellDraft = {
  photos: [],
  title: '',
  description: '',
  categoryId: '',
  categoryName: '',
  condition: 'USED',
  brand: '',
  priceEtb: '',
  negotiable: true,
  acceptOffers: true,
  deliveryMethods: ['meet_in_person'],
  weightKg: '',
  fragile: false,
  location: DEFAULT_LOCATION,
};

const CONDITION_TO_API: Record<SellCondition, 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR'> = {
  NEW: 'NEW',
  LIKE_NEW: 'LIKE_NEW',
  USED: 'GOOD',
  FOR_PARTS: 'FAIR',
};

const STEP_TITLES: Record<SellFlowStep, string> = {
  start: 'Sell on Bazaar',
  photos: 'Add photos',
  details: 'Item details',
  price: 'Price & offers',
  delivery: 'Delivery options',
  location: 'Pickup location',
  review: 'Review & publish',
  success: 'Listing published',
};

export default function SellScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showNotification, user } = useApp();

  const [step, setStep] = useState<SellFlowStep>('start');
  const [draft, setDraft] = useState<SellDraft>(EMPTY_DRAFT);
  const [categories, setCategories] = useState<SellCategory[]>(FALLBACK_CATEGORIES);
  const [categorySearch, setCategorySearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [region, setRegion] = useState<Region>({
    latitude: DEFAULT_LOCATION.latitude,
    longitude: DEFAULT_LOCATION.longitude,
    latitudeDelta: 0.035,
    longitudeDelta: 0.03,
  });
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [publishing, setPublishing] = useState(false);

  const sellerDefaultLocation = useMemo<SellLocation>(() => {
    const cityParts = (user?.shopCity ?? DEFAULT_LOCATION.city)
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    const cityName = cityParts.length > 1 ? cityParts[cityParts.length - 1] : (user?.shopCity ?? DEFAULT_LOCATION.city);
    return {
      latitude: user?.shopLat ?? DEFAULT_LOCATION.latitude,
      longitude: user?.shopLng ?? DEFAULT_LOCATION.longitude,
      address: [user?.shopLandmark, user?.shopSubcity, cityName].filter(Boolean).join(', ') || DEFAULT_LOCATION.address,
      city: cityName,
      subcity: user?.shopSubcity ?? (cityParts.length > 1 ? cityParts[0] : DEFAULT_LOCATION.subcity),
    };
  }, [user?.shopCity, user?.shopLandmark, user?.shopLat, user?.shopLng, user?.shopSubcity]);

  useEffect(() => {
    categoriesApi.list().then((res) => {
      if (!res.success || !Array.isArray(res.data) || !res.data.length) return;
      const mapped: SellCategory[] = res.data.map((item: CategoryItem) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description || undefined,
      }));
      setCategories(mapped);
    });
  }, []);

  useEffect(() => {
    setDraft((prev) => {
      const stillUsingDefault = prev.location.address === DEFAULT_LOCATION.address
        && prev.location.latitude === DEFAULT_LOCATION.latitude
        && prev.location.longitude === DEFAULT_LOCATION.longitude;
      return stillUsingDefault ? { ...prev, location: sellerDefaultLocation } : prev;
    });
    setRegion((prev) => {
      const stillUsingDefault = prev.latitude === DEFAULT_LOCATION.latitude && prev.longitude === DEFAULT_LOCATION.longitude;
      return stillUsingDefault
        ? {
          latitude: sellerDefaultLocation.latitude,
          longitude: sellerDefaultLocation.longitude,
          latitudeDelta: prev.latitudeDelta,
          longitudeDelta: prev.longitudeDelta,
        }
        : prev;
    });
  }, [sellerDefaultLocation]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((item) =>
      item.name.toLowerCase().includes(q) ||
      item.subtitle?.toLowerCase().includes(q),
    );
  }, [categories, categorySearch]);

  const stepIndex = STEP_ORDER.indexOf(step) + 1;
  const headerTitle = STEP_TITLES[step];

  const footerLabel = useMemo(() => {
    if (step === 'location') return 'Save location';
    if (step === 'review') return 'Publish';
    return 'Next';
  }, [step]);

  const updateDraft = (patch: Partial<SellDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetFlow = () => {
    setStep('start');
    setDraft({ ...EMPTY_DRAFT, location: sellerDefaultLocation });
    setCategorySearch('');
    setLocationSearch('');
    setPublishedId(null);
    setErrors({});
    setPublishing(false);
    setRegion({
      latitude: sellerDefaultLocation.latitude,
      longitude: sellerDefaultLocation.longitude,
      latitudeDelta: 0.035,
      longitudeDelta: 0.03,
    });
  };

  const askToExit = () => {
    Alert.alert('Discard your progress?', 'If you leave now, your listing draft will be lost.', [
      { text: 'No, stay', style: 'cancel' },
      {
        text: 'Yes, discard',
        style: 'destructive',
        onPress: () => {
          resetFlow();
          router.replace('/(profile)/home');
        },
      },
    ]);
  };

  const handleBack = () => {
    if (step === 'start') {
      router.replace('/(profile)/home');
      return;
    }
    if (step === 'success') {
      resetFlow();
      router.replace('/(profile)/profile');
      return;
    }
    const index = STEP_ORDER.indexOf(step);
    const previous = STEP_ORDER[index - 1];
    setErrors({});
    if (previous) setStep(previous);
  };

  useSingleStepBack(handleBack);

  const applyShortcut = (shortcut: 'phone' | 'laptop' | 'audio') => {
    const categoryMap = {
      phone: 'Phones',
      laptop: 'Laptops',
      audio: 'Audio',
    };
    const match = categories.find((item) => item.name.toLowerCase().includes(categoryMap[shortcut].toLowerCase()));
    if (match) {
      updateDraft({ categoryId: match.id, categoryName: match.name });
    } else {
      updateDraft({ categoryName: categoryMap[shortcut] });
    }
    setStep('photos');
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showNotification('Allow gallery access to add item photos.', 'info');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 10 - draft.photos.length),
      quality: 0.85,
    });
    if (!result.canceled) {
      updateDraft({
        photos: [...draft.photos, ...result.assets.map((item) => item.uri)].slice(0, 10),
      });
      setErrors((prev) => ({ ...prev, photos: '' }));
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showNotification('Allow camera access to take photos.', 'info');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.85, allowsEditing: true });
    if (!result.canceled) {
      updateDraft({ photos: [...draft.photos, result.assets[0].uri].slice(0, 10) });
      setErrors((prev) => ({ ...prev, photos: '' }));
    }
  };

  const openPhotoPicker = () => {
    Alert.alert('Add photos', 'Choose where to add photos from.', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Gallery', onPress: pickFromGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const reorderPhoto = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draft.photos.length) return;
    const next = [...draft.photos];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    updateDraft({ photos: next });
  };

  const removePhoto = (index: number) => {
    updateDraft({ photos: draft.photos.filter((_, itemIndex) => itemIndex !== index) });
  };

  const validateStep = () => {
    const nextErrors: Record<string, string> = {};

    if (step === 'photos' && draft.photos.length === 0) nextErrors.photos = 'Add at least one photo.';
    if (step === 'details') {
      if (!draft.title.trim()) nextErrors.title = 'Title is required.';
      if (!draft.description.trim()) nextErrors.description = 'Description is required.';
      if (!draft.categoryId) nextErrors.categoryId = 'Choose a category.';
    }
    if (step === 'price' && (!draft.priceEtb || Number(draft.priceEtb) <= 0)) nextErrors.priceEtb = 'Enter a valid ETB price.';
    if (step === 'delivery' && draft.deliveryMethods.length === 0) nextErrors.deliveryMethods = 'Choose at least one delivery option.';
    if (step === 'location' && !draft.location) nextErrors.location = 'Choose a location.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const geocodeSearch = async () => {
    const query = locationSearch.trim();
    if (!query) return;
    try {
      const results = await Location.geocodeAsync(query);
      if (!results.length) {
        showNotification('Location not found. Try a nearby Addis area or subcity.', 'info');
        return;
      }
      const found = results[0];
      const nextRegion = {
        latitude: found.latitude,
        longitude: found.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };
      setRegion(nextRegion);
      await saveLocationFromCoords(found.latitude, found.longitude);
    } catch {
      showNotification('Could not search that location right now.', 'error');
    }
  };

  const saveLocationFromCoords = async (latitude: number, longitude: number) => {
    try {
      const details = await Location.reverseGeocodeAsync({ latitude, longitude });
      const item = details[0];
      const location: SellLocation = {
        latitude,
        longitude,
        address: item?.street && item?.name ? `${item.name}, ${item.street}` : item?.formattedAddress || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
        city: item?.city || item?.region || 'Addis Ababa',
        subcity: item?.district || item?.subregion || 'Bole',
      };
      updateDraft({ location });
      setErrors((prev) => ({ ...prev, location: '' }));
    } catch {
      updateDraft({
        location: {
          latitude,
          longitude,
          address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          city: 'Addis Ababa',
          subcity: 'Bole',
        },
      });
    }
  };

  const useCurrentLocation = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        showNotification('Location permission is needed to set your pickup point.', 'info');
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      const nextRegion = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };
      setRegion(nextRegion);
      await saveLocationFromCoords(current.coords.latitude, current.coords.longitude);
    } catch {
      showNotification('Could not get your current location right now.', 'error');
    }
  };

  const toggleDeliveryMethod = (method: DeliveryMethod) => {
    const next = draft.deliveryMethods.includes(method)
      ? draft.deliveryMethods.filter((item) => item !== method)
      : [...draft.deliveryMethods, method];
    updateDraft({ deliveryMethods: next });
    setErrors((prev) => ({ ...prev, deliveryMethods: '' }));
  };

  const handlePublish = async () => {
    if (!validateStep()) return;
    setPublishing(true);
    const result = await productsApi.create({
      title: draft.title.trim(),
      description: draft.description.trim(),
      categoryId: draft.categoryId || categories[0]?.id,
      price: +(Number(draft.priceEtb) / ETB_RATE).toFixed(2),
      condition: CONDITION_TO_API[draft.condition],
      images: draft.photos,
      tags: [draft.categoryName, draft.brand, draft.negotiable ? 'negotiable' : '', draft.acceptOffers ? 'offers' : ''].filter(Boolean),
      weightKg: Number(draft.weightKg || 0),
      fragile: draft.fragile,
      pickupLat: draft.location?.latitude ?? DEFAULT_LOCATION.latitude,
      pickupLng: draft.location?.longitude ?? DEFAULT_LOCATION.longitude,
      pickupAddress: draft.location?.address ?? DEFAULT_LOCATION.address,
      pickupCity: draft.location?.city ?? DEFAULT_LOCATION.city,
      pickupSubcity: draft.location?.subcity ?? DEFAULT_LOCATION.subcity,
      deliveryAvailable: draft.deliveryMethods.length > 0,
      deliveryMethods: draft.deliveryMethods,
      specs: {
        negotiable: draft.negotiable,
        accept_offers: draft.acceptOffers,
        brand: draft.brand,
      },
    });
    setPublishing(false);
    if (!result.success || !result.data) {
      showNotification(typeof result.error === 'string' ? result.error : 'Could not publish your listing.', 'error');
      return;
    }
    setPublishedId(result.data.id);
    if (user) {
      await activityApi.add(makeActivityEntry({
        userId: user.id,
        type: 'listing_created',
        title: `You listed ${result.data.title}`,
        subtitle: 'The product is now live and available in My Listings.',
        relatedProductId: result.data.id,
      }));
    }
    setStep('success');
    showNotification('Your listing is live.', 'success');
  };

  const handleNext = async () => {
    if (step === 'review') {
      await handlePublish();
      return;
    }
    if (!validateStep()) return;
    const index = STEP_ORDER.indexOf(step);
    const next = STEP_ORDER[index + 1];
    if (next) setStep(next);
  };

  const renderStep = () => {
    switch (step) {
      case 'start':
        return <SellStartScreen onStart={() => setStep('photos')} onShortcut={applyShortcut} />;
      case 'photos':
        return (
          <AddPhotosScreen
            photos={draft.photos}
            onAdd={openPhotoPicker}
            onRemove={removePhoto}
            onMoveLeft={(index) => reorderPhoto(index, -1)}
            onMoveRight={(index) => reorderPhoto(index, 1)}
            error={errors.photos}
          />
        );
      case 'details':
        return (
          <ProductDetailsScreen
            title={draft.title}
            description={draft.description}
            categoryName={draft.categoryName}
            brand={draft.brand}
            condition={draft.condition}
            categories={filteredCategories}
            categorySearch={categorySearch}
            onTitleChange={(value) => {
              updateDraft({ title: value });
              setErrors((prev) => ({ ...prev, title: '' }));
            }}
            onDescriptionChange={(value) => {
              updateDraft({ description: value });
              setErrors((prev) => ({ ...prev, description: '' }));
            }}
            onBrandChange={(value) => updateDraft({ brand: value })}
            onCategorySearchChange={setCategorySearch}
            onSelectCategory={(item) => {
              updateDraft({ categoryId: item.id, categoryName: item.name });
              setErrors((prev) => ({ ...prev, categoryId: '' }));
            }}
            onConditionChange={(value) => updateDraft({ condition: value })}
            errors={errors}
          />
        );
      case 'price':
        return (
          <View style={styles.stepBody}>
            <Text style={styles.stepTitle}>Price & negotiation</Text>
            <Text style={styles.stepCopy}>Set a fair ETB price. Clear pricing and offer settings help buyers trust the listing.</Text>
            <PriceInput value={draft.priceEtb} onChangeText={(value) => updateDraft({ priceEtb: value })} />
            <ErrorText text={errors.priceEtb} />
            <ToggleSwitch
              label="Negotiable"
              subtitle="Buyers can ask for a better ETB price."
              value={draft.negotiable}
              onValueChange={(value) => updateDraft({ negotiable: value })}
            />
            <ToggleSwitch
              label="Accept offers"
              subtitle="Allow buyers to send offer cards directly in chat."
              value={draft.acceptOffers}
              onValueChange={(value) => updateDraft({ acceptOffers: value })}
            />
          </View>
        );
      case 'delivery':
        return (
          <View style={styles.stepBody}>
            <Text style={styles.stepTitle}>Delivery options</Text>
            <Text style={styles.stepCopy}>Choose the methods you are comfortable offering for Addis and Ethiopian marketplace trading.</Text>
            <View style={styles.listWrap}>
              <DeliveryOptionCard
                icon="people-outline"
                title="Meet in person"
                subtitle="Best for quick handover and buyer inspection."
                selected={draft.deliveryMethods.includes('meet_in_person')}
                onPress={() => toggleDeliveryMethod('meet_in_person')}
              />
              <DeliveryOptionCard
                icon="bicycle-outline"
                title="Seller delivers"
                subtitle="You arrange local delivery yourself."
                selected={draft.deliveryMethods.includes('seller_delivers')}
                onPress={() => toggleDeliveryMethod('seller_delivers')}
              />
              <DeliveryOptionCard
                icon="navigate-outline"
                title="App delivery"
                subtitle="Ready for rider or admin-assisted delivery."
                selected={draft.deliveryMethods.includes('app_delivery')}
                onPress={() => toggleDeliveryMethod('app_delivery')}
              />
              <DeliveryOptionCard
                icon="cube-outline"
                title="Courier"
                subtitle="Optional third-party courier flow for later scale."
                selected={draft.deliveryMethods.includes('courier')}
                onPress={() => toggleDeliveryMethod('courier')}
              />
            </View>
            <ErrorText text={errors.deliveryMethods} />
            <View style={styles.inlineGrid}>
              <View style={styles.inlineBlock}>
                <Text style={styles.inlineLabel}>Weight (kg)</Text>
                <TextInput
                  value={draft.weightKg}
                  onChangeText={(value) => updateDraft({ weightKg: value })}
                  placeholder="Optional"
                  placeholderTextColor="#93A4AE"
                  keyboardType="numeric"
                  style={styles.inlineInput}
                />
              </View>
              <View style={styles.inlineToggleWrap}>
                <ToggleSwitch
                  label="Fragile item"
                  subtitle="Adds a handling fee later."
                  value={draft.fragile}
                  onValueChange={(value) => updateDraft({ fragile: value })}
                />
              </View>
            </View>
          </View>
        );
      case 'location':
        return (
          <View style={styles.stepBody}>
            <Text style={styles.stepTitle}>Location picker</Text>
            <Text style={styles.stepCopy}>Set the pickup point buyers will see for nearby browsing and delivery calculation.</Text>
            <MapPicker
              region={region}
              location={draft.location}
              searchValue={locationSearch}
              onSearchChange={setLocationSearch}
              onSearchSubmit={geocodeSearch}
              onRegionChangeComplete={(nextRegion) => {
                setRegion(nextRegion);
                void saveLocationFromCoords(nextRegion.latitude, nextRegion.longitude);
              }}
              onUseCurrentLocation={useCurrentLocation}
              onMapPress={(nextRegion) => {
                setRegion(nextRegion);
                void saveLocationFromCoords(nextRegion.latitude, nextRegion.longitude);
              }}
              onPlaceSelect={(nextLocation, nextRegion) => {
                setRegion(nextRegion);
                setLocationSearch(nextLocation.address);
                updateDraft({ location: nextLocation });
                setErrors((prev) => ({ ...prev, location: '' }));
              }}
              productTitle={draft.title}
              productDescription={draft.description}
              productPriceEtb={draft.priceEtb}
            />
            <ErrorText text={errors.location} />
          </View>
        );
      case 'review':
        return <ReviewScreen draft={draft} />;
      case 'success':
        return (
          <View style={styles.successWrap}>
            <View style={styles.successBlob}>
              <Ionicons name="checkmark-circle" size={72} color="#46D0BF" />
            </View>
            <Text style={styles.successTitle}>Your item is live</Text>
            <Text style={styles.successCopy}>Buyers can now see it, message you, and send offers.</Text>
            <PrimaryButton
              label="View listing"
              onPress={() => {
                if (!publishedId) return;
                router.push({
                  pathname: '/(profile)/products/[id]',
                  params: {
                    id: publishedId,
                    from: 'sell',
                  },
                });
              }}
              disabled={!publishedId}
            />
            <PrimaryButton
              label="Sell another"
              onPress={resetFlow}
            />
            <PrimaryButton
              label="Go to My Listings"
              onPress={() => router.push('/(profile)/sales')}
            />
            <TouchableOpacity onPress={() => showNotification('Share flow can be connected next.', 'info')} activeOpacity={0.88}>
              <Text style={styles.shareText}>Share listing</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
        {step !== 'start' && step !== 'success' ? (
          <StepHeader
            step={stepIndex}
            total={STEP_ORDER.length}
            title={headerTitle}
            onBack={handleBack}
            onExit={askToExit}
          />
        ) : null}

        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: step !== 'start' && step !== 'success' ? insets.bottom + 112 : insets.bottom + 28 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>

        {step !== 'start' && step !== 'success' ? (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
            <PrimaryButton
              label={footerLabel}
              onPress={() => {
                void handleNext();
              }}
              disabled={publishing}
              loading={publishing}
            />
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FA',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#102A43',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 5,
  },
  stepBody: {
    gap: 14,
  },
  stepTitle: {
    fontSize: 22,
    color: '#18262F',
    fontFamily: 'Poppins_700Bold',
  },
  stepCopy: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6E7F89',
    fontFamily: 'Inter_400Regular',
  },
  listWrap: {
    gap: 10,
  },
  inlineGrid: {
    gap: 12,
  },
  inlineBlock: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inlineLabel: {
    fontSize: 13,
    color: '#62737E',
    fontFamily: 'Inter_500Medium',
  },
  inlineInput: {
    marginTop: 8,
    fontSize: 17,
    color: '#1B2933',
    fontFamily: 'Inter_400Regular',
  },
  inlineToggleWrap: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  successWrap: {
    flex: 1,
    justifyContent: 'center',
    gap: 14,
    paddingBottom: 24,
  },
  successBlob: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  successTitle: {
    fontSize: 34,
    lineHeight: 38,
    color: '#18262F',
    textAlign: 'center',
    fontFamily: 'Poppins_700Bold',
  },
  successCopy: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6E7F89',
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  shareText: {
    marginTop: 4,
    fontSize: 15,
    color: '#0E9F93',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
    textDecorationLine: 'underline',
  },
});
