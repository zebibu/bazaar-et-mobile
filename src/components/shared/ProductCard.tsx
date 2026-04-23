import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '../../constants/typography';
import { useApp } from '../../context/AppContext';
import type { ProductListItem } from '../../services/api';
import { formatETB } from '../../utils/formatETB';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

interface Props {
  product: ProductListItem;
  style?: object;
}

export function ProductCard({ product, style }: Props) {
  const router = useRouter();
  const { isFavorite, toggleFavorite, isLoggedIn } = useApp();
  const favorite = isFavorite(product.id);
  const imageUrl = product.images.find((item) => item.isThumbnail)?.url ?? product.images[0]?.url;
  const metaParts = [product.city, product.condition?.replace('_', ' ')].filter(Boolean);

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      style={[styles.card, { width: CARD_WIDTH }, style]}
      onPress={() => router.push(`/(profile)/products/${product.id}`)}
    >
      <View style={styles.imageWrap}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" transition={180} />
        ) : (
          <View style={styles.fallback}>
            <Ionicons name="image-outline" size={26} color="#A8B6C0" />
          </View>
        )}
        <TouchableOpacity
          activeOpacity={0.92}
          style={[styles.favoriteButton, favorite && styles.favoriteButtonActive]}
          onPress={(event) => {
            event.stopPropagation();
            if (!isLoggedIn) return;
            toggleFavorite(product.id);
          }}
        >
          <View style={styles.favoriteGlass} />
          <Ionicons
            name={favorite ? 'heart' : 'heart-outline'}
            size={18}
            color={favorite ? '#F25572' : '#21313D'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.price}>{formatETB(product.price)}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={13} color="#6C7F8C" />
          <Text style={styles.metaText} numberOfLines={1}>
            {metaParts.join(' · ') || 'Addis Ababa'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EEF2',
  },
  imageWrap: {
    height: 198,
    overflow: 'hidden',
    backgroundColor: '#EEF3F5',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F7',
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#102A43',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    overflow: 'hidden',
  },
  favoriteButtonActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#F6D5DD',
  },
  favoriteGlass: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },
  price: {
    fontSize: 17,
    lineHeight: 21,
    color: '#16222D',
    fontFamily: Fonts.bold,
    fontWeight: '800',
    marginBottom: 4,
  },
  title: {
    fontSize: 13,
    lineHeight: 17,
    color: '#2D3F4C',
    fontFamily: Fonts.medium,
    marginBottom: 6,
    minHeight: 34,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: '#6C7F8C',
    fontFamily: Fonts.regular,
  },
});
