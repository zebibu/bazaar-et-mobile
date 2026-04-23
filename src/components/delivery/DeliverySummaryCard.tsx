import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import { formatETB } from '../../utils/formatETB';

type Props = {
  itemPrice: number;
  deliveryFee: number;
  totalPrice: number;
  eta: string;
  zoneLabel: string;
};

export function DeliverySummaryCard({ itemPrice, deliveryFee, totalPrice, eta, zoneLabel }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Delivery summary</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{zoneLabel}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Item price</Text>
        <Text style={styles.value}>{formatETB(itemPrice)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Delivery fee</Text>
        <Text style={styles.value}>{deliveryFee > 0 ? formatETB(deliveryFee) : 'Free'}</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.etaWrap}>
          <Ionicons name="time-outline" size={15} color="#6E8797" />
          <Text style={styles.etaText}>{eta}</Text>
        </View>
      </View>
      <View style={styles.separator} />
      <View style={styles.row}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatETB(totalPrice)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DFE9ED',
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
  badge: {
    backgroundColor: '#E8F5F2',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 14,
    color: '#13846E',
    fontFamily: Fonts.bold,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    color: '#5F7483',
    fontFamily: Fonts.regular,
  },
  value: {
    fontSize: 16,
    color: '#111C25',
    fontFamily: Fonts.medium,
  },
  etaWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  etaText: {
    fontSize: 13,
    color: '#6E8797',
    fontFamily: Fonts.medium,
  },
  separator: {
    height: 1,
    backgroundColor: '#E7EEF1',
  },
  totalLabel: {
    fontSize: 18,
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
  totalValue: {
    fontSize: 22,
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
});
