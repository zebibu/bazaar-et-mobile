import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'success' | 'warning';
}) {
  const palette = tone === 'success'
    ? { bg: '#E8FAF4', text: '#157A67' }
    : tone === 'warning'
      ? { bg: '#FFF4E2', text: '#A86807' }
      : { bg: '#EEF3F6', text: '#6E7E89' };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    textTransform: 'capitalize',
    fontFamily: Fonts.bold,
  },
});
