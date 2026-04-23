import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function StatsCard({
  label,
  value,
  accent = '#17242E',
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <View style={styles.card}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    shadowColor: '#102A43',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  accentBar: {
    width: 24,
    height: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  value: {
    fontSize: 18,
    lineHeight: 22,
    fontFamily: Fonts.bold,
  },
  label: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 16,
    color: '#74838E',
    fontFamily: Fonts.regular,
  },
});
