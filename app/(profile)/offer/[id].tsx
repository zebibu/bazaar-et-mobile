import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../src/constants/colors';
import { Fonts } from '../../../src/constants/typography';
import { chatApi, productsApi, type ProductDetail } from '../../../src/services/api';
import { formatETB } from '../../../src/utils/formatETB';
import { useApp } from '../../../src/context/AppContext';

export default function MakeOfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showNotification } = useApp();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [offer, setOffer] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!id) return;
    productsApi.get(id).then((res) => {
      if (res.success && res.data) setProduct(res.data);
    });
  }, [id]);

  const numericOffer = useMemo(() => Number(offer.replace(/[^\d.]/g, '')), [offer]);
  const hasError = touched && !numericOffer;
  const canSend = !!numericOffer;
  const thumb = product?.images?.find((item) => item.isThumbnail)?.url ?? product?.images?.[0]?.url;

  const handleSend = () => {
    setTouched(true);
    if (!canSend || !product) return;
    (async () => {
      const threadRes = await chatApi.getOrCreateProductThread(product.id);
      if (!threadRes.success || !threadRes.data) {
        showNotification(typeof threadRes.error === 'string' ? threadRes.error : 'Could not open product chat.', 'error');
        return;
      }

      const offerRes = await chatApi.sendOffer(threadRes.data.id, numericOffer);
      if (!offerRes.success) {
        showNotification(typeof offerRes.error === 'string' ? offerRes.error : 'Could not send your offer.', 'error');
        return;
      }

      showNotification(`Offer of ${formatETB(numericOffer)} sent.`, 'success');
      router.push({
        pathname: '/chat/[orderId]',
        params: {
          orderId: product.id,
          productId: product.id,
        },
      });
    })();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
      keyboardVerticalOffset={12}
    >
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="close-outline" size={32} color="#1F2C36" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Make an offer</Text>
        <TouchableOpacity style={styles.helpBtn}>
          <Text style={styles.helpText}>Help</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.productRow}>
          {thumb ? (
            <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" />
          ) : (
            <View style={[styles.thumb, styles.thumbFallback]}>
              <Ionicons name="image-outline" size={24} color={Colors.gray400} />
            </View>
          )}
          <View style={styles.productMeta}>
            <Text style={styles.price}>{product ? formatETB(product.price) : '...'}</Text>
            <Text style={styles.title}>{product?.title ?? 'Loading...'}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.prompt}>Interested? Send your best offer</Text>

        <View style={[styles.inputWrap, hasError && styles.inputWrapError]}>
          <TextInput
            value={offer}
            onChangeText={setOffer}
            onBlur={() => setTouched(true)}
            keyboardType="decimal-pad"
            placeholder="Your offer"
            placeholderTextColor="#95A2AE"
            style={styles.input}
          />
          <View style={[styles.errorBadge, !hasError && styles.errorBadgeMuted]}>
            <Ionicons name="alert-outline" size={22} color={hasError ? Colors.white : '#95A2AE'} />
          </View>
        </View>

        {hasError ? <Text style={styles.errorText}>Please enter an offer</Text> : <View style={styles.errorSpacer} />}

        <Text style={styles.remainingText}><Text style={styles.remainingStrong}>10 remaining offers</Text> for today</Text>
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 10) + 6 }]}>
        <TouchableOpacity
          style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
          onPress={handleSend}
          activeOpacity={0.92}
        >
          <Text style={[styles.sendBtnText, !canSend && styles.sendBtnTextDisabled]}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1F2C36', fontFamily: Fonts.bold, letterSpacing: -0.2 },
  helpBtn: { minWidth: 56, alignItems: 'flex-end', paddingRight: 2 },
  helpText: { fontSize: 14, fontWeight: '800', color: '#09A68F', fontFamily: Fonts.bold, letterSpacing: -0.1 },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 38 },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 30 },
  thumb: { width: 82, height: 82, borderRadius: 14, backgroundColor: '#EEF2F5' },
  thumbFallback: { alignItems: 'center', justifyContent: 'center' },
  productMeta: { flex: 1, justifyContent: 'center', paddingTop: 2 },
  price: { fontSize: 20, fontWeight: '800', color: '#1F2C36', marginBottom: 3, fontFamily: Fonts.bold, letterSpacing: -0.25 },
  title: { fontSize: 16, color: '#2A3640', fontFamily: Fonts.regular, lineHeight: 21, letterSpacing: -0.1 },
  divider: { height: 1.5, backgroundColor: '#DFE6EA', marginBottom: 44 },
  prompt: { fontSize: 16, lineHeight: 24, color: '#2A3640', marginBottom: 18, fontFamily: Fonts.regular, letterSpacing: -0.1 },
  inputWrap: {
    minHeight: 84,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#D8E0E6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  inputWrapError: { borderColor: '#D43E31' },
  input: { flex: 1, fontSize: 16, color: '#1F2C36', padding: 0, fontFamily: Fonts.regular, letterSpacing: -0.1, includeFontPadding: false },
  errorBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E33F30',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  errorBadgeMuted: { backgroundColor: '#F1F4F6' },
  errorText: { fontSize: 12, color: '#BE3C33', marginTop: 8, marginLeft: 10, fontFamily: Fonts.regular, letterSpacing: -0.05 },
  errorSpacer: { height: 24 },
  remainingText: { textAlign: 'center', marginTop: 28, fontSize: 15, color: '#75838F', fontFamily: Fonts.regular, letterSpacing: -0.1 },
  remainingStrong: { fontWeight: '900', color: '#5D6D79', fontFamily: Fonts.bold },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  sendBtn: {
    backgroundColor: '#47D2C1',
    borderRadius: 999,
    paddingVertical: 18,
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#BFEFE8' },
  sendBtnText: { fontSize: 16, fontWeight: '800', color: '#1A3130', fontFamily: Fonts.bold, letterSpacing: -0.1 },
  sendBtnTextDisabled: { color: '#84A8A2' },
});
