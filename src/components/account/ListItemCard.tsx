import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import { StatusBadge } from './StatusBadge';

export function ListItemCard({
  imageUrl,
  title,
  subtitle,
  price,
  status,
  statusTone,
  onPress,
  rightAction,
}: {
  imageUrl?: string;
  title: string;
  subtitle?: string;
  price?: string;
  status?: string;
  statusTone?: 'neutral' | 'success' | 'warning';
  onPress?: () => void;
  rightAction?: React.ReactNode;
}) {
  const body = (
    <View style={styles.card}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.imageFallback]}>
          <Ionicons name="image-outline" size={24} color="#9FAEB8" />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {status ? <StatusBadge label={status} tone={statusTone} /> : null}
        </View>
        {subtitle ? <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text> : null}
        <View style={styles.bottomRow}>
          {price ? <Text style={styles.price}>{price}</Text> : <View />}
          {rightAction ?? <Ionicons name="chevron-forward" size={20} color="#90A0AA" />}
        </View>
      </View>
    </View>
  );

  if (!onPress) return body;
  return <TouchableOpacity activeOpacity={0.92} onPress={onPress}>{body}</TouchableOpacity>;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
  },
  image: {
    width: 82,
    height: 82,
    borderRadius: 18,
    backgroundColor: '#EDF3F6',
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: '#71808A',
    fontFamily: Fonts.regular,
  },
  bottomRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 18,
    color: '#17242E',
    fontFamily: Fonts.bold,
  },
});
