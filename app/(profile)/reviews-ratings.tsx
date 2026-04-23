import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { reviews } from '../../src/features/account/mockAccountData';
import { Fonts } from '../../src/constants/typography';

export default function ReviewsRatingsScreen() {
  return (
    <AccountScreen title="Reviews & Ratings" subtitle="How people see your marketplace reputation.">
      {reviews.map((review) => (
        <SectionCard key={review.id} title={review.reviewer}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Text key={`${review.id}-${index}`} style={styles.star}>{index < review.rating ? '★' : '☆'}</Text>
            ))}
          </View>
          <Text style={styles.copy}>{review.comment}</Text>
          <Text style={styles.meta}>{review.createdAt}</Text>
        </SectionCard>
      ))}
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  star: { fontSize: 18, color: '#F2A93C' },
  copy: { marginTop: 10, fontSize: 14, lineHeight: 20, color: '#15232D', fontFamily: Fonts.regular },
  meta: { marginTop: 8, fontSize: 12, lineHeight: 16, color: '#7B8B96', fontFamily: Fonts.regular },
});
