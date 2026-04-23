import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AccountScreen } from '../../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../../src/components/account/SectionCard';
import { useApp } from '../../../../src/context/AppContext';
import { productsApi, type ProductDetail } from '../../../../src/services/api';
import { Fonts } from '../../../../src/constants/typography';
import { useSingleStepBack } from '../../../../src/hooks/useSingleStepBack';

export default function EditListingPhotosScreen() {
  const router = useRouter();
  const { showNotification } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useSingleStepBack(() => router.back());

  const loadListing = useCallback(async () => {
    if (!id) return;
    const res = await productsApi.get(id);
    if (res.success && res.data) {
      setProduct(res.data);
      setPhotos(res.data.images.map((item) => item.url));
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load this listing.', 'error');
    }
  }, [id, showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadListing();
    }, [loadListing]),
  );

  const openPhotoPicker = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showNotification('Allow gallery access to update listing photos.', 'info');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 10 - photos.length),
      quality: 0.85,
    });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, ...result.assets.map((item) => item.uri)].slice(0, 10));
    }
  }, [photos.length, showNotification]);

  const removePhoto = useCallback((index: number) => {
    setPhotos((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }, []);

  const savePhotos = useCallback(async () => {
    if (!id) return;
    if (!photos.length) {
      showNotification('Keep at least one photo on the listing.', 'error');
      return;
    }
    setSaving(true);
    const res = await productsApi.update(id, { images: photos });
    setSaving(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not update listing photos.', 'error');
      return;
    }
    showNotification('Listing photos updated.', 'success');
    router.back();
  }, [id, photos, router, showNotification]);

  return (
    <AccountScreen title="Manage Photos" subtitle="Add, remove, and reorder the images buyers see in Home and product details." rightLabel="Done" onRightPress={() => router.back()}>
      <SectionCard title={product?.title ?? 'Listing'}>
        <Text style={styles.summaryCopy}>{photos.length} photos ready for this listing.</Text>
      </SectionCard>

      <SectionCard title="Listing photos">
        <View style={styles.photoGrid}>
          {photos.map((uri, index) => (
            <View key={`${uri}-${index}`} style={styles.photoCard}>
              <Image source={{ uri }} style={styles.photoThumb} contentFit="cover" />
              <TouchableOpacity style={styles.removePhoto} activeOpacity={0.9} onPress={() => removePhoto(index)}>
                <Ionicons name="close" size={15} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addPhotoCard} activeOpacity={0.9} onPress={() => void openPhotoPicker()}>
            <Ionicons name="add-outline" size={26} color="#0E8E84" />
            <Text style={styles.addPhotoText}>Add photo</Text>
          </TouchableOpacity>
        </View>
      </SectionCard>

      <TouchableOpacity activeOpacity={0.92} style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={() => void savePhotos()} disabled={saving}>
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save photos'}</Text>
      </TouchableOpacity>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  summaryCopy: {
    color: '#71808A',
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoCard: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#EAF1F4',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  removePhoto: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(17,28,37,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoCard: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#CBE6E2',
    borderStyle: 'dashed',
    backgroundColor: '#F7FCFB',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addPhotoText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#0E8E84',
    fontFamily: Fonts.bold,
  },
  saveButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: '#0E8E84',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
});
