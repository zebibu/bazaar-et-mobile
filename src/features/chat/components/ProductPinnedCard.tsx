import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { ConversationProductSnapshot } from '../types';

export function ProductPinnedCard({ product }: { product: ConversationProductSnapshot }) {
  return (
    <View style={styles.card}>
      {product.imageUrl ? (
        <Image source={{ uri: product.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.fallback]} />
      )}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{product.title}</Text>
        <Text style={styles.location} numberOfLines={1}>{product.locationLabel ?? 'Marketplace item'}</Text>
      </View>
      <Text style={styles.price}>{product.price.toLocaleString()} ETB</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5ECEF',
  },
  image: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#EEF3F5',
  },
  fallback: {
    backgroundColor: '#EEF3F5',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#15212B',
  },
  location: {
    marginTop: 2,
    fontSize: 12,
    color: '#7E909B',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#15212B',
  },
});
