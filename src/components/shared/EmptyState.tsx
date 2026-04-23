/**
 * EmptyState — generic placeholder used across buyer, seller, admin screens.
 * Uses simple icon placeholders instead of illustration images.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Btn } from './AppButton';

interface Props {
  title:       string;
  subtitle?:   string;
  description?: string;
  ctaLabel?:   string;
  actionLabel?: string;
  onCta?:      () => void;
  onAction?:   () => void;
  icon?:       string;
  imageSlug?:  'orders' | 'favorites' | 'cart' | 'products' | 'disputes' | 'generic';
  ctaVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold';
  ctaStyle?: any;
  ctaTextStyle?: any;
}

export function EmptyState({
  title,
  subtitle,
  description,
  ctaLabel,
  actionLabel,
  onCta,
  onAction,
  icon,
  imageSlug = 'generic',
  ctaVariant = 'primary',
  ctaStyle,
  ctaTextStyle,
}: Props) {
  const resolvedSubtitle = subtitle ?? description;
  const resolvedCtaLabel = ctaLabel ?? actionLabel;
  const resolvedAction = onCta ?? onAction;
  const resolvedIcon = icon ?? (
    imageSlug === 'orders' ? 'receipt-outline'
      : imageSlug === 'favorites' ? 'heart-outline'
      : imageSlug === 'cart' ? 'cart-outline'
      : imageSlug === 'products' ? 'cube-outline'
      : imageSlug === 'disputes' ? 'warning-outline'
      : 'image-outline'
  );

  return (
    <View style={styles.root}>
      <View style={styles.imgWrap}>
        <Ionicons name={resolvedIcon as any} size={54} color={Colors.gray400} />
      </View>

      <Text style={styles.title}>{title}</Text>
      {resolvedSubtitle && <Text style={styles.subtitle}>{resolvedSubtitle}</Text>}
      {resolvedCtaLabel && resolvedAction && (
        <Btn
          title={resolvedCtaLabel}
          onPress={resolvedAction}
          variant={ctaVariant}
          size="md"
          style={[{ marginTop: 20 }, ctaStyle]}
          textStyle={ctaTextStyle}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: 32,
  },
  imgWrap: {
    width: 180, height: 180, borderRadius: 24,
    marginBottom: 24,
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20, fontWeight: '700', color: Colors.gray800,
    textAlign: 'center', marginBottom: 8,
  },
  subtitle: {
    fontSize: 14, color: Colors.gray500,
    textAlign: 'center', lineHeight: 20,
  },
});
