import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';

export function ProfileHeader({
  name,
  subtitle,
  meta,
  rating,
  verified,
  avatarUrl,
  badge,
}: {
  name: string;
  subtitle: string;
  meta?: string;
  rating?: number;
  verified?: boolean;
  avatarUrl?: string | null;
  badge?: string;
}) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.card}>
      <View style={styles.avatarWrap}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}
        {verified ? (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark" size={12} color="#FFFFFF" />
          </View>
        ) : null}
      </View>

      <View style={styles.textWrap}>
        {badge ? <Text style={styles.badge}>{badge}</Text> : null}
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
        </View>
        <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        {meta ? <Text style={styles.meta} numberOfLines={2}>{meta}</Text> : null}
        {typeof rating === 'number' ? (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#F4B63F" />
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 18,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    shadowColor: '#102A43',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#E9EFF2',
  },
  avatarFallback: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#123843',
  },
  avatarInitials: {
    fontSize: 26,
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  verifiedBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0E8E84',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
    paddingTop: 2,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    overflow: 'hidden',
    fontSize: 11,
    lineHeight: 14,
    color: '#0E8E84',
    backgroundColor: '#E8F7F4',
    fontFamily: Fonts.bold,
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    flex: 1,
    fontSize: 26,
    lineHeight: 31,
    color: '#17242E',
    fontFamily: Fonts.bold,
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 18,
    color: '#6C7B86',
    fontFamily: Fonts.regular,
  },
  meta: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: '#7A8B95',
    fontFamily: Fonts.regular,
  },
  ratingRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ratingText: {
    fontSize: 14,
    color: '#243642',
    fontFamily: Fonts.medium,
  },
});
