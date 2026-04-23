import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Fonts } from '../../constants/typography';
import { formatETB } from '../../utils/formatETB';
import { StatusBadge } from './StatusBadge';
import type { AccountListing } from '../../features/account/types';

export function ListingCard({
  listing,
  onPress,
  onEdit,
  onDelete,
}: {
  listing: AccountListing;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.92} onPress={onPress} style={styles.card}>
      {listing.imageUrl ? (
        <Image source={{ uri: listing.imageUrl }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.imageFallback]}>
          <Ionicons name="image-outline" size={24} color="#9DAEB8" />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>{listing.title}</Text>
          <StatusBadge
            label={listing.status}
            tone={listing.status === 'sold' ? 'success' : listing.status === 'draft' ? 'warning' : 'neutral'}
          />
        </View>
        <Text style={styles.subtitle} numberOfLines={2}>{listing.subtitle}</Text>
        <Text style={styles.meta}>{listing.location} · {listing.views} views · {listing.favorites} saves</Text>
        <View style={styles.bottomRow}>
          <Text style={styles.price}>{formatETB(listing.price)}</Text>
          <View style={styles.actions}>
            {onEdit ? (
              <TouchableOpacity activeOpacity={0.9} style={styles.actionButton} onPress={onEdit}>
                <Ionicons name="create-outline" size={18} color="#15232D" />
              </TouchableOpacity>
            ) : null}
            {onDelete ? (
              <TouchableOpacity activeOpacity={0.9} style={styles.actionButton} onPress={onDelete}>
                <Ionicons name="trash-outline" size={18} color="#C24A57" />
              </TouchableOpacity>
            ) : (
              <Ionicons name="chevron-forward" size={20} color="#8B9AA4" />
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    minWidth: 0,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: 18,
    backgroundColor: '#EEF4F6',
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
    gap: 8,
    minWidth: 0,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#73828D',
    fontFamily: Fonts.regular,
  },
  meta: {
    marginTop: 8,
    fontSize: 12,
    lineHeight: 16,
    color: '#7D8C96',
    fontFamily: Fonts.regular,
    flexShrink: 1,
  },
  bottomRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 18,
    lineHeight: 22,
    color: '#15232D',
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F6F8',
  },
});
