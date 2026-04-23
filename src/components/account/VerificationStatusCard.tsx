import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import type { VerificationItem } from '../../features/account/types';

export function VerificationStatusCard({ item }: { item: VerificationItem }) {
  const tone = item.status === 'verified' ? '#0E8E84' : item.status === 'pending' ? '#C58A0A' : '#7E8D97';
  const icon = item.status === 'verified' ? 'checkmark-circle' : item.status === 'pending' ? 'time-outline' : 'ellipse-outline';

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={20} color={tone} />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>
      <Text style={[styles.status, { color: tone }]}>{item.status.replace('_', ' ')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F6F8',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#76858F',
    fontFamily: Fonts.regular,
  },
  status: {
    fontSize: 12,
    lineHeight: 16,
    textTransform: 'capitalize',
    fontFamily: Fonts.medium,
  },
});
