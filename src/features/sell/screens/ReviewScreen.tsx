import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ReviewCard } from '../../../components/sell/ReviewCard';
import { Fonts } from '../../../constants/typography';
import type { SellDraft } from '../types';

export function ReviewScreen({
  draft,
}: {
  draft: SellDraft;
}) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.wrap}>
      <Text style={styles.title}>Review & publish</Text>
      <Text style={styles.copy}>Check the essentials first. You can still edit after publishing.</Text>

      <View style={styles.previewCard}>
        {draft.photos[0] ? (
          <Image source={{ uri: draft.photos[0] }} style={styles.previewImage} contentFit="cover" />
        ) : null}
        <View style={styles.previewCopy}>
          <Text style={styles.previewTitle}>{draft.title || 'Untitled item'}</Text>
          <Text style={styles.previewPrice}>{draft.priceEtb ? `${draft.priceEtb} ETB` : 'No price yet'}</Text>
          <Text style={styles.previewMeta}>
            {draft.categoryName || 'No category'} · {draft.location?.subcity || 'Addis Ababa'}
          </Text>
        </View>
      </View>

      <ReviewCard
        title="Details"
        rows={[
          { label: 'Title', value: draft.title || 'Not added' },
          { label: 'Category', value: draft.categoryName || 'Not selected' },
          { label: 'Condition', value: draft.condition.replace(/_/g, ' ') },
          { label: 'Brand', value: draft.brand || 'Optional' },
        ]}
      />

      <ReviewCard
        title="Price & negotiation"
        rows={[
          { label: 'Price', value: draft.priceEtb ? `${draft.priceEtb} ETB` : 'Not added' },
          { label: 'Negotiable', value: draft.negotiable ? 'Yes' : 'No' },
          { label: 'Accept offers', value: draft.acceptOffers ? 'Yes' : 'No' },
        ]}
      />

      <ReviewCard
        title="Delivery"
        rows={[
          { label: 'Methods', value: draft.deliveryMethods.length ? draft.deliveryMethods.join(', ').replace(/_/g, ' ') : 'Meet in person only' },
          { label: 'Weight', value: draft.weightKg ? `${draft.weightKg} kg` : 'Not set' },
          { label: 'Fragile', value: draft.fragile ? 'Yes' : 'No' },
        ]}
      />

      <ReviewCard
        title="Location"
        rows={[
          { label: 'Address', value: draft.location?.address || 'Not chosen' },
          { label: 'Area', value: draft.location ? `${draft.location.subcity}, ${draft.location.city}` : 'Not chosen' },
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
    paddingBottom: 6,
  },
  title: {
    fontSize: 22,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  copy: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6E7F89',
    fontFamily: Fonts.regular,
  },
  previewCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 230,
  },
  previewCopy: {
    padding: 16,
  },
  previewTitle: {
    fontSize: 20,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  previewPrice: {
    marginTop: 6,
    fontSize: 28,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  previewMeta: {
    marginTop: 6,
    fontSize: 14,
    color: '#6E7F89',
    fontFamily: Fonts.regular,
  },
});
