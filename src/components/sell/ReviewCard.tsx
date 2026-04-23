import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../../constants/typography';

export function ReviewCard({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; value: string }>;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {rows.map((row, index) => (
        <View key={`${title}-${row.label}`} style={[styles.row, index > 0 && styles.rowBorder]}>
          <Text style={styles.label}>{row.label}</Text>
          <Text style={styles.value}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  title: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    fontSize: 16,
    color: '#1B2933',
    fontFamily: Fonts.bold,
  },
  row: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#EEF2F5',
  },
  label: {
    flex: 1,
    fontSize: 14,
    color: '#70808A',
    fontFamily: Fonts.medium,
  },
  value: {
    flex: 1.2,
    textAlign: 'right',
    fontSize: 14,
    color: '#1B2933',
    fontFamily: Fonts.regular,
  },
});
