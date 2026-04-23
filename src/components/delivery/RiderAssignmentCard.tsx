import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '../../constants/typography';
import { RiderSummary } from '../../features/delivery/types';

type Props = {
  rider: RiderSummary;
  selected?: boolean;
  onPress?: () => void;
};

export function RiderAssignmentCard({ rider, selected, onPress }: Props) {
  return (
    <TouchableOpacity style={[styles.card, selected && styles.cardActive]} activeOpacity={0.9} onPress={onPress}>
      <View style={styles.left}>
        <Text style={styles.name}>{rider.name}</Text>
        <Text style={styles.meta}>{rider.vehicleType} {rider.phone ? `· ${rider.phone}` : ''}</Text>
      </View>
      <View style={[styles.status, rider.isAvailable ? styles.available : styles.busy]}>
        <Text style={[styles.statusText, rider.isAvailable ? styles.availableText : styles.busyText]}>
          {rider.isAvailable ? 'Available' : 'Busy'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DFE8EC',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardActive: {
    borderColor: '#46D0BF',
    backgroundColor: '#F3FFFC',
  },
  left: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 17,
    lineHeight: 21,
    color: '#111C25',
    fontFamily: Fonts.bold,
  },
  meta: {
    fontSize: 13,
    lineHeight: 18,
    color: '#6E8797',
    fontFamily: Fonts.regular,
  },
  status: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  available: {
    backgroundColor: '#EAF8F0',
  },
  busy: {
    backgroundColor: '#FBEAEA',
  },
  statusText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: Fonts.bold,
  },
  availableText: {
    color: '#19724B',
  },
  busyText: {
    color: '#A43333',
  },
});
