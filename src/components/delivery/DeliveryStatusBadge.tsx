import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';
import { DeliveryStatus } from '../../features/delivery/types';

const STATUS_STYLES: Record<DeliveryStatus, { bg: string; text: string; label: string }> = {
  pending: { bg: '#FFF1D7', text: '#A86700', label: 'Pending' },
  assigned: { bg: '#E4F1FF', text: '#0B63B6', label: 'Assigned' },
  picked_up: { bg: '#E8F5F2', text: '#108A73', label: 'Picked up' },
  on_the_way: { bg: '#E7F8FF', text: '#0477A6', label: 'On the way' },
  delivered: { bg: '#E7F8EC', text: '#18794E', label: 'Delivered' },
  canceled: { bg: '#FBE8E8', text: '#A43232', label: 'Canceled' },
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const tone = STATUS_STYLES[status];
  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.text }]}>{tone.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  text: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: Fonts.bold,
  },
});
