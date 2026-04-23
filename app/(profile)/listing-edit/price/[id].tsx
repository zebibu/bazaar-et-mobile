import React, { useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { AccountScreen } from '../../../../src/components/account/AccountScreen';
import { SectionCard } from '../../../../src/components/account/SectionCard';
import { useApp } from '../../../../src/context/AppContext';
import { productsApi, type ProductDetail } from '../../../../src/services/api';
import { Fonts } from '../../../../src/constants/typography';
import { formatETB } from '../../../../src/utils/formatETB';
import { useSingleStepBack } from '../../../../src/hooks/useSingleStepBack';

export default function EditListingPriceScreen() {
  const router = useRouter();
  const { showNotification } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [priceEtb, setPriceEtb] = useState('');
  const [saving, setSaving] = useState(false);

  useSingleStepBack(() => router.back());

  const loadListing = useCallback(async () => {
    if (!id) return;
    const res = await productsApi.get(id);
    if (res.success && res.data) {
      setProduct(res.data);
      setPriceEtb(String(Math.round(res.data.price)));
    } else {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not load this listing.', 'error');
    }
  }, [id, showNotification]);

  useFocusEffect(
    useCallback(() => {
      void loadListing();
    }, [loadListing]),
  );

  const previewPrice = useMemo(() => {
    const numeric = Number(priceEtb);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : product?.price ?? 0;
  }, [priceEtb, product?.price]);

  const savePrice = useCallback(async () => {
    if (!id) return;
    if (!priceEtb.trim() || Number(priceEtb) <= 0) {
      showNotification('Enter a valid ETB price before saving.', 'error');
      return;
    }
    setSaving(true);
    const res = await productsApi.update(id, { price: Number(priceEtb) });
    setSaving(false);
    if (!res.success) {
      showNotification(typeof res.error === 'string' ? res.error : 'Could not update the price.', 'error');
      return;
    }
    showNotification('Price updated.', 'success');
    router.back();
  }, [id, priceEtb, router, showNotification]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.screen}>
      <AccountScreen title="Update Price" subtitle="Change the ETB price without leaving the edit flow." rightLabel="Done" onRightPress={() => router.back()}>
        <SectionCard title={product?.title ?? 'Listing'}>
          <Text style={styles.currentPrice}>Current price: {product ? formatETB(product.price) : 'Loading...'}</Text>
        </SectionCard>

        <SectionCard title="Price in ETB">
          <TextInput
            value={priceEtb}
            onChangeText={setPriceEtb}
            keyboardType="numeric"
            placeholder="42000"
            placeholderTextColor="#93A4AE"
            style={styles.input}
          />
          <Text style={styles.helperText}>Preview: {formatETB(previewPrice)}</Text>
        </SectionCard>

        <TouchableOpacity activeOpacity={0.92} style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={() => void savePrice()} disabled={saving}>
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save price'}</Text>
        </TouchableOpacity>
      </AccountScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  currentPrice: {
    color: '#51626F',
    lineHeight: 21,
    fontFamily: Fonts.regular,
  },
  input: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: '#F3F7F9',
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1B2933',
    fontFamily: Fonts.regular,
  },
  helperText: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    color: '#71808A',
    fontFamily: Fonts.regular,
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
