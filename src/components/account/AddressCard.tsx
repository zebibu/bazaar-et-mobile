import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../constants/typography';
import type { SavedAddress } from '../../features/account/types';

export function AddressCard({ address, onPress }: { address: SavedAddress; onPress?: () => void }) {
  return (
    <TouchableOpacity activeOpacity={0.92} style={styles.card} onPress={onPress}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Ionicons name="location-outline" size={20} color="#15232D" />
        </View>
        <View style={styles.textWrap}>
          <View style={styles.topRow}>
            <Text style={styles.label}>{address.label}</Text>
            {address.isDefault ? <Text style={styles.defaultBadge}>Default</Text> : null}
          </View>
          <Text style={styles.name}>{address.fullName} · {address.phone}</Text>
          <Text style={styles.subtitle}>{address.subcity}, {address.city}</Text>
          <Text style={styles.subtitle}>{address.landmark}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#8B9AA4" />
    </TouchableOpacity>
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
    minWidth: 0,
  },
  left: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
    minWidth: 0,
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
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  label: {
    fontSize: 16,
    lineHeight: 20,
    color: '#15232D',
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
  defaultBadge: {
    fontSize: 11,
    lineHeight: 15,
    color: '#0E8E84',
    fontFamily: Fonts.medium,
    backgroundColor: '#E7F7F4',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  name: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#4D5C66',
    fontFamily: Fonts.medium,
    flexShrink: 1,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
    color: '#76858F',
    fontFamily: Fonts.regular,
    flexShrink: 1,
  },
});
